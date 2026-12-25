"use client";
// Đố vui: bốn trò, mỗi trò một thẻ to.
import Link from "next/link";
import { KidHeader } from "@/components/child/KidHeader";
import { propSrc } from "@/lib/companion/arts";
import css from "./do-vui.module.css";

const TILES = [
  { id: "doan-vat", art: "dau-hoi", label: "Đoán vật", hint: "Ai đọc được ý ai?", tone: css.sun },
  { id: "cau-do", art: "bulb", label: "Câu đố", hint: "Năm câu hóc búa", tone: css.plum },
  { id: "noi-tu", art: "chat", label: "Nối từ", hint: "Lập đoàn tàu chữ", tone: css.sky },
  { id: "that-hay-bia", art: "cards", label: "Hai thật một bịa", hint: "Bắt câu nói xạo", tone: css.rose },
];

export default function Quiz() {
  return (
    <div className={css.page}>
      <KidHeader title="Đố vui" back="/choi" say={`Con chơi trò nào? ${TILES.map((t) => t.label).join(". ")}.`} />
      <ul className={css.grid}>
        {TILES.map((t) => (
          <li key={t.id}>
            <Link href={`/choi/do-vui/${t.id}`} className={`${css.tile} ${t.tone}`}>
              <img src={propSrc(t.art)} alt="" aria-hidden="true" />
              <span className={css.name}>{t.label}</span>
              <span className={css.hint}>{t.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
