"use client";
// docs/33 mục 4: sảnh "Chơi với Lạc". Trên là lời rủ của đạo diễn, dưới là sáu kiểu việc, cuối là kệ truyện và trí nhớ.
import Link from "next/link";
import { KidHeader } from "@/components/child/KidHeader";
import { propSrc } from "@/lib/companion/arts";
import { InviteBubble } from "./InviteBubble";
import { useInvite } from "./useInvite";
import css from "./choi.module.css";

const TILES = [
  { id: "phieu-luu", art: "ban-do", label: "Phiêu lưu", tone: css.sea },
  { id: "do-vui", art: "dau-hoi", label: "Đố vui", tone: css.sun },
  { id: "vi-sao", art: "cau-vong", label: "Vì sao?", tone: css.sky },
  { id: "day-lac", art: "co-giao", label: "Dạy Lạc", tone: css.leaf },
  { id: "noi-voi-lac", art: "trai-tim-am", label: "Nói với Lạc", tone: css.rose },
  { id: "tap-noi", art: "loa", label: "Tập nói", tone: css.plum },
];

export default function Play() {
  const { companion, invite } = useInvite();
  return (
    <div className={css.page}>
      <KidHeader title="Chơi với Lạc" say={`Chơi với Lạc. ${invite?.line ?? ""} ${TILES.map((t) => t.label).join(". ")}.`} />

      <section className={css.feature} aria-label="Lạc rủ">
        <img className={css.cover} src={propSrc(invite?.art ?? "star")} alt="" aria-hidden="true" />
        <InviteBubble invite={invite} promise={companion.promise} />
      </section>

      <nav aria-label="Các trò">
        <ul className={css.grid}>
          {TILES.map((t) => (
            <li key={t.id}>
              <Link href={`/choi/${t.id}`} className={`${css.tile} ${t.tone}`}>
                <img src={propSrc(t.art)} alt="" aria-hidden="true" />
                <span>{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={css.more}>
        <Link href="/choi/ke" className={css.small}><img src={propSrc("book")} alt="" aria-hidden="true" />Kệ truyện</Link>
        <Link href="/choi/lac-nho" className={css.small}><img src="/lac/avatar.webp" alt="" aria-hidden="true" />Lạc nhớ gì?</Link>
      </div>
    </div>
  );
}
