// Đồng hồ có thể thay trong test (hết hạn phiên).
let fn: () => number = () => Date.now();
export const now = (): number => fn();
export function setClock(f?: () => number): void {
  fn = f ?? (() => Date.now());
}
