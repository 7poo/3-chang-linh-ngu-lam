import type { BoardView, Val } from "../../lib/tutor/contract.ts";
import { Canvas, circleD, clamp, declutter, r1, textWidth, type Pt, type Scene } from "./core.ts";

type Shape = Extract<BoardView, { kind: "shape" }>;
type Solid = Extract<BoardView, { kind: "solid" }>;
const known = (v?: Val) => (v && v.v !== null && Number.isFinite(v.v) && v.v > 0 ? v.v : null);
const LS = 17;

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const unit = (v: Pt): Pt => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** Đổi tọa độ toán (y hướng lên) sang khung vẽ, vừa trong maxW × maxH. */
function fit(pts: Pt[], maxW: number, maxH: number): (p: Pt) => Pt {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y1 = Math.max(...ys);
  const s = Math.min(maxW / (Math.max(...xs) - x0 || 1), maxH / (y1 - Math.min(...ys) || 1));
  return (p) => [r1((p[0] - x0) * s), r1((y1 - p[1]) * s)];
}

function helpers(c: Canvas, named = false) {
  /** Nhãn đặt ngoài đoạn pq theo hướng `out`. */
  const label = (ids: string[], at: Pt, out: Pt, s: string, gap = 6) => {
    const u = unit(out), w = textWidth(s, LS, true);
    const d = gap + Math.abs(u[0]) * (w / 2) + Math.abs(u[1]) * 11;
    c.text(ids, at[0] + u[0] * d, at[1] + u[1] * d, s, { bold: true, cls: s === "?" ? "t ask" : "t num" });
  };
  /** Cạnh được tô + đường kích thước có vạch chặn ở ngoài + số đo. */
  const dim = (id: string, p: Pt, q: Pt, out: Pt, s: string | null, side = true) => {
    const u = unit(out);
    if (side) c.line([id], "side", p, q);
    if (s === null) return;
    const off = named ? 24 : 11, a = add(p, u, off), b = add(q, u, off);
    c.line([id], "thin dimline", a, b, 0);
    for (const e of [a, b]) c.line([id], "thin dimline", add(e, u, -5), add(e, u, 5), 0);
    label([id], mid(a, b), u, s, 5);
  };
  const right = (ids: string[], v: Pt, a: Pt, b: Pt, k = 13) => {
    const u = unit(sub(a, v)), w = unit(sub(b, v));
    c.poly(ids, "thin mark", [add(v, u, k), add(add(v, u, k), w, k), add(v, w, k)], false, 0);
  };
  const name = (at: Pt, center: Pt, s: string, ids = ["names"]) => {
    const u = unit(sub(at, center));
    c.text(ids, at[0] + u[0] * 14, at[1] + u[1] * 14, s, { bold: true, cls: "t name" });
  };
  return { label, dim, right, name };
}

export function shapeScene(b: Shape, W: number, H?: number): Scene {
  const c = new Canvas(), { dims, shape } = b, h = helpers(c, !!b.names && shape !== "circle" && shape !== "angle");
  const txt = (k: keyof Shape["dims"]) => dims[k]?.s ?? null;
  const widest = Math.max(20, ...Object.values(dims).map((v) => textWidth(v!.s, LS, true)));
  const maxW = Math.max(150, Math.min(W, 500) - 2 * (widest + 30)), maxH = Math.min(clamp(W * 0.5, 150, 220), H ? Math.max(80, H - 100) : 999);
  const names = [...(b.names ?? "")];
  const center = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  /** Nền, viền, viền chạy quanh, tên đỉnh, trung điểm: chung cho các đa giác. */
  const body = (P: Pt[]) => {
    c.poly(["inside"], "soft f1", P);
    c.poly(["outline"], "ink shape", P);
    c.poly(["around"], "around", P);
    const d = `M${P.map((p) => `${p[0]} ${p[1]}`).join("L")}Z`;
    c.items.push({ t: "walk", ids: ["around"], cls: "walker", d, box: c.items[c.items.length - 1].box });
    const o = center(P);
    P.forEach((p, i) => { if (names[i]) h.name(p, o, names[i]); });
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], m = mid(p, q), u = unit(sub(q, p)), n: Pt = [-u[1], u[0]];
      c.circle(["mid"], "dot accent", m[0], m[1], 4);
      for (const k of [mid(p, m), mid(m, q)]) c.line(["mid"], "thin mark", add(k, n, 5), add(k, n, -5), 0);
    });
    return o;
  };

  if (shape === "rectangle" || shape === "square") {
    const a = known(dims.a), bb = shape === "square" ? a : known(dims.b);
    const ratio = shape === "square" ? 1 : clamp(a && bb ? a / bb : 1.6, 0.25, 4);
    const f = fit([[0, 0], [ratio, 1]], maxW, maxH);
    const A = f([0, 1]), B = f([ratio, 1]), C = f([ratio, 0]), D = f([0, 0]);
    const w = C[0] - D[0], hh = C[1] - B[1];
    const nx = a && Number.isInteger(a) && a <= 40 ? a : 0, ny = bb && Number.isInteger(bb) && bb <= 40 ? bb : 0;
    const rowH = hh / (ny || 3);
    c.rect(["row"], "soft f3 rowfill", D[0], D[1] - rowH, w, rowH, 0);
    body([A, B, C, D]);
    if (nx && ny) {
      for (let i = 1; i < nx; i++) c.line(["grid"], "cell", [D[0] + (w * i) / nx, A[1]], [D[0] + (w * i) / nx, D[1]], 0);
      for (let i = 1; i < ny; i++) c.line(["grid"], "cell", [D[0], A[1] + (hh * i) / ny], [C[0], A[1] + (hh * i) / ny], 0);
    }
    if (nx) for (let i = 1; i < nx; i++) c.line(["row"], "cell strong", [D[0] + (w * i) / nx, D[1] - rowH], [D[0] + (w * i) / nx, D[1]], 0);
    c.line(["row"], "cell strong", [D[0], D[1] - rowH], [C[0], D[1] - rowH], 0);
    c.line(["cut"], "cut dash", A, C);
    h.right(["right"], D, A, C);
    const sb = shape === "square" ? txt("a") : txt("b");
    h.dim("a", D, C, [0, 1], txt("a"));
    h.dim("a2", A, B, [0, -1], txt("a"));
    h.dim("b", C, B, [1, 0], sb);
    h.dim("b2", D, A, [-1, 0], sb);
  } else if (shape === "triangle") {
    const a = known(dims.a), hv = known(dims.h), bs = known(dims.b), cs = known(dims.c);
    let ax = 0.32, ht = a && hv ? hv / a : 0.7;
    if (a && bs && cs && bs + cs > a && a + bs > cs && a + cs > bs) {
      const x = (a * a + cs * cs - bs * bs) / (2 * a);
      ax = x / a;
      if (!hv) ht = Math.sqrt(Math.max(0, cs * cs - x * x)) / a;
    } else if (a && hv && cs && cs >= hv) ax = Math.sqrt(cs * cs - hv * hv) / a;
    ht = clamp(ht, 0.25, 2);
    ax = clamp(ax, -0.4, 1.4);
    const Bm: Pt = [0, 0], Cm: Pt = [1, 0], Am: Pt = [ax, ht], C2m: Pt = [1 + ax, ht];
    const f = fit([Bm, Cm, Am, C2m], maxW * 1.1, maxH);
    const A = f(Am), B = f(Bm), C = f(Cm), C2 = f(C2m), F = f([ax, 0]);
    c.poly(["copy"], "ink soft f2 copy", [A, C2, C]);
    const o = body([A, B, C]);
    const onB = Math.abs(ax) < 0.02, onC = Math.abs(ax - 1) < 0.02;
    if (ax < 0) c.line(["h"], "thin dash", F, B);
    if (ax > 1) c.line(["h"], "thin dash", C, F);
    c.line(["h"], onB || onC ? "side" : "height dash", A, F);
    h.right(["h"], F, A, ax > 0.5 ? B : C);
    h.right(["right"], onC ? C : onB ? B : F, A, onC ? B : C);
    if (txt("h") !== null) h.label(["h"], [A[0], A[1] + (F[1] - A[1]) * 0.58], onB ? [-1, 0] : [onC || ax > 0.5 ? -1 : 1, 0], txt("h")!);
    c.line(["cut"], "cut dash", mid(A, B), mid(A, C));
    h.dim("a", B, C, [0, 1], txt("a"));
    const outN = (p: Pt, q: Pt): Pt => { const u = unit(sub(q, p)); let n: Pt = [-u[1], u[0]]; const m = mid(p, q); if ((m[0] - o[0]) * n[0] + (m[1] - o[1]) * n[1] < 0) n = [-n[0], -n[1]]; return n; };
    h.dim("b", C, A, outN(C, A), txt("b"));
    h.dim("c", A, B, outN(A, B), txt("c"));
  } else if (shape === "trapezium" || shape === "parallelogram") {
    const trap = shape === "trapezium";
    const a = known(dims.a), bv = known(dims.b), hv = known(dims.h);
    const ht = clamp(a && hv ? hv / a : 0.55, 0.25, 1.4);
    const top = trap ? clamp(a && bv ? bv / a : 0.6, 0.2, 1.5) : 1;
    let off: number;
    if (trap) off = (1 - top) * 0.3;
    else off = a && bv && hv && bv > hv ? Math.sqrt(bv * bv - hv * hv) / a : ht * 0.4;
    off = trap ? off : clamp(off, 0.08, 0.9);
    const Dm: Pt = [0, 0], Cm: Pt = [1, 0], Bm: Pt = [off + top, ht], Am: Pt = [off, ht];
    const extra: Pt[] = trap ? [[1 + top, 0], [off + 1 + top, ht]] : [[1 + off, 0]];
    const f = fit([Dm, Cm, Bm, Am, ...extra], maxW * (trap ? 1.25 : 1.05), maxH * 0.9);
    const A = f(Am), B = f(Bm), C = f(Cm), D = f(Dm), F = f([off, 0]);
    if (trap) c.poly(["copy"], "ink soft f2 copy", [B, f([off + 1 + top, ht]), f([1 + top, 0]), C]);
    else {
      c.poly(["copy"], "ink soft f2 copy", [B, f([off + 1, 0]), C]);
      c.poly(["cut"], "soft f2 copy", [C, f([1 + off, 0]), B]);
      c.poly(["cut"], "cut dash", [C, f([1 + off, 0]), B], true, 0);
    }
    body([A, B, C, D]);
    c.line(["cut"], "cut dash", A, F);
    c.line(["h"], "height dash", A, F);
    h.right(["h"], F, A, C);
    h.right(["right"], F, A, C);
    if (txt("h") !== null) h.label(["h"], mid(A, F), [1, 0], txt("h")!);
    h.dim("a", D, C, [0, 1], txt("a"));
    if (trap) h.dim("b", A, B, [0, -1], txt("b"));
    else {
      h.dim("a2", A, B, [0, -1], txt("a"));
      const u = unit(sub(B, C));
      h.dim("b", D, A, [u[1], -u[0]], txt("b"));
      h.dim("b2", C, B, [-u[1], u[0]], txt("b"));
    }
  } else if (shape === "rhombus") {
    const m = known(dims.m), n = known(dims.n);
    const ratio = clamp(m && n ? m / n : 1.5, 0.25, 4);
    const f = fit([[0, 0], [ratio, 1]], maxW, maxH);
    const A = f([ratio / 2, 1]), B = f([ratio, 0.5]), C = f([ratio / 2, 0]), D = f([0, 0.5]), O = f([ratio / 2, 0.5]);
    body([A, B, C, D]);
    c.line(["m"], "height dash", D, B);
    c.line(["n"], "height dash", A, C);
    h.right(["right", "m", "n"], O, B, A, 11);
    for (const p of c.items.slice(-1)) p.own = ["right"];
    // Số đo đường chéo đặt ngoài hình, bằng đường kích thước song song với đường chéo.
    h.dim("m", [D[0], C[1] + 10], [B[0], C[1] + 10], [0, 1], txt("m"), false);
    h.dim("n", [B[0] + 10, C[1]], [B[0] + 10, A[1]], [1, 0], txt("n"), false);
  } else if (shape === "circle") {
    const R = Math.min(maxH, maxW) / 2, O: Pt = [R, R];
    const box = { x: 0, y: 0, w: 2 * R, h: 2 * R };
    c.circle(["inside"], "soft f1", R, R, R);
    c.circle(["outline"], "ink shape", R, R, R);
    // Hình vuông cạnh bằng bán kính: góc phần tư trên bên trái, tránh đường bán kính đang vẽ chếch lên bên phải.
    c.poly(["rsq"], "soft f3 rsq", [[0, 0], [R, 0], [R, R], [0, R]], true, 0);
    c.poly(["rsq"], "height dash", [[0, 0], [R, 0], [R, R], [0, R]], true, 0);
    c.circle(["around"], "around", R, R, R);
    c.items.push({ t: "walk", ids: ["around"], cls: "walker", d: circleD(R, R, R), box });
    c.circle(["outline", "r", "d"], "dot", R, R, 4);
    if (names[0]) c.text(["names", "outline"], R - 11, R + 15, names[0], { bold: true, cls: "t name" });
    if (txt("r") !== null) {
      const E: Pt = [R + R * Math.cos(-0.75), R + R * Math.sin(-0.75)];
      c.line(["r"], "side", O, E);
      // Số đo nằm phía dưới bán kính: phía trên là chỗ của hình vuông cạnh bằng bán kính.
      h.label(["r"], mid(O, E), [0.68, 0.73], txt("r")!, 4);
    }
    if (txt("d") !== null) {
      c.line(["d"], "height", [0, R], [2 * R, R]);
      h.label(["d"], [R * 1.45, R], [0, 1], txt("d")!, 4);
    }
  } else if (shape === "angle") {
    const deg = clamp(known(dims.deg) ?? 50, 1, 359), rad = (deg * Math.PI) / 180;
    const L = Math.min(maxW, maxH * 1.2) * (deg > 100 ? 0.6 : 0.95);
    const V: Pt = [0, 0], P: Pt = [L, 0], Q: Pt = [L * Math.cos(rad), -L * Math.sin(rad)];
    c.poly(["outline"], "ink shape", [Q, V, P], false, 0.8);
    c.circle(["outline"], "dot", 0, 0, 4);
    const R = deg < 30 ? 62 : 36;
    const arc = Array.from({ length: 17 }, (_, i): Pt => [R * Math.cos((rad * i) / 16), -R * Math.sin((rad * i) / 16)]);
    c.poly(["deg"], "soft f2", [V, ...arc], true, 0);
    if (deg === 90) { h.right(["deg"], V, P, Q, 24); h.right(["right"], V, P, Q, 24); }
    else c.poly(["deg"], "side", arc, false, 0);
    if (txt("deg") !== null) {
      const u: Pt = [Math.cos(rad / 2), -Math.sin(rad / 2)];
      h.label(["deg"], add(V, u, R), u, /\d$/.test(txt("deg")!) ? `${txt("deg")}°` : txt("deg")!, 6);
    }
    if (names.length >= 3) {
      c.text(["names"], Q[0], Q[1] - 14, names[0], { bold: true, cls: "t name" });
      c.text(["names"], -14, 8, names[1], { bold: true, cls: "t name" });
      c.text(["names"], P[0] + 14, 0, names[2], { bold: true, cls: "t name" });
    }
  } else {
    const L = maxW, A: Pt = [0, 0], B: Pt = [L, 0], M: Pt = [L / 2, 0];
    c.line(["outline", "a"], "ink shape", A, B, 0.6);
    for (const p of [A, B]) c.circle(["outline", "a"], "dot", p[0], p[1], 5);
    c.circle(["mid"], "dot accent", M[0], 0, 6);
    for (const k of [L / 4, (3 * L) / 4]) c.line(["mid"], "thin mark", [k, -8], [k, 8], 0);
    const three = names.length >= 3;
    if (names.length) {
      c.text(["names"], 0, -20, names[0], { bold: true, cls: "t name" });
      c.text(["names"], L, -20, names[names.length - 1], { bold: true, cls: "t name" });
      if (three) c.text(["mid", "names"], L / 2, -20, names[1], { bold: true, cls: "t name" });
    }
    h.dim("a", A, B, [0, 1], txt("a"), true);
  }
  declutter(c.items);
  return c.scene(Math.min(W, 340), 14);
}

/** Hình khối vẽ xiên (cavalier): cạnh khuất nét đứt. `net`: có hiện hình khai triển thì mới chừa chỗ. */
export function solidScene(s: Solid, W: number, showNet: boolean, H0?: number): Scene {
  const c = new Canvas(), h = helpers(c);
  const cube = s.shape === "cube";
  const va = known(s.dims.a), vb = cube ? va : known(s.dims.b), vc = cube ? va : known(s.dims.c);
  let [a, b, cc] = cube ? [1, 1, 1] : [va ?? 1.6, vb ?? 1, vc ?? 1.1];
  const top = Math.max(a, b, cc);
  [a, b, cc] = [a, b, cc].map((v) => Math.max(v, top / 4));
  const sa = s.dims.a.s, sb = cube ? sa : s.dims.b.s, sc = cube ? sa : s.dims.c.s;
  const widest = Math.max(...[sa, sb, sc].map((t) => textWidth(t, LS, true)));
  const wide = showNet && W >= 560;
  const maxW = Math.max(150, Math.min(wide ? W * 0.52 : W, 460) - 2 * (widest + 22));
  const k = 0.5 * Math.SQRT1_2;
  const tall = Math.min(clamp(W * 0.45, 140, showNet && !wide ? 150 : 210), H0 ? Math.max(70, showNet && !wide ? H0 * 0.4 : H0 - 80) : 999);
  const sc1 = Math.min(maxW / (a + b * k), tall / (cc + b * k));
  const W1 = a * sc1, H = cc * sc1, dx = b * k * sc1, dy = -b * k * sc1;
  const P = (x: number, y: number, z: number): Pt => [r1(x * W1 + z * dx), r1(-y * H + z * dy)];
  const v = { A: P(0, 0, 0), B: P(1, 0, 0), C: P(1, 1, 0), D: P(0, 1, 0), E: P(0, 0, 1), F: P(1, 0, 1), G: P(1, 1, 1), H: P(0, 1, 1) };
  const faces = { front: [v.A, v.B, v.C, v.D], top: [v.D, v.C, v.G, v.H], right: [v.B, v.F, v.G, v.C], back: [v.E, v.F, v.G, v.H], left: [v.A, v.E, v.H, v.D], bottom: [v.A, v.B, v.F, v.E] };
  c.poly(["outline"], "soft face1", faces.front, true, 0);
  c.poly(["outline"], "soft face2", faces.top, true, 0);
  c.poly(["outline"], "soft face3", faces.right, true, 0);
  for (const f of [faces.back, faces.left, faces.right, faces.front]) c.poly(["sides"], "soft wash f2", f, true, 0);
  c.poly(["base"], "soft f1 basefill", faces.bottom, true, 0);
  c.poly(["base"], "side", faces.bottom, true, 0);
  // Một lớp khối đơn vị ở đáy (chỉ khi các cạnh là số nguyên nhỏ).
  if (va && vb && vc && [va, vb, vc].every((n) => Number.isInteger(n) && n <= 6)) {
    const hy = 1 / vc;
    c.poly(["layer"], "soft f3", [P(0, 0, 0), P(1, 0, 0), P(1, hy, 0), P(0, hy, 0)], true, 0);
    c.poly(["layer"], "soft f3", [P(1, 0, 0), P(1, 0, 1), P(1, hy, 1), P(1, hy, 0)], true, 0);
    c.poly(["layer"], "soft face2 f3", [P(0, hy, 0), P(1, hy, 0), P(1, hy, 1), P(0, hy, 1)], true, 0);
    for (let i = 0; i <= va; i++) {
      c.line(["layer"], "cell strong", P(i / va, 0, 0), P(i / va, hy, 0), 0);
      c.line(["layer"], "cell strong", P(i / va, hy, 0), P(i / va, hy, 1), 0);
    }
    for (let j = 0; j <= vb; j++) {
      c.line(["layer"], "cell strong", P(0, hy, j / vb), P(1, hy, j / vb), 0);
      c.line(["layer"], "cell strong", P(1, 0, j / vb), P(1, hy, j / vb), 0);
    }
    for (const y of [0, hy]) { c.line(["layer"], "cell strong", P(0, y, 0), P(1, y, 0), 0); c.line(["layer"], "cell strong", P(1, y, 0), P(1, y, 1), 0); }
  }
  for (const [p, q] of [[v.E, v.A], [v.E, v.F], [v.E, v.H]]) c.line(["outline"], "thin dash", p, q);
  for (const [p, q] of [[v.A, v.B], [v.B, v.C], [v.C, v.D], [v.D, v.A], [v.D, v.H], [v.H, v.G], [v.G, v.C], [v.B, v.F], [v.F, v.G]]) c.line(["outline"], "ink shape", p, q, 0.8);
  h.dim("a", v.A, v.B, [0, 1], sa);
  h.dim("b", v.B, v.F, [Math.SQRT1_2, Math.SQRT1_2], sb);
  h.dim("c", v.A, v.D, [-1, 0], sc);
  declutter(c.items);

  if (showNet) {
    const cur = c.items.map((p) => p.box);
    const x1 = Math.max(...cur.map((p) => p.x + p.w)), y1 = Math.max(...cur.map((p) => p.y + p.h));
    const y0 = Math.min(...cur.map((p) => p.y)), x0 = Math.min(...cur.map((p) => p.x));
    const room = wide ? W - (x1 - x0) - 60 : Math.min(W, 420) - 30;
    const u = Math.min(room / (2 * a + 2 * b), 190 / (cc + 2 * b));
    const nx = wide ? x1 + 30 : x0 + (x1 - x0 - (2 * a + 2 * b) * u) / 2;
    const ny = wide ? y0 + (y1 - y0 - (cc + 2 * b) * u) / 2 : y1 + 18;
    const face = (x: number, y: number, w: number, hh: number, cls: string, also?: string) => {
      c.rect(["net"], `ink ${cls}`, nx + x * u, ny + y * u, w * u, hh * u, 2);
      if (also) c.rect([also], `soft wash ${cls}`, nx + x * u, ny + y * u, w * u, hh * u, 2);
      if (also) c.items[c.items.length - 1].need = ["net"];
    };
    face(0, b, b, cc, "f2", "sides");
    face(b, b, a, cc, "f2", "sides");
    face(b + a, b, b, cc, "f2", "sides");
    face(2 * b + a, b, a, cc, "f2", "sides");
    face(b, 0, a, b, "f4");
    face(b, b + cc, a, b, "f1", "base");
  }
  return c.scene(Math.min(W, 340), 14);
}
