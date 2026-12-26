// docs/38: SVG của mô hình là dữ liệu chưa tin cậy. Mọi đường chèn mã phải biến mất, hình thường phải còn nguyên.
import test from "node:test";
import assert from "node:assert/strict";
import { cleanSvg } from "../server/lac/svg.ts";
import { drawSprite } from "../server/lac/sprite.ts";

const wrap = (inner: string, root = "") => `<svg viewBox="0 0 200 200"${root}>${inner}</svg>`;
const DOT = '<circle cx="10" cy="10" r="5" fill="#fff"/>';

const ATTACKS = [
  "<script>alert(1)</script>", '<script xlink:href="//e/x.js"/>', '<g onload="alert(1)">' + DOT + "</g>", '<circle r="3" onclick="x()" onmouseover=x()/>',
  '<a href="javascript:alert(1)"><circle r="9"/></a>', '<image href="https://e/x.png" onerror="x()"/>', '<use xlink:href="data:image/svg+xml;base64,AAAA#a"/>',
  "<foreignObject><body xmlns='http://www.w3.org/1999/xhtml'><img src=x onerror=alert(1)></img></body></foreignObject>",
  "<style>*{background:url(//e)}</style>", '<animate attributeName="href" values="javascript:alert(1)"/>', '<set attributeName="onmouseover" to="alert(1)"/>',
  '<rect width="5" height="5" fill="url(https://e/#a)" style="background:url(//e);x:expression(alert(1))"/>', '<path d="M0 0&quot;/><script>x</script>"/>',
  '<path d="M0 0L1 1" transform="translate(1);alert(1)"/>', '<circle r="5" fill="&#x6a;avascript:alert(1)"/>', '<circle r="5" class="a" id="b" data-x="y" href="//e"/>',
  "<SCRIPT>alert(1)</SCRIPT>", "<svg onload=alert(1)><circle r='2'/></svg>", '<!--><script>alert(1)</script>-->', "<![CDATA[<script>alert(1)</script>]]>",
  '<text>địa chỉ</text><title><script>x</script></title>', "<iframe src=//e></iframe>",
];

test("tấn công kiểu nào cũng không lọt được gì", () => {
  for (const bad of ATTACKS) {
    for (const input of [wrap(bad + DOT), wrap(DOT + bad, ' onload="alert(1)" style="background:url(//e)"')]) {
      const out = cleanSvg(input);
      if (out === null) continue;
      const body = out.replace('xmlns="http://www.w3.org/2000/svg"', "");
      assert.ok(!/script|on\w+\s*=|href|url\(|javascript|expression|style|foreign|image|<a\b|&|data:|https?:|\/\/e|iframe|animate|<use/i.test(body), `${input}\n=> ${out}`);
    }
  }
});

test("hỏng, cắt dở, rỗng, quá to thì null", () => {
  for (const x of [null, 5, "", "chào", "<svg>", "<svg/>", wrap(""), wrap("<g></g>"), '<svg><circle r="5"/>', "<svg><g></svg></g>", wrap('<path d="'), wrap('<path d="M1e999 0"/>'),
    wrap('<circle r="5"/>'.repeat(400)), wrap(`<path d="M${"1 ".repeat(30_000)}"/>`), wrap("<g>".repeat(30) + DOT + "</g>".repeat(30)), "<div>" + DOT + "</div>"]) {
    assert.equal(cleanSvg(x), null, String(x).slice(0, 60));
  }
});

test("hình thường giữ nguyên nét và màu; chạy lại không đổi", () => {
  const out = cleanSvg('Đây nè:\n```svg\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" stroke="#1f2a44" stroke-width="4">\n<g transform="translate(4, 5) rotate(10)">' +
    '<path d="M10 10C20 20 30 30 40 40Z" fill="#5BBF5B"/><ellipse cx="50" cy="60" rx="20" ry="10" style="fill: orange; stroke-linejoin: round"/>' +
    '<polygon points="1,2 3,4 5,6"/><line x1="0" y1="0" x2="9" y2="9"/><rect x="-5" y="2" width="30" height="4" rx="2" opacity=".5"/></g></svg>\n```')!;
  assert.ok(out.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g stroke="#1f2a44" stroke-width="4">'), out);
  for (const bit of ['d="M10 10C20 20 30 30 40 40Z"', 'fill="#5bbf5b"', 'fill="orange"', 'stroke-linejoin="round"', 'points="1,2 3,4 5,6"', 'x2="9"', 'opacity=".5"', 'transform="translate(4, 5) rotate(10)"']) assert.ok(out.includes(bit), bit);
  assert.equal(cleanSvg(out), out);
});

test("viewBox khác được co về 200×200", () => {
  assert.ok(cleanSvg('<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>')!.includes('transform="translate(0 0) scale(2)"'));
  assert.ok(cleanSvg('<svg viewBox="x"><circle r="4"/></svg>'));
});

test("vẽ một hình: hỏng thì thử đúng một lần nữa; ngắt thì thôi", async () => {
  let calls = 0;
  const provider = (...answers: string[]) => ({ complete: async () => null, async *stream() { yield answers[Math.min(calls++, answers.length - 1)]; } });
  const signal = new AbortController().signal;
  assert.ok(await drawSprite(provider("hỏng", wrap(DOT)), "mèo", signal));
  assert.equal(calls, 2);
  calls = 0;
  assert.equal(await drawSprite(provider("hỏng"), "mèo", signal), null);
  assert.equal(calls, 2);
  calls = 0;
  assert.equal(await drawSprite(provider(wrap(DOT)), "mèo", AbortSignal.abort()), null);
  assert.equal(calls, 0);
});
