// So chữ của bé: có dấu thì so có dấu; bé gõ không dấu thì so bản bỏ dấu.
export const fold = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
export const words = (s: string): string => s.normalize("NFC").toLocaleLowerCase("vi").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export const isPlain = (s: string): boolean => fold(words(s)) === words(s);
/** Câu có chứa nguyên cụm này không. */
export const has = (text: string, phrase: string, plain = isPlain(text)): boolean =>
  ` ${words(text)} `.includes(` ${plain ? fold(phrase) : phrase} `);
