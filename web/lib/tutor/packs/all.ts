// Bài soạn sẵn cho các môn ngoài tính toán (docs/36 mục 6). CHƯA CÓ GIÁO VIÊN DUYỆT. Nguồn đối chiếu từng bài ở `sources`.
import type { Ask, Board, BoardCue, Lesson, Step } from "../contract.ts";
import { science } from "./khoa-hoc.ts";
import { vietnamese } from "./tieng-viet.ts";
import { history } from "./su-dia.ts";
import { english } from "./tieng-anh.ts";

export type Pack = {
  id: string;
  /** 4–8 cách bé hay hỏi. Câu đầu dùng làm chữ cho nút chọn khi phải hỏi lại. */
  ask: string[];
  /** Mỗi nhóm trong cần trúng một cụm, so không dấu, nguyên tiếng. Nhóm đầu là tên đề tài, dùng để so độ khớp. */
  words: string[][];
  not?: string[];
  lesson: Omit<Lesson, "problem">;
};

export const packs: Pack[] = [...science, ...vietnamese, ...history, ...english];

/** Mã bài -> nguồn để giáo viên đối chiếu. Bài viết lại bằng lời riêng, không chép sách. */
export const sources: Record<string, string[]> = {
  "vi-sao-mua": ["https://gpm.nasa.gov/resources/faq/how-does-water-cycle-work", "https://www.usgs.gov/water-science-school/science/vong-doi-cua-nuoc-water-cycle-vietnamese"],
  "ngay-dem": ["https://spaceplace.nasa.gov/seasons/en/"],
  "bon-mua": ["https://spaceplace.nasa.gov/seasons/en/"],
  "quang-hop": ["https://vi.wikipedia.org/wiki/Quang_h%E1%BB%A3p"],
  "ba-the-cua-nuoc": ["https://loigiaihay.com/vat-chat-va-nang-luong-e5868.html", "https://www.usgs.gov/water-science-school/science/vong-doi-cua-nuoc-water-cycle-vietnamese"],
  "vong-doi-buom": ["https://vi.wikipedia.org/wiki/S%C3%A2u_b%C6%B0%E1%BB%9Bm"],
  "chuoi-thuc-an": ["https://vi.wikipedia.org/wiki/B%E1%BA%ADc_dinh_d%C6%B0%E1%BB%A1ng"],
  "tieu-hoa": ["https://kidshealth.org/en/kids/dsmovie.html", "https://www.kidshealth.org/en/parents/digestive.html"],
  "tim-va-mau": ["https://kidshealth.org/WillisKnighton/en/kids/heart.html"],
  "troi-xanh": ["https://spaceplace.nasa.gov/blue-sky/en/"],
  "cau-vong": ["https://scijinks.gov/rainbow", "https://www.usgs.gov/water-science-school/science/rainbows-water-and-light"],
  "nam-cham": ["https://vi.wikipedia.org/wiki/Nam_ch%C3%A2m", "https://vi.wikipedia.org/wiki/T%C6%B0%C6%A1ng_t%C3%A1c_t%E1%BB%AB"],
  "mach-dien": ["https://www.sciencebuddies.org/stem-activities/which-materials-conduct-electricity"],
  "am-thanh": ["https://www.nidcd.nih.gov/health/how-do-we-hear"],
  "chu-ngu-vi-ngu": ["https://vietjack.com/tai-lieu-tieu-hoc/kien-thuc-trong-tam-luyen-tu-va-cau-tieng-viet-lop-4.jsp"],
  "danh-tu": ["https://vietjack.com/tai-lieu-tieu-hoc/kien-thuc-trong-tam-luyen-tu-va-cau-tieng-viet-lop-4.jsp"],
  "dong-tu": ["https://vietjack.com/tai-lieu-tieu-hoc/kien-thuc-trong-tam-luyen-tu-va-cau-tieng-viet-lop-4.jsp"],
  "tinh-tu": ["https://vietjack.com/tai-lieu-tieu-hoc/kien-thuc-trong-tam-luyen-tu-va-cau-tieng-viet-lop-4.jsp"],
  "tu-dong-nghia": ["https://vi.wikipedia.org/wiki/T%E1%BB%AB_%C4%91%E1%BB%93ng_ngh%C4%A9a"],
  "tu-trai-nghia": ["https://vi.wikipedia.org/wiki/T%E1%BB%AB_v%E1%BB%B1ng_ti%E1%BA%BFng_Vi%E1%BB%87t"],
  "so-sanh": ["https://luatminhkhue.vn/bien-phap-tu-tu-la-gi.aspx", "https://vi.wikipedia.org/wiki/Danh_s%C3%A1ch_bi%E1%BB%87n_ph%C3%A1p_tu_t%E1%BB%AB"],
  "nhan-hoa": ["https://luatminhkhue.vn/bien-phap-tu-tu-la-gi.aspx", "https://vi.wikipedia.org/wiki/Danh_s%C3%A1ch_bi%E1%BB%87n_ph%C3%A1p_tu_t%E1%BB%AB"],
  "dau-phay": ["https://vi.wikipedia.org/wiki/D%E1%BA%A5u_ph%E1%BA%A9y"],
  "hoi-nga": ["https://luatminhkhue.vn/cach-phan-biet-dau-hoi-dau-nga-trong-tieng-viet.aspx"],
  "kieu-cau": ["https://loigiaihay.com/on-tap-toan-bo-ly-thuyet-ve-cau-tao-cau-mon-tieng-viet-lop-4-a109427.html"],
  "dan-y-van-ta": ["https://vietjack.com/tieng-viet-4-kn/cach-viet-bai-van-mieu-ta-con-vat.jsp"],
  "viet-thu": ["https://www.vietjack.com/tieng-viet-4-kn/cach-viet-thu.jsp", "https://loigiaihay.com/tim-hieu-cach-viet-thu-lop-4-a186237.html"],
  "hai-ba-trung": ["https://nhandan.vn/hai-ba-trung-post484759.html"],
  "bach-dang-938": ["https://loigiaihay.com/cuoc-dau-tranh-gianh-doc-lap-tu-the-ki-i-den-the-ki-x-a12014.html"],
  "doi-do-1010": ["https://thanglong.chinhphu.vn/english/the-royal-edict-on-the-transfer-of-the-capital-of-thang-long-in-the-year-1010-110109.htm"],
  "khi-hau-bac-nam": ["https://vietjack.com/dia-li-8-cd/ly-thuyet-bai-5-khi-hau-viet-nam.jsp"],
  "phuong-huong-ban-do": ["https://education.nationalgeographic.org/resource/cardinal-directions-and-maps/", "https://en.wikipedia.org/wiki/Map_orientation"],
  "a-an": ["https://learnenglish.britishcouncil.org/comment/165153"],
  "so-nhieu": ["https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/count-nouns"],
  "he-she-it": ["https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/possessives-pronouns"],
  "gio-tieng-anh": ["https://learnenglishkids.britishcouncil.org/how-tell-time", "https://dictionary.cambridge.org/grammar/british-grammar/time"],
  "there-is-are": ["https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/using-there-there-are"],
};

export type { Ask, Board, BoardCue, Step };

/** Chữ thường, bỏ dấu, chỉ còn các tiếng cách nhau một khoảng trắng (có đệm hai đầu để so nguyên tiếng). */
function plain(text: string): string {
  const t = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
  return ` ${t.replace(/[^a-z0-9]+/g, " ").trim()} `;
}
const has = (text: string, phrase: string) => text.includes(plain(phrase));

// Đề Toán có chữ trùng đề tài ("trồng cây", "dấu phẩy") thuộc về bộ giải, không phải bài soạn sẵn.
const COUNT = /\d| (mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi|tram|nghin) /;
const CUE = / (bao nhieu|tinh tong|con lai|tat ca|chu vi|dien tich|trung binh|gap may lan|hoi may) /;
function isMaths(raw: string, text: string): boolean {
  if (/\d\s*[-+−×÷*:=/x]\s*\d/.test(raw)) return true;
  return CUE.test(text) && COUNT.test(text);
}

export function match(problem: string): { lesson: Lesson } | { ask: { say: string; choices: { label: string; text: string }[] } } | null {
  const text = plain(problem);
  // Đoạn dài thường là đề bài hay chuyện kể: một cụm trúng trong đó chưa nói lên bé đang hỏi gì.
  if (text.trim().split(" ").length > 40 || isMaths(problem, text)) return null;
  let best = 0;
  let top: Pack[] = [];
  for (const p of packs) {
    if (p.not?.some((n) => has(text, n))) continue;
    if (!p.words.every((group) => group.some((w) => has(text, w)))) continue;
    const score = Math.max(...p.words[0].filter((w) => has(text, w)).map((w) => plain(w).trim().split(" ").length));
    if (score > best) [best, top] = [score, [p]];
    else if (score === best) top.push(p);
  }
  if (!top.length) return null;
  if (top.length === 1) return { lesson: { ...structuredClone(top[0].lesson), problem } };
  return { ask: { say: "Con muốn mình giảng phần nào trước?", choices: top.slice(0, 3).map((p) => ({ label: p.lesson.title, text: p.ask[0] })) } };
}
