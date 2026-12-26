/** Chữ của bé nằm trong khối dữ liệu; `<` được mã hóa nên không đóng khối sớm được. */
export const dataBlock = (data: Record<string, string>): string => `<du_lieu>\n${JSON.stringify(data).replace(/</g, "\\u003c")}\n</du_lieu>`;
