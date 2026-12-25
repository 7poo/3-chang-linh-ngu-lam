// Lạc và đồ mặc. Lớp đồ vẽ theo đúng tọa độ của public/lac/welcome.webp (640×700): mắt (250,196) và (335,212), cổ quanh y 310, đỉnh đầu y 70.
import type { Wear } from "@/lib/companion/room";
import { INK } from "./Backdrop";

export function WearArt({ wear }: { wear: Wear }) {
  return (
    <g stroke={INK} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" data-wear={wear}>
      {wear === "khan" && <>
        <path d="M262 330l-30 96 30-6 14 22 26-104z" fill="#2fa39a" />
        <path d="M240 394l48 12M248 368l48 12" stroke="#ffd257" strokeWidth="12" />
        <path d="M230 284c24 26 74 34 108 6 12 8 14 26 4 36-38 34-96 28-124-8-4-14 0-26 12-34z" fill="#37b5ab" />
        <path d="M246 312c24 18 54 20 80 6" fill="none" stroke="#ffd257" strokeWidth="11" />
      </>}
      {wear === "mu" && <g transform="rotate(12 326 108)">
        <path d="M200 132C250 90 300 26 326 2c28 24 80 88 128 130-60 -28 -196 -28 -254 0z" fill="#f6d58e" />
        <path d="M200 132c58-28 194-28 254 0-34 16-222 16-254 0z" fill="#e8b860" />
        <path d="M326 8L262 112M326 8l-6 100M326 8l62 104" fill="none" stroke="#c98f3a" strokeWidth="6" />
        <path d="M248 84c44-16 112-16 158 0" fill="none" stroke="#e8564a" strokeWidth="14" />
      </g>}
      {wear === "kinh" && <g fill="rgba(190,232,255,.28)" strokeWidth="11">
        <circle cx="248" cy="197" r="36" /><circle cx="338" cy="213" r="40" />
        <path d="M283 199q8-8 17-1M212 192l-20-8M377 215l30-8" fill="none" />
        <path d="M228 184q6-12 18-14M317 196q8-14 22-16" fill="none" stroke="#fff" strokeWidth="7" />
      </g>}
      {wear === "no" && <g transform="rotate(10 280 322)">
        <path d="M280 322c-20-22-52-40-70-30-10 16-8 46 2 58 20 8 50-8 68-28z" fill="#3a78c2" />
        <path d="M280 322c20-22 52-40 70-30 10 16 8 46-2 58-20 8-50-8-68-28z" fill="#3a78c2" />
        <g fill="#fff" stroke="none"><circle cx="234" cy="312" r="7" /><circle cx="244" cy="336" r="6" /><circle cx="326" cy="312" r="7" /><circle cx="318" cy="336" r="6" /></g>
        <rect x="262" y="304" width="36" height="38" rx="14" fill="#ffd257" />
      </g>}
    </g>
  );
}

export function Lac({ wear, className }: { wear: Wear | null; className?: string }) {
  return (
    <span className={className}>
      <img src="/lac/welcome.webp" alt="" width={640} height={700} draggable={false} />
      {wear && <svg viewBox="0 0 640 700" aria-hidden="true"><WearArt wear={wear} /></svg>}
    </span>
  );
}
