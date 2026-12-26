// Người chơi máy cho màn diễn ở trang chào: chỉ đọc State và đưa thao tác như một ngón tay. Không đổi luật chơi.
import { accuseRect, cardRect, crossRect, IDLE, type Input, type Rect, type State } from "@/lib/xuong/engine";

const mid = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export function makeBot() {
  let wait = 1.4;
  return (s: State, dt: number): Input => {
    if (s.spec.kind === "hung") {
      const falling = s.items.filter((i) => !i.gone && i.y < s.hero.y);
      const want = falling.filter((i) => i.ok).sort((a, b) => b.y - a.y)[0];
      let x = want?.x ?? s.w / 2;
      const bad = falling.find((i) => !i.ok && i.y > s.hero.y - 190 && Math.abs(i.x - x) < 70);
      if (bad) x = bad.x > s.w / 2 ? bad.x - 130 : bad.x + 130;
      return { ...IDLE, pointer: { x, y: s.hero.y } };
    }
    if (s.spec.kind === "tham_tu" && s.case) {
      wait -= dt;
      if (wait > 0) return IDLE;
      wait = 0.8;
      // Diễn cách nghĩ: gạch từng bạn không khớp, còn một thì bắt.
      const i = s.case.suspects.findIndex((_, n) => n !== s.case!.culprit && !s.crossed[n]);
      const want = i < 0 ? s.case.culprit : i;
      if (s.picked !== want) return { ...IDLE, press: mid(cardRect(s, want)) };
      return { ...IDLE, press: mid((i < 0 ? accuseRect : crossRect)(s)) };
    }
    return IDLE;
  };
}
