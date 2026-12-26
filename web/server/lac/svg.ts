// docs/38: SVG do mô hình viết là dữ liệu chưa tin cậy. Ở đây ĐỌC theo danh sách cho phép rồi VIẾT LẠI từ đầu:
// thứ gì không nằm trong danh sách (script, style, liên kết, foreignObject, sự kiện, url(), thực thể &...) đơn giản là không được chép sang.

const MAX_RAW = 40_000;
const MAX_OUT = 30_000;
const MAX_ELEMENTS = 220;
const MAX_DEPTH = 12;
const MAX_NUMBER = 10_000;
const MAX_PATH = 4_000;

const SHAPES: Record<string, readonly string[]> = {
  g: [], path: ["d"], circle: ["cx", "cy", "r"], ellipse: ["cx", "cy", "rx", "ry"], rect: ["x", "y", "width", "height", "rx", "ry"],
  polygon: ["points"], polyline: ["points"], line: ["x1", "y1", "x2", "y2"],
};
const NAMED = new Set(("none transparent white black red green blue yellow orange purple pink brown gray grey cyan magenta lime navy teal gold silver maroon olive aqua fuchsia " +
  "beige coral crimson indigo ivory khaki lavender salmon tan tomato turquoise violet wheat orchid plum skyblue lightblue lightgreen lightyellow lightpink lightgray " +
  "lightgrey darkblue darkgreen darkred darkgray darkgrey darkorange hotpink deeppink chocolate sienna peru seagreen limegreen forestgreen steelblue royalblue " +
  "slategray slategrey snow mintcream peachpuff orangered goldenrod springgreen dodgerblue firebrick").split(" "));

const NUM = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d{1,2})?$/;
const NUMS = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g;
const inRange = (s: string): boolean => (s.match(NUMS) ?? []).every((n) => Math.abs(Number(n)) <= MAX_NUMBER);

const num = (v: string): string | null => (NUM.test(v) && inRange(v) ? v : null);
const unit = (v: string): string | null => { const n = num(v); return n !== null && Number(n) >= 0 && Number(n) <= 1 ? n : null; };
const size = (v: string): string | null => { const n = num(v.replace(/px$/, "")); return n !== null && Number(n) >= 0 ? n : null; };
function color(v: string): string | null {
  const s = v.toLowerCase();
  if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(s) || NAMED.has(s)) return s;
  return /^rgba?\(\s*\d{1,3}%?\s*,\s*\d{1,3}%?\s*,\s*\d{1,3}%?\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/.test(s) ? s : null;
}
const oneOf = (...xs: string[]) => (v: string): string | null => (xs.includes(v) ? v : null);
function transform(v: string): string | null {
  if (v.length > 300 || !/^(?:\s*(?:translate|rotate|scale|matrix|skewX|skewY)\s*\([-+\d.eE\s,]*\)\s*,?)+\s*$/.test(v)) return null;
  return inRange(v) ? v.replace(/\s+/g, " ").trim() : null;
}
function pathData(v: string): string | null {
  const s = v.replace(/\s+/g, " ").trim();
  return s.length <= MAX_PATH && /^[Mm][MmLlHhVvCcSsQqTtAaZz\d\s,.+\-eE]*$/.test(s) && inRange(s) ? s : null;
}
function pointList(v: string): string | null {
  const s = v.replace(/\s+/g, " ").trim();
  return s.length <= MAX_PATH && /^[\d\s,.+\-eE]+$/.test(s) && inRange(s) ? s : null;
}

const STYLE_ATTRS: Record<string, (v: string) => string | null> = {
  fill: color, stroke: color, "stroke-width": size, "stroke-miterlimit": size, opacity: unit, "fill-opacity": unit, "stroke-opacity": unit,
  "stroke-linecap": oneOf("butt", "round", "square"), "stroke-linejoin": oneOf("miter", "round", "bevel"),
  "fill-rule": oneOf("nonzero", "evenodd"), transform,
};

function cleanAttrs(tag: string, attrs: Map<string, string>): string | null {
  const out = new Map<string, string>();
  const put = (name: string, raw: string, check: (v: string) => string | null) => {
    const v = check(raw.trim());
    if (v !== null) out.set(name, v);
    // Màu lạ (url(#...), var(...)) mà bỏ trống thì SVG tô đen cả mảng: thay bằng một màu ấm.
    else if (name === "fill") out.set(name, "#ffd166");
  };
  // style="fill:#f00;..." được tách thành thuộc tính thường, đi qua cùng cổng kiểm; bản thân style không bao giờ được chép.
  const style = attrs.get("style");
  for (const [k, v] of attrs) {
    if (Object.hasOwn(STYLE_ATTRS, k)) put(k, v, STYLE_ATTRS[k]);
  }
  if (style) for (const decl of style.split(";")) {
    const i = decl.indexOf(":");
    const k = decl.slice(0, i).trim().toLowerCase();
    if (i > 0 && k !== "transform" && Object.hasOwn(STYLE_ATTRS, k)) put(k, decl.slice(i + 1), STYLE_ATTRS[k]);
  }
  for (const k of SHAPES[tag] ?? []) {
    const raw = attrs.get(k);
    if (raw === undefined) continue;
    const v = (k === "d" ? pathData : k === "points" ? pointList : ["r", "rx", "ry", "width", "height"].includes(k) ? size : num)(raw.trim());
    if (v !== null) out.set(k, v);
    else if (k === "d" || k === "points") return null; // hình không có nét: bỏ cả phần tử
  }
  if ((tag === "path" && !out.has("d")) || ((tag === "polygon" || tag === "polyline") && !out.has("points"))) return null;
  return [...out].map(([k, v]) => ` ${k}="${v}"`).join("");
}

type Tag = { close: boolean; name: string; attrs: Map<string, string>; selfClose: boolean; end: number };
function readTag(s: string, at: number): Tag | null {
  const head = /<(\/?)([A-Za-z][\w:.-]*)/y;
  head.lastIndex = at;
  const h = head.exec(s);
  if (!h) return null;
  const attrs = new Map<string, string>();
  const attr = /\s*([^\s=/>"'<]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/y;
  const tail = /\s*(\/?)>/y;
  let i = head.lastIndex;
  for (;;) {
    tail.lastIndex = i;
    const t = tail.exec(s);
    if (t) return { close: h[1] === "/", name: h[2], attrs, selfClose: t[1] === "/", end: tail.lastIndex };
    attr.lastIndex = i;
    const a = attr.exec(s);
    if (!a || attr.lastIndex === i) return null;
    if (!attrs.has(a[1])) attrs.set(a[1], a[2] ?? a[3] ?? a[4] ?? "");
    i = attr.lastIndex;
  }
}

/** Trả `<svg ... viewBox="0 0 200 200">` đã viết lại, hoặc null nếu không đọc được hay chẳng còn gì để vẽ. */
export function cleanSvg(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const start = raw.search(/<svg[\s/>]/i);
  if (start < 0 || raw.length > MAX_RAW) return null;
  let i = start;
  let out = "";
  let elements = 0, shapes = 0;
  let rootGroup = "";
  // Mỗi mục: tên thẻ gốc và thẻ đóng cần viết (null = thẻ lạ, cả ruột bị bỏ).
  const stack: { name: string; close: string | null }[] = [];
  for (;;) {
    const lt = raw.indexOf("<", i);
    if (lt < 0) return null; // thiếu </svg>: bản bị cắt giữa chừng
    if (raw.startsWith("<!--", lt)) {
      const e = raw.indexOf("-->", lt + 4);
      if (e < 0) return null;
      i = e + 3;
      continue;
    }
    if (raw.startsWith("<![CDATA[", lt)) {
      const e = raw.indexOf("]]>", lt + 9);
      if (e < 0) return null;
      i = e + 3;
      continue;
    }
    if (raw[lt + 1] === "!" || raw[lt + 1] === "?") {
      const e = raw.indexOf(">", lt + 2);
      if (e < 0) return null;
      i = e + 1;
      continue;
    }
    const t = readTag(raw, lt);
    if (!t) {
      if (/[A-Za-z/]/.test(raw[lt + 1] ?? "")) return null;
      i = lt + 1;
      continue;
    }
    i = t.end;
    if (t.close) {
      const top = stack.pop();
      if (!top || top.name !== t.name) return null;
      if (top.close !== null) out += top.close;
      if (stack.length === 0) break;
      continue;
    }
    if (++elements > MAX_ELEMENTS || stack.length >= MAX_DEPTH) return null;
    if (stack.length === 0) {
      if (t.name.toLowerCase() !== "svg" || t.selfClose) return null;
      const box = (t.attrs.get("viewBox") ?? "0 0 200 200").trim().split(/[\s,]+/).map(Number);
      const [x, y, w, h] = box.length === 4 && box.every((n) => Number.isFinite(n) && Math.abs(n) <= MAX_NUMBER) && box[2] > 0 && box[3] > 0 ? box : [0, 0, 200, 200];
      let style = cleanAttrs("g", new Map([...t.attrs].filter(([k]) => k !== "transform"))) ?? "";
      if (x !== 0 || y !== 0 || w !== 200 || h !== 200) {
        const k = 200 / Math.max(w, h);
        const r = (n: number) => Number(n.toFixed(4));
        style += ` transform="translate(${r((200 - w * k) / 2 - x * k)} ${r((200 - h * k) / 2 - y * k)}) scale(${r(k)})"`;
      }
      rootGroup = style;
      stack.push({ name: t.name, close: "" });
      continue;
    }
    const skipping = stack.some((f) => f.close === null);
    const known = Object.hasOwn(SHAPES, t.name);
    const attrs = !skipping && known ? cleanAttrs(t.name, t.attrs) : null;
    if (attrs !== null) {
      if (t.name !== "g") shapes++;
      out += `<${t.name}${attrs}`;
      if (t.selfClose) out += "/>";
      else {
        out += ">";
        stack.push({ name: t.name, close: `</${t.name}>` });
      }
    } else if (!t.selfClose) stack.push({ name: t.name, close: null });
    if (out.length > MAX_OUT) return null;
  }
  if (!shapes) return null;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${rootGroup ? `<g${rootGroup}>${out}</g>` : out}</svg>`;
}
