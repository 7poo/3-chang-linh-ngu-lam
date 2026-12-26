// Sáu dáng dự phòng của Mật mã (khi hình của trò chưa vẽ xong hay vẽ hỏng): khác nhau cả khi bỏ màu.
// Điểm trong khung [-1, 1], trục y hướng xuống. Tròn, vuông, tam giác, sao, chữ thập, trăng khuyết.
export type Point = [number, number];

const ring = (n: number, radius: (i: number) => number, turn = -Math.PI / 2): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + turn, r = radius(i);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

const circle = ring(28, () => 0.95);
const square: Point[] = [[-0.82, -0.82], [0.82, -0.82], [0.82, 0.82], [-0.82, 0.82]];
const triangle: Point[] = [[0, -1.05], [1.08, 0.85], [-1.08, 0.85]];
const star = ring(10, (i) => (i % 2 ? 0.48 : 1.12));
const cross: Point[] = [[-0.34, -1], [0.34, -1], [0.34, -0.34], [1, -0.34], [1, 0.34], [0.34, 0.34], [0.34, 1], [-0.34, 1], [-0.34, 0.34], [-1, 0.34], [-1, -0.34], [-0.34, -0.34]];
// Trăng khuyết: nửa vòng ngoài bên trái, vòng trong lõm vào.
const moon: Point[] = [
  ...Array.from({ length: 17 }, (_, i): Point => { const a = -Math.PI / 2 - (i / 16) * Math.PI; return [Math.cos(a) + 0.35, Math.sin(a)]; }),
  ...Array.from({ length: 15 }, (_, i): Point => { const a = Math.PI / 2 + ((i + 1) / 16) * Math.PI; return [Math.cos(a) * 0.45 + 0.35, Math.sin(a)]; }),
];

export const SHAPES: readonly Point[][] = [circle, square, triangle, star, cross, moon];
