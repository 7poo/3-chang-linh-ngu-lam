// Ba dạng cần nhiều đại lượng: góc còn lại của tam giác, lát gạch, phần đất còn lại. Mỗi dạng một khuôn câu đóng.
import { add, cmp, div, fmt, isInt, mul, q, sub, toNumber } from "../num.ts";
import type { BoardCue, SolveResult } from "../contract.ts";
import { onlyWords, read, words, type Read, type Unit } from "./c-text.ts";
import { Build, choice, cue, help, mini, num } from "./c-lesson.ts";

/** Bảng ghi dần kết quả: mỗi bước trả lời xong thì hiện thêm một dòng. */
function tally(b: Build, rows: [string, string, string][]): (upto: number, focus?: number) => BoardCue {
  b.board({ id: "bang", kind: "table", cols: ["Đại lượng", "Giá trị"], rows: rows.map(([id, label, cell]) => ({ id, cells: [label, cell] })), alt: "Bảng ghi các kết quả đã tìm được." });
  return (upto, focus) => cue("bang", ["head", ...rows.slice(0, upto).map((r) => r[0])], focus === undefined ? undefined : [rows[focus][0]]);
}

// ---- Góc còn lại ----------------------------------------------------------------------------------------------------
export function solveThirdAngle(problem: string): SolveResult {
  const r = read(problem);
  if (!r || r.q.some((x) => x.unit) || !/tam giac/.test(r.s) || !/goc/.test(r.s)) return null;
  const right = /tam giac vuong/.test(r.s);
  if (r.q.length !== (right ? 1 : 2)) return null;
  let s = ` ${r.s} `.replace(/ so do /g, " ");
  // Hỏi góc nào: "góc còn lại", "góc thứ ba", hoặc "góc C".
  let asked = "";
  s = s.replace(/(?<=(?:tinh|hoi|tim) )goc (?:nhon )?(con lai|thu ba|[abc])(?: (?:la )?bao nhieu(?: do)?)?|goc (con lai|thu ba|[abc]) (?:bang |la )?(?:bao nhieu|may) do/, (_a, x, y) => { asked = x ?? y; return " "; });
  if (!asked) return null;
  const named: string[] = [];
  let used = 0;
  s = s.replace(/(?:goc (?:nhon )?([abc]|thu nhat|thu hai)? ?(?:bang |la |= ?)?)?#(\d) ?(?:do(?![a-z])|°)/g, (_a, name) => { used++; if (name && name.length === 1) named.push(name); return " "; });
  if (used !== r.q.length || named.includes(asked) || new Set(named).size !== named.length) return null;
  if (!onlyWords(s, words("cho mot hinh tam giac vuong abc co hai cac goc nhon la bang va tinh hoi tim do trong cua biet ba"))) return null;
  const vals = r.q.map((x) => x.v);
  if (vals.some((v) => !isInt(v) || v.n <= 0)) return null;
  const sum = vals.reduce((t, v) => add(t, v), q(right ? 90 : 0));
  if (cmp(sum, q(180)) >= 0) return { ask: { say: "Hai góc đã cho cộng lại phải nhỏ hơn 180 độ. Con xem lại số đo nhé." } };
  if (right && vals[0].n >= 90) return { ask: { say: "Tam giác vuông chỉ có một góc 90 độ, hai góc kia bé hơn. Con xem lại đề nhé." } };
  const b = new Build();
  if (right) { b.calc("ga", "90"); b.given("gb", r.q[0]); } else { b.given("ga", r.q[0]); b.given("gb", r.q[1]); }
  b.calc("tong", "ga + gb");
  b.calc("gc", "180 - tong");
  b.board({ id: "g", kind: "bars", rows: [{ id: "r", label: "Ba góc", segs: [{ id: "g1", size: "ga", tag: "{ga} độ" }, { id: "g2", size: "gb", tag: "{gb} độ" }, { id: "g3", size: "gc", tag: "góc cần tìm", dashed: true }] }], braces: [{ id: "all", over: ["r"], tag: "180 độ" }], alt: "Ba góc của tam giác ghép liền thành nửa vòng." });
  const nm = asked.length === 1 ? `góc ${asked.toUpperCase()}` : "góc còn lại";
  b.step("Tổng ba góc", "Con nhớ một điều về tam giác: ba góc ghép lại được một góc bẹt.", {
    board: cue("g", ["r", "g1", "g2", "g3"]),
    ask: choice("Tổng ba góc của một tam giác là bao nhiêu độ?", "180 độ", [["90 độ", "Đó mới là một góc vuông."], ["360 độ", "Đó là cả một vòng tròn."]], "Ba góc ghép lại thành một đường thẳng.", "Góc bẹt bằng hai góc vuông.", r.problem.length),
    after: { write: "Tổng ba góc của tam giác là 180°", board: cue("g", ["all"], ["all"]) },
    help: help("Xé ba góc của một tam giác giấy rồi ghép sát nhau, chúng nằm vừa trên một đường thẳng.", [mini("Đường thẳng là góc bẹt."), mini("Góc bẹt gồm hai góc vuông.")], [mini("Ví dụ tam giác có ba góc đều 60 độ thì gộp lại vẫn đúng như vậy.")]),
  });
  b.step("Cộng hai góc đã biết", right ? "Tam giác vuông có sẵn một góc 90 độ. Con cộng nó với góc kia." : "Con gộp hai góc đề đã cho.", {
    board: cue("g", undefined, ["g1", "g2"]),
    ask: num("Hai góc đã biết cộng lại được bao nhiêu độ?", "tong", "Cộng hai số đo góc.", "Con tính {ga} + {gb}."),
    after: { write: "{ga}° + {gb}° = {tong}°", board: cue("g", undefined, ["g3"]) },
    help: help("Biết hai góc chiếm bao nhiêu thì mới biết còn lại bao nhiêu chỗ.", [mini("Góc thứ nhất {ga} độ."), mini("Góc thứ hai {gb} độ.")], [mini("Ví dụ hai góc 20 độ và 30 độ chiếm 50 độ.")]),
  });
  b.step("Tìm góc còn lại", "Phần còn trống trên góc bẹt là góc cần tìm.", {
    board: cue("g", ["all"], ["g3"]),
    ask: num(`Vậy ${nm} bằng bao nhiêu độ?`, "gc", "Lấy tổng ba góc bớt đi phần đã biết.", "Con tính 180 − {tong}.", [["tong", "Đó là hai góc đã biết. Con cần phần còn lại."]]),
    after: { write: "180° − {tong}° = {gc}°", board: cue("g", undefined, ["r"]) },
    help: help("Cả ba góc chiếm đúng nửa vòng, nên bớt hai góc đã có là còn góc thứ ba.", [mini("Cả ba là 180 độ."), mini("Đã dùng {tong} độ. Bớt đi.")], [mini("Ví dụ đã dùng 100 độ thì còn 80 độ.")]),
  });
  const t1 = right ? (vals[0].n === 40 ? 35 : 40) : Math.max(10, vals[0].n - 5), t2 = right ? 0 : Math.max(10, vals[1].n - 5);
  return { lesson: b.lesson({ kind: "goc-tam-giac", title: "Tìm góc còn lại", problem: r.problem, given: right ? ["Tam giác vuông", "Một góc {gb} độ"] : ["Góc thứ nhất {ga} độ", "Góc thứ hai {gb} độ"], wants: `Tính ${nm}.`, recap: "Lấy 180 độ trừ tổng hai góc đã biết.",
    twin: right ? `Một tam giác vuông có một góc nhọn ${t1} độ. Tính góc còn lại.` : `Một tam giác có hai góc là ${t1} độ và ${t2} độ. Tính góc còn lại.` }) };
}

// ---- Lát gạch -------------------------------------------------------------------------------------------------------
const lenOk = (r: Read, ids: number[]) => ids.every((i) => r.q[i].unit?.dim === "len" && cmp(r.q[i].v, q(0)) > 0 && toNumber(r.q[i].v) <= 10000);
const sq = (u: Unit) => (["mm", "cm", "dm", "m"].includes(u.s) ? `${u.s}²` : "");
const DIMS = String.raw`(?:chieu )?dai (?:la )?#(\d+) ?(?:,|va)? ?(?:chieu )?rong (?:la )?#(\d+)`;

export function solveTiling(problem: string): SolveResult {
  const r = read(problem);
  if (!r || r.q.length !== 3 || !/\blat\b/.test(r.s)) return null;
  let room: number[] = [], brick = -1, ask = false;
  let s = r.s.replace(/(?:phan )?(?:dien tich )?(?:cac )?mach vua khong dang ke/, " ")
    .replace(new RegExp(DIMS), (_a, i, j) => { room = [+i, +j]; return " "; })
    .replace(/(?:vien )?gach(?: men| hoa)? (?:hinh )?vuong(?: (?:co )?canh)? (?:la )?#(\d+)/, (_a, i) => { brick = +i; return " "; })
    .replace(/(?:can|het|phai dung|phai mua|can dung|can mua)(?: tat ca)?(?: it nhat)? (?:bao nhieu|may) vien(?: gach)?(?: nhu the| nhu vay| loai do)?|bao nhieu vien gach/, () => { ask = true; return " "; });
  if (room.length !== 2 || brick < 0 || !ask || !lenOk(r, [...room, brick])) return null;
  if (!onlyWords(s, words("mot cai can phong lop hoc san nen nha hanh lang hinh chu nhat co lat bang loai vien gach de kin het hoi tinh nguoi ta bac chu dung toan bo la do thi duoc phai"))) return null;
  const [A, W] = room.map((i) => r.q[i]), C = r.q[brick];
  if (A.unit!.s !== W.unit!.s || cmp(A.v, W.v) < 0 || C.unit!.f > A.unit!.f) return null;
  const U = A.unit!, u = C.unit!, f = (U.f / u.f) ** 2;
  if (!sq(U) || !sq(u)) return null;
  const roomSmall = mul(mul(A.v, W.v), q(f)), one = mul(C.v, C.v), count = div(roomSmall, one);
  if (!isInt(count) || count.n < 2 || count.n > 1e6 || !isInt(roomSmall)) return null;
  const b = new Build();
  b.given("a", A, U.s); b.given("w", W, U.s); b.given("c", C, u.s);
  b.calc("nen", "a * w", sq(U));
  if (f !== 1) { b.calc("he", String(f)); b.calc("nen2", "nen * he", sq(u)); }
  const floor = f !== 1 ? "nen2" : "nen";
  b.calc("vien", "c * c", sq(u));
  b.calc("so", `${floor} / vien`);
  b.board({ id: "p", kind: "shape", shape: "rectangle", dims: { a: "a", b: "w" }, alt: "Nền phòng dài {a.u}, rộng {w.u}." });
  b.board({ id: "v", kind: "shape", shape: "square", dims: { a: "c" }, alt: "Một viên gạch vuông cạnh {c.u}." });
  const rows: [string, string, string][] = [["t1", "Nền phòng", "{nen.u}"], ...(f !== 1 ? [["t2", "Nền, đổi đơn vị", "{nen2.u}"] as [string, string, string]] : []), ["t3", "Một viên gạch", "{vien.u}"], ["t4", "Số viên", "{so} viên"]];
  const T = tally(b, rows), at = (id: string) => rows.findIndex((x) => x[0] === id);
  b.step("Nghĩ cách làm", "Gạch phải phủ kín nền phòng, không chồng lên nhau.", {
    board: cue("p", ["outline", "a", "b", "inside"]),
    ask: choice("Muốn biết cần mấy viên, con làm thế nào?", "Diện tích nền chia diện tích một viên", [["Chu vi nền chia cạnh viên gạch", "Như vậy chỉ lát được một đường viền quanh phòng."], ["Chiều dài cộng chiều rộng", "Cộng hai cạnh không cho biết số viên gạch."]], "Gạch che phần nào của nền?", "Xem cả mặt nền chứa được mấy mặt viên gạch.", r.problem.length),
    after: { write: "Số viên = diện tích nền : diện tích một viên", board: cue("v", ["outline", "a", "inside"]) },
    help: help("Mỗi viên che một mảng nhỏ như nhau. Cần đủ mảng để che hết nền.", [mini("Tìm độ rộng của cả nền."), mini("Tìm độ rộng của một viên.")], [mini("Ví dụ nền rộng 12 ô, mỗi viên che 2 ô thì cần 6 viên.")]),
  });
  b.step("Diện tích nền", "Trước hết tính cả mặt nền.", {
    board: cue("p", ["a", "b", "inside"], ["inside"]),
    ask: num("Diện tích nền phòng là bao nhiêu?", "nen", "Nền là hình chữ nhật.", "Con tính {a} × {w}.", [["(a + w) * 2", "Con đang đi quanh phòng. Gạch lát cả mặt nền."]]),
    after: { write: "Nền: {a} × {w} = {nen.u}", board: T(at("t1") + 1, at("t1")) },
    help: help("Nền dài bao nhiêu, rộng bao nhiêu thì mặt nền trải theo cả hai chiều ấy.", [mini("Chiều dài {a.u}."), mini("Chiều rộng {w.u}. Nhân lại.")], [mini("Ví dụ nền 3 nhân 2 rộng 6 ô.")]),
  });
  if (f !== 1) b.step("Đổi cùng đơn vị", `Gạch đo bằng ${u.s}, nên diện tích nền cũng phải theo ${sq(u)}.`, {
    board: T(at("t1") + 1, at("t1")),
    ask: num(`{nen.u} bằng bao nhiêu ${sq(u)}?`, "nen2", "Hai đơn vị diện tích liền nhau gấp kém nhau một trăm lần.", `1 ${sq(U)} = {he} ${sq(u)}. Con lấy {nen} nhân số đó.`),
    after: { write: "{nen.u} = {nen2.u}", board: T(at("t2") + 1, at("t2")) },
    help: help("Đơn vị nhỏ đi thì số ô phải nhiều lên.", [mini(`Một ${sq(U)} chứa {he} ô ${sq(u)}.`), mini("Lấy số đo nhân lên.")], [mini("Ví dụ 2 m² là 20 000 cm².")]),
  });
  b.step("Diện tích một viên", "Giờ tính mặt của một viên gạch.", {
    board: cue("v", ["outline", "a", "inside"], ["inside"]),
    ask: num("Một viên gạch có diện tích bao nhiêu?", "vien", "Viên gạch là hình vuông.", "Con tính {c} × {c}.", [["c * 4", "Con đang đi quanh viên gạch."]]),
    after: { write: "Một viên: {c} × {c} = {vien.u}", board: T(at("t3") + 1, at("t3")) },
    help: help("Viên gạch vuông nên ngang dọc bằng nhau.", [mini("Cạnh gạch {c.u}."), mini("Cạnh nhân cạnh.")], [mini("Ví dụ gạch cạnh 5 cm rộng 25 cm².")]),
  });
  b.step("Đếm số viên", "Xem nền chứa được bao nhiêu mảng bằng một viên gạch.", {
    board: T(at("t3") + 1),
    ask: num("Cần bao nhiêu viên gạch?", "so", "Lấy diện tích nền chia diện tích một viên.", `Con tính {${floor}} : {vien}.`),
    after: { write: `{${floor}} : {vien} = {so} viên`, board: T(rows.length, at("t4")) },
    help: help("Chia là xem phần lớn chứa được mấy phần nhỏ.", [mini(`Nền rộng {${floor}.u}.`), mini("Mỗi viên che {vien.u}.")], [mini("Ví dụ 100 chia 25 được 4 viên.")]),
  });
  // Gấp đôi chiều dài thì số viên vẫn chia hết.
  const na = fmt(mul(A.v, q(2))), nw = fmt(W.v);
  return { lesson: b.lesson({ kind: "lat-gach", title: "Lát gạch nền phòng", problem: r.problem, given: ["Nền dài {a.u}, rộng {w.u}", "Gạch vuông cạnh {c.u}"], wants: "Cần bao nhiêu viên gạch?", recap: "Diện tích nền chia diện tích một viên, nhớ cùng đơn vị.",
    twin: `Một căn phòng dài ${na} ${U.s}, rộng ${nw} ${U.s}. Người ta lát nền bằng gạch vuông cạnh ${fmt(C.v)} ${u.s}. Hỏi cần bao nhiêu viên gạch?` }) };
}

// ---- Phần còn lại ---------------------------------------------------------------------------------------------------
export function solveCutout(problem: string): SolveResult {
  const r = read(problem);
  if (!r || !/con lai|trong (?:rau|hoa|cay)/.test(r.s) || /xung quanh|loi di|ben ngoai|mo rong/.test(r.s)) return null;
  let outer: number[] = [], inner: number[] = [], inside = false, ask = false, what = "";
  const BUILD = String.raw`(?:nguoi ta )?(?:co )?(?:dao|xay|lam|de)(?: mot)?(?: cai)? (ao|be|bon hoa|nha|gieng|san choi)(?: nuoc| ca)?`;
  let s = r.s
    .replace(new RegExp(`(?:o (?:chinh )?giua|ben trong|trong)(?: (?:manh|khu|thua))?(?: (?:vuon|dat|san|ruong))?(?: do| ay)?,? ?${BUILD} (?:hinh vuong (?:co )?canh (?:la )?#(\\d+)|hinh chu nhat (?:co )?${DIMS})`), (_a, thing, side, i, j) => { what = thing; inside = true; inner = side !== undefined ? [+side] : [+i, +j]; return " "; })
    .replace(new RegExp(DIMS), (_a, i, j) => { outer = [+i, +j]; return " "; })
    .replace(/(?:(?:tinh|hoi) )?dien tich (?:phan )?(?:(?:dat|vuon|san|ruong) )?(?:con lai|(?:de )?trong (?:rau|hoa|cay))(?: (?:cua )?(?:manh |khu |thua )?(?:vuon|dat|san|ruong))?(?: do| ay)?(?: (?:la )?bao nhieu(?: met vuong)?)?/, () => { ask = true; return " "; });
  if (!inside || !ask || outer.length !== 2 || r.q.length !== outer.length + inner.length || !lenOk(r, [...outer, ...inner])) return null;
  if (!onlyWords(s, words("mot manh khu thua vuon dat san ruong hinh chu nhat co la phan con lai de trong rau hoa cay cua nguoi ta bac chu do"))) return null;
  const U = r.q[outer[0]].unit!;
  if ([...outer, ...inner].some((i) => r.q[i].unit!.s !== U.s) || !sq(U)) return null;
  const [A, W] = outer.map((i) => r.q[i].v), [x, y = x] = inner.map((i) => r.q[i].v);
  if (cmp(A, W) < 0) return { ask: { say: "Chiều rộng đang lớn hơn chiều dài. Con xem lại hai số giúp mình nhé." } };
  const long = cmp(x, y) >= 0 ? x : y, short = cmp(x, y) >= 0 ? y : x;
  if (cmp(long, A) >= 0 || cmp(short, W) >= 0) return { ask: { say: "Phần ở giữa đang to hơn cả mảnh đất. Con xem lại số đo nhé." } };
  if (!isInt(mul(sub(mul(A, W), mul(x, y)), q(100)))) return null;
  const b = new Build(), sqr = inner.length === 1, name = what === "be" ? "bể" : what === "ao" ? "ao" : what === "bon hoa" ? "bồn hoa" : what === "nha" ? "nhà" : what === "gieng" ? "giếng" : "sân chơi";
  b.given("a", r.q[outer[0]], U.s); b.given("w", r.q[outer[1]], U.s);
  b.given("x", r.q[inner[0]], U.s); if (!sqr) b.given("y", r.q[inner[1]], U.s);
  const iy = sqr ? "x" : "y";
  b.calc("lon", "a * w", sq(U)); b.calc("nho", `x * ${iy}`, sq(U)); b.calc("con", "lon - nho", sq(U));
  b.board({ id: "p", kind: "shape", shape: "rectangle", dims: { a: "a", b: "w" }, alt: "Mảnh đất dài {a.u}, rộng {w.u}." });
  b.board({ id: "n", kind: "shape", shape: sqr ? "square" : "rectangle", dims: sqr ? { a: "x" } : { a: "x", b: "y" }, alt: `Phần làm ${name} ở giữa mảnh đất.` });
  const T = tally(b, [["t1", "Cả mảnh đất", "{lon.u}"], ["t2", `Phần làm ${name}`, "{nho.u}"], ["t3", "Còn lại", "{con.u}"]]);
  b.step("Phần còn lại là gì?", `Ở giữa mảnh đất có ${name}. Con hình dung phần đất bao quanh nó.`, {
    board: cue("p", ["outline", "a", "b", "inside"]),
    ask: choice("Muốn tìm diện tích còn lại, con làm thế nào?", `Cả mảnh đất trừ phần làm ${name}`, [[`Cả mảnh đất cộng phần làm ${name}`, "Phần ở giữa đã nằm sẵn trong mảnh đất rồi."], ["Chu vi mảnh đất trừ chu vi phần giữa", "Chu vi là đường viền, còn đề hỏi phần mặt đất."]], "Phần ở giữa bị lấy đi hay thêm vào?", "Bỏ phần đã dùng ra khỏi cả mảnh.", r.problem.length),
    after: { write: "Còn lại = cả mảnh − phần ở giữa", board: cue("n", ["outline", "a", "b", "inside"]) },
    help: help("Giống cắt một lỗ giữa tờ giấy: giấy còn lại là cả tờ bớt đi cái lỗ.", [mini("Tìm độ rộng cả mảnh."), mini("Tìm độ rộng phần ở giữa rồi bớt đi.")], [mini("Ví dụ tờ giấy 20 ô, cắt 4 ô thì còn 16 ô.")]),
  });
  b.step("Diện tích cả mảnh", "Trước hết tính cả mảnh đất.", {
    board: cue("p", ["a", "b", "inside"], ["inside"]),
    ask: num("Cả mảnh đất rộng bao nhiêu?", "lon", "Mảnh đất là hình chữ nhật.", "Con tính {a} × {w}.", [["(a + w) * 2", "Con đang đi quanh mảnh đất."]]),
    after: { write: "{a} × {w} = {lon.u}", board: T(1) },
    help: help("Mảnh đất trải theo chiều dài và chiều rộng, nên hai số ấy đi với nhau bằng phép nhân.", [mini("Dài {a.u}."), mini("Rộng {w.u}. Nhân lại.")], [mini("Ví dụ 3 nhân 2 rộng 6 ô.")]),
  });
  b.step("Diện tích phần giữa", `Giờ tính riêng phần làm ${name}.`, {
    board: cue("n", ["a", "b", "inside"], ["inside"]),
    ask: num(`Phần làm ${name} rộng bao nhiêu?`, "nho", sqr ? "Phần này là hình vuông." : "Phần này là hình chữ nhật.", `Con tính {x} × {${iy}}.`, [[sqr ? "x * 4" : "(x + y) * 2", "Con đang đi quanh phần đó."]]),
    after: { write: `{x} × {${iy}} = {nho.u}`, board: T(2) },
    help: help("Phần ở giữa cũng là một hình nhỏ, tính riêng nó như một mảnh đất bé.", [mini("Nhìn riêng hình nhỏ."), mini("Lấy hai cạnh của nó nhân nhau.")], [mini("Ví dụ hình vuông cạnh 2 rộng 4 ô.")]),
  });
  b.step("Tìm phần còn lại", "Bỏ phần ở giữa ra khỏi cả mảnh.", {
    board: T(2),
    ask: num("Diện tích còn lại là bao nhiêu?", "con", "Lấy phần lớn bớt phần nhỏ.", "Con tính {lon} − {nho}.", [["lon + nho", "Phần giữa đã dùng rồi, nên phải bớt."]]),
    after: { write: "{lon} − {nho} = {con.u}", board: T(3, 2) },
    help: help("Đất còn trống là đất chưa bị phần giữa chiếm.", [mini("Cả mảnh {lon.u}."), mini("Đã chiếm {nho.u}. Bớt đi.")], [mini("Ví dụ 30 ô, chiếm 5 ô thì còn 25 ô.")]),
  });
  const thing = what === "be" ? "bể" : name;
  return { lesson: b.lesson({ kind: "dien-tich-con-lai", title: "Diện tích còn lại", problem: r.problem, given: ["Đất dài {a.u}, rộng {w.u}", sqr ? `${name[0].toUpperCase()}${name.slice(1)} vuông cạnh {x.u}` : `${name[0].toUpperCase()}${name.slice(1)} dài {x.u}, rộng {y.u}`], wants: "Diện tích còn lại là bao nhiêu?", recap: "Diện tích còn lại bằng cả mảnh trừ phần đã dùng.",
    twin: `Một mảnh vườn hình chữ nhật dài ${fmt(add(A, q(4)))} ${U.s}, rộng ${fmt(add(W, q(3)))} ${U.s}. Ở giữa người ta ${what === "nha" ? "xây" : "làm"} một ${thing} ${sqr ? `hình vuông cạnh ${fmt(x)} ${U.s}` : `hình chữ nhật dài ${fmt(x)} ${U.s}, rộng ${fmt(y)} ${U.s}`}. Tính diện tích còn lại.` }) };
}
