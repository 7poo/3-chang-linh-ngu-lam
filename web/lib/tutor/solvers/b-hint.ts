// Lời giảng theo đúng con số của bước: gợi ý 1 = nghĩ gì, gợi ý 2 = việc làm được ngay (số trung gian, chưa lộ đáp số),
// ví dụ = số nhỏ hơn đi cùng một cách. Số trung gian đi qua mã để cổng kiểm và máy che số làm việc.
import type { Mini } from "../contract.ts";
import type { Bld, Op } from "./b-lesson.ts";

export type Help = { h1: string; h2: string; split: Mini[]; example: Mini[] };

const PLACE = ["đơn vị", "chục", "trăm", "nghìn", "chục nghìn", "trăm nghìn", "triệu", "chục triệu", "trăm triệu", "tỉ"];
/** Tách thành phần tròn (chữ số cao nhất) và phần còn lại. */
const split = (v: number) => { const p = 10 ** (String(v).length - 1); const lead = Math.floor(v / p) * p; return { p, lead, rest: v - lead, digit: lead / p }; };

/** Cặp số nhỏ đầu tiên không đụng số nào của bài. */
function pick(b: Bld, list: [number, number][], run: (x: number, y: number) => number): [number, number] {
  const used = new Set([...b.vals.values()].map((v) => v.n / v.d));
  return list.find(([x, y]) => [x, y, run(x, y)].every((v) => !used.has(v))) ?? list[list.length - 1];
}
const ex = (say1: string, say2: string, write: string): Mini[] => [{ say: say1 }, { say: say2, write }];

export function helpFor(b: Bld, op: Op, xr: string, yr: string): Help {
  const x = b.v(xr), y = b.v(yr), X = `{${xr}}`, Y = `{${yr}}`;
  const N = (v: number) => `{${b.lit(v)}}`;
  if (x.d !== 1 || y.d !== 1) return decimal(b, op, xr, yr);
  const a = x.n, c = y.n;

  if (op === "+") {
    const [big, small, B, S] = a >= c ? [a, c, X, Y] : [c, a, Y, X];
    if (small === 1) return { h1: `Thêm một thì chỉ nhích một nấc từ ${B}.`, h2: `Số liền sau của ${B} là số nào?`, split: [{ say: `Đọc số ${B}.` }, { say: "Đọc tiếp số đứng ngay sau nó." }], example: ex("Ví dụ sáu thêm một.", "Số liền sau của sáu là bảy.", "6 + 1 = 7") };
    const u = big % 10;
    if (small < 10 && u && u + small > 10) {
      const [p, q] = pick(b, [[9, 4], [8, 5], [7, 6], [9, 6], [8, 4], [7, 5], [9, 3], [6, 7]], (m, n) => m + n);
      return {
        h1: `${B} còn thiếu mấy nữa thì tròn chục?`,
        h2: `Lấy ${N(10 - u)} của ${S} đưa cho ${B} để thành ${N(big + 10 - u)}. Rồi cộng nốt phần còn lại.`,
        split: [{ say: `Làm tròn chục trước: ${B} thêm ${N(10 - u)} thành ${N(big + 10 - u)}.` }, { say: `Xem ${S} còn lại mấy sau khi cho đi, rồi cộng vào.` }],
        example: ex(`Ví dụ ${p} cộng ${q}: lấy ${10 - p} của ${q} cho ${p} được 10, còn ${q - 10 + p}.`, `Mười thêm phần còn lại được ${p + q}.`, `${p} + ${q} = ${p + q}`),
      };
    }
    const t = split(small);
    if (small >= 10 && t.rest) {
      const [p, q] = pick(b, [[23, 14], [31, 25], [42, 13], [53, 24], [62, 17], [34, 15], [21, 16]], (m, n) => m + n);
      return {
        h1: `Tách ${S} ra phần tròn và phần lẻ rồi cộng từng phần.`,
        h2: `Tách ${S} thành ${N(t.lead)} và ${N(t.rest)}. Cộng ${B} với ${N(t.lead)} trước, rồi thêm ${N(t.rest)}.`,
        split: [{ say: `Cộng phần tròn trước.`, write: `${B} + ${N(t.lead)}` }, { say: `Lấy kết quả đó cộng thêm ${N(t.rest)}.` }],
        example: ex(`Ví dụ ${p} cộng ${q}: cộng ${q - (q % 10)} trước, rồi cộng ${q % 10}.`, `Được ${p + q}.`, `${p} + ${q} = ${p + q}`),
      };
    }
    if (small >= 10) {
      const [p, q] = pick(b, [[120, 300], [230, 40], [150, 30], [410, 200], [320, 50], [240, 20]], (m, n) => m + n);
      return {
        h1: `${S} là số tròn. Chỉ cần cộng đúng hàng ${PLACE[String(small).length - 1]}.`,
        h2: `Cộng ${N(t.digit)} vào hàng ${PLACE[String(small).length - 1]} của ${B}. Các hàng bên phải giữ nguyên.`,
        split: [{ say: `Tìm chữ số hàng ${PLACE[String(small).length - 1]} của ${B}.` }, { say: `Cộng chữ số đó với ${N(t.digit)}, đủ mười thì nhớ sang trái.` }],
        example: ex(`Ví dụ ${p} cộng ${q}: chỉ cộng ở hàng cao của ${q}.`, `Được ${p + q}.`, `${p} + ${q} = ${p + q}`),
      };
    }
    const [p, q] = pick(b, [[3, 2], [4, 3], [5, 2], [6, 3], [4, 4], [2, 5], [11, 3]], (m, n) => m + n);
    return {
      h1: `Bắt đầu từ ${B} rồi đếm thêm, đừng đếm lại từ đầu.`,
      h2: `Giơ ${S} ngón tay, mỗi ngón đọc một số đứng sau ${B}.`,
      split: [{ say: `Nhớ số ${B} trong đầu.` }, { say: `Đếm tiếp đủ ${S} số nữa.` }],
      example: ex(`Ví dụ ${p} thêm ${q}: đếm tiếp ${q} số sau ${p}.`, `Dừng ở ${p + q}.`, `${p} + ${q} = ${p + q}`),
    };
  }

  if (op === "-") {
    if (c === 1) return { h1: `Bớt một thì chỉ lùi một nấc từ ${X}.`, h2: `Số liền trước của ${X} là số nào?`, split: [{ say: `Đọc số ${X}.` }, { say: "Đọc số đứng ngay trước nó." }], example: ex("Ví dụ chín bớt một.", "Số liền trước của chín là tám.", "9 − 1 = 8") };
    const u = a % 10;
    if (c < 10 && u < c && u > 0) {
      const [p, q] = pick(b, [[13, 5], [12, 4], [14, 6], [15, 7], [11, 3], [16, 9], [22, 5]], (m, n) => m - n);
      return {
        h1: `Bớt ${Y} thì đi qua số tròn chục. Con bớt làm hai lần.`,
        h2: `Bớt ${N(u)} trước cho ${X} về ${N(a - u)}. Rồi bớt nốt phần còn lại của ${Y}.`,
        split: [{ say: `Lần đầu bớt cho về ${N(a - u)}.`, write: `${X} − ${N(u)}` }, { say: `Xem còn phải bớt mấy nữa cho đủ ${Y}.` }],
        example: ex(`Ví dụ ${p} bớt ${q}: bớt ${p % 10} về ${p - (p % 10)}, rồi bớt ${q - (p % 10)} nữa.`, `Còn ${p - q}.`, `${p} − ${q} = ${p - q}`),
      };
    }
    const t = split(c);
    if (c >= 10 && t.rest) {
      const [p, q] = pick(b, [[48, 23], [57, 14], [69, 35], [86, 42], [75, 21], [39, 16]], (m, n) => m - n);
      return {
        h1: `Tách ${Y} ra phần tròn và phần lẻ rồi trừ từng phần.`,
        h2: `Lấy ${X} trừ ${N(t.lead)} trước. Được bao nhiêu thì trừ tiếp ${N(t.rest)}.`,
        split: [{ say: `Trừ phần tròn trước.`, write: `${X} − ${N(t.lead)}` }, { say: `Lấy kết quả đó trừ tiếp ${N(t.rest)}.` }],
        example: ex(`Ví dụ ${p} trừ ${q}: trừ ${q - (q % 10)} trước, rồi trừ ${q % 10}.`, `Còn ${p - q}.`, `${p} − ${q} = ${p - q}`),
      };
    }
    if (c >= 10) {
      const [p, q] = pick(b, [[350, 200], [480, 30], [560, 40], [270, 100], [90, 20], [130, 50]], (m, n) => m - n);
      return {
        h1: `${Y} là số tròn. Chỉ cần trừ ở hàng ${PLACE[String(c).length - 1]}.`,
        h2: `Trong ${X}, bớt ${N(t.digit)} ở hàng ${PLACE[String(c).length - 1]}. Thiếu thì mượn hàng bên trái.`,
        split: [{ say: `Giữ nguyên các hàng bên phải hàng ${PLACE[String(c).length - 1]}.` }, { say: `Trừ ${N(t.digit)} ở đúng hàng đó.` }],
        example: ex(`Ví dụ ${p} trừ ${q}: chỉ trừ ở hàng cao của ${q}.`, `Còn ${p - q}.`, `${p} − ${q} = ${p - q}`),
      };
    }
    const [p, q] = pick(b, [[7, 3], [9, 4], [8, 2], [6, 5], [9, 3], [8, 5], [17, 4]], (m, n) => m - n);
    return {
      h1: `Đếm lùi từ ${X}, hoặc nghĩ ${Y} thêm mấy thì được ${X}.`,
      h2: `Giơ ${Y} ngón tay, mỗi ngón lùi một số tính từ ${X}.`,
      split: [{ say: `Nhớ số ${X} trong đầu.` }, { say: `Đếm lùi đủ ${Y} số.` }],
      example: ex(`Ví dụ ${p} bớt ${q}: đếm lùi ${q} số từ ${p}.`, `Dừng ở ${p - q}.`, `${p} − ${q} = ${p - q}`),
    };
  }

  if (op === "*") {
    const [big, small, B, S] = a >= c ? [a, c, X, Y] : [c, a, Y, X];
    if (small <= 1) return { h1: `Có số nào được lấy một lần hoặc không lần nào không?`, h2: `Lấy ${B} đúng ${S} lần thôi, không cộng thêm gì.`, split: [{ say: `Đọc lại: lấy ${B} mấy lần.` }, { say: `Một lần thì số giữ nguyên.` }], example: ex("Ví dụ lấy năm một lần.", "Vẫn là năm.", "5 × 1 = 5") };
    if (big === 10 || big === 100 || big === 1000 || small === 10) {
      const [ten, O] = small === 10 ? [small, B] : [big, S];
      const [p] = pick(b, [[3, 10], [4, 10], [6, 10], [7, 10], [12, 10]], (m, n) => m * n);
      return { h1: `Nhân với số tròn chục, tròn trăm có cách rất nhanh.`, h2: `Viết ${O} rồi thêm vào sau đúng số chữ số không của ${N(ten)}.`, split: [{ say: `Đếm số chữ số không của ${N(ten)}.` }, { say: `Viết ${O} rồi thêm bấy nhiêu chữ số không.` }], example: ex(`Ví dụ ${p} nhân mười: viết ${p} rồi thêm một số không.`, `Được ${p * 10}.`, `${p} × 10 = ${p * 10}`) };
    }
    if (big <= 10) {
      // Trong bảng: dựa vào phép đã thuộc.
      const [p, q] = pick(b, [[3, 4], [4, 3], [2, 6], [3, 3], [4, 4], [5, 3], [2, 7]], (m, n) => m * n);
      const example = ex(`Ví dụ ${p} lấy ${q} lần: lấy ${q - 1} lần trước, rồi thêm một lần.`, `Được ${p * q}.`, `${p} × ${q} = ${p * q}`);
      return c > 5
        ? { h1: `Con thuộc phép nhân ${X} với năm chưa? Bắt đầu từ đó.`, h2: `${X} lấy năm lần là ${N(a * 5)}. Thêm ${N(c - 5)} lần ${X} nữa là đủ.`, split: [{ say: `Lấy năm lần trước: ${N(a * 5)}.` }, { say: `Cộng thêm ${N(c - 5)} lần ${X}.` }], example }
        : { h1: `${X} được lấy ${Y} lần. Con cộng dần từng lần.`, h2: `Cộng ${X} với ${X}, rồi cộng tiếp cho đủ ${Y} lần.`, split: [{ say: `Lấy hai lần trước.`, write: `${X} + ${X}` }, { say: `Cộng thêm cho đủ ${Y} lần.` }], example };
    }
    const t = split(big);
    const [p, q] = pick(b, [[12, 3], [13, 2], [21, 4], [14, 2], [23, 3], [31, 2], [22, 4]], (m, n) => m * n);
    const example = ex(`Ví dụ ${p} nhân ${q}: nhân ${p - (p % 10)} trước, rồi nhân ${p % 10}, cộng lại.`, `Được ${p * q}.`, `${p} × ${q} = ${p * q}`);
    if (!t.rest) return { h1: `${B} là số tròn. Nhân phần chữ số trước.`, h2: `Tính ${N(t.digit)} nhân ${S} trước, rồi viết thêm các chữ số không của ${B}.`, split: [{ say: `Tạm bỏ các chữ số không, còn ${N(t.digit)}.` }, { say: `Nhân với ${S} rồi trả lại các chữ số không.` }], example };
    return {
      h1: `Tách ${B} ra phần tròn và phần lẻ rồi nhân từng phần.`,
      h2: `Tách ${B} thành ${N(t.lead)} và ${N(t.rest)}. Nhân mỗi phần với ${S}, rồi cộng lại.`,
      split: [{ say: `Nhân phần tròn.`, write: `${N(t.lead)} × ${S}` }, { say: `Nhân phần lẻ rồi cộng hai tích.`, write: `${N(t.rest)} × ${S}` }],
      example,
    };
  }

  const qt = Math.floor(a / c);
  if (c === 10 || c === 100 || c === 1000) {
    const [p] = pick(b, [[30, 10], [40, 10], [70, 10], [120, 10]], (m, n) => m / n);
    return { h1: `Chia cho số tròn chục, tròn trăm có cách rất nhanh.`, h2: `Bỏ bớt ở cuối ${X} đúng số chữ số không của ${Y}.`, split: [{ say: `Đếm số chữ số không của ${Y}.` }, { say: `Bỏ bấy nhiêu chữ số không ở cuối ${X}.` }], example: ex(`Ví dụ ${p} chia mười: bỏ một số không ở cuối.`, `Được ${p / 10}.`, `${p} : 10 = ${p / 10}`) };
  }
  if (qt <= 10) {
    const [p, q] = pick(b, [[12, 3], [18, 3], [16, 4], [20, 5], [14, 2], [24, 6], [21, 7], [15, 3]], (m, n) => m / n);
    const example = ex(`Ví dụ ${p} chia ${q}: tìm số nhân với ${q} thì được ${p}.`, `Đó là ${p / q}.`, `${p} : ${q} = ${p / q}`);
    return {
      h1: `Nhớ bảng nhân ${Y}: số nào nhân với ${Y} thì vừa tới ${X}?`,
      h2: qt > 5 ? `${Y} lấy năm lần mới được ${N(c * 5)}. Đếm thêm từng ${Y} cho đến khi sát ${X}.` : `Đếm cách ${Y}: cộng thêm từng ${Y} cho đến khi sát ${X}, rồi đếm số lần cộng.`,
      split: [{ say: `Đọc bảng nhân ${Y} từ đầu.` }, { say: `Dừng ở số lớn nhất không vượt ${X}.` }],
      example,
    };
  }
  const p10 = 10 ** (String(qt).length - 1), lead = c * p10 * Math.floor(qt / p10), rest = a - lead;
  const [p, q] = pick(b, [[36, 3], [48, 4], [26, 2], [55, 5], [69, 3], [84, 4]], (m, n) => m / n);
  const example = ex(`Ví dụ ${p} chia ${q}: tách ${p} thành ${q * 10} và ${p - q * 10} rồi chia từng phần.`, `Được ${p / q}.`, `${p} : ${q} = ${p / q}`);
  return rest
    ? { h1: `Số lớn quá thì tách ra từng phần dễ chia hơn.`, h2: `Tách ${X} thành ${N(lead)} và ${N(rest)}. Chia từng phần cho ${Y}, rồi cộng hai thương.`, split: [{ say: `Chia phần thứ nhất.`, write: `${N(lead)} : ${Y}` }, { say: `Chia phần còn lại rồi cộng.`, write: `${N(rest)} : ${Y}` }], example }
    : { h1: `${X} chia hết theo từng chục, từng trăm. Thử nhân ${Y} với số tròn.`, h2: `${Y} nhân ${N(p10)} được ${N(c * p10)}. Xem ${X} gấp mấy lần số đó.`, split: [{ say: `Tính ${Y} nhân ${N(p10)}.` }, { say: `Đếm xem ${X} chứa mấy lần ${N(c * p10)}.` }], example };
}

/** Số thập phân: tạm bỏ dấu phẩy rồi đặt lại. */
function decimal(b: Bld, op: Op, xr: string, yr: string): Help {
  const x = b.v(xr), y = b.v(yr), X = `{${xr}}`, Y = `{${yr}}`;
  const places = (v: { n: number; d: number }) => { let k = 0; while ((v.n * 10 ** k) % v.d && k < 6) k++; return k; };
  const kx = places(x), ky = places(y), k = Math.max(kx, ky);
  const N = (v: number) => `{${b.lit(v)}}`;
  if (op === "+" || op === "-") return {
    h1: `Hai dấu phẩy phải thẳng cột, hàng nào tính với hàng đó.`,
    h2: `Tạm coi là ${N((x.n * 10 ** k) / x.d)} và ${N((y.n * 10 ** k) / y.d)}, tính xong đặt dấu phẩy lại đúng cột.`,
    split: [{ say: `Viết ${X} và ${Y} thẳng dấu phẩy, thiếu chữ số thì thêm số không.` }, { say: `Tính như số tự nhiên rồi hạ dấu phẩy xuống.` }],
    example: ex("Ví dụ một phẩy hai và không phẩy ba, thẳng dấu phẩy.", "Tính từng hàng rồi hạ dấu phẩy.", "1,2 + 0,3 = 1,5"),
  };
  if (op === "*") return {
    h1: `Tạm bỏ dấu phẩy để nhân như số tự nhiên.`,
    h2: `Nhân ${N((x.n * 10 ** kx) / x.d)} với ${N((y.n * 10 ** ky) / y.d)}, rồi tách ra ${N(kx + ky)} chữ số phần thập phân.`,
    split: [{ say: `Đếm chữ số sau dấu phẩy ở cả hai số.` }, { say: `Nhân xong thì đặt dấu phẩy đúng bấy nhiêu chữ số.` }],
    example: ex("Ví dụ không phẩy ba nhân hai: ba nhân hai được sáu.", "Trả lại một chữ số sau dấu phẩy.", "0,3 × 2 = 0,6"),
  };
  return {
    h1: `Chia phần nguyên trước, nhớ viết dấu phẩy vào thương.`,
    h2: `Chia phần nguyên của ${X} cho ${Y}, viết dấu phẩy rồi hạ chữ số phần mười xuống chia tiếp.`,
    split: [{ say: `Chia phần nguyên của ${X} trước.` }, { say: `Viết dấu phẩy, hạ chữ số tiếp theo rồi chia.` }],
    example: ex("Ví dụ bốn phẩy sáu chia hai: chia bốn trước, rồi viết dấu phẩy.", "Sau đó chia tiếp sáu.", "4,6 : 2 = 2,3"),
  };
}
