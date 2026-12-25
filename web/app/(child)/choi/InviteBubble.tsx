"use client";
// Bong bóng "Lạc rủ" (docs/33 mục 4), dùng ở Nhà và ở sảnh Chơi: một câu, một nút. Lời hẹn thì ba câu đáp ngay tại đây.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import type { Companion } from "@/lib/companion/contract";
import type { Invite } from "@/lib/companion/director";
import { FOLLOW_UP_REPLIES } from "@/lib/companion/memory";
import c from "./invite.module.css";

const RESTED = "Ừ, con đứng dậy vươn vai, nhìn ra xa nhé.";

type Props = {
  invite: Invite | null;
  promise: Companion["promise"];
  /** Thay câu rủ và nút bằng thứ khác (vd thư mới ở Nhà). Lời hẹn vẫn đứng trước. */
  instead?: { line: string; action: ReactNode };
};

export function InviteBubble({ invite, promise, instead }: Props) {
  const [after, setAfter] = useState(""); // câu Lạc đáp sau khi bé bấm
  const other = invite?.kind !== "follow-up" ? instead : undefined;
  const line = after || (other?.line ?? invite?.line);
  return (
    <div className={c.bubble} data-testid="invite" data-kind={invite?.kind} aria-busy={!line}>
      <p className={c.line} role="status">{line ?? "…"}</p>
      {after ? null : other ? other.action : !invite ? null : invite.kind === "follow-up" ? (
        <div className={c.replies}>
          {FOLLOW_UP_REPLIES.map((r) => (
            <button key={r.id} type="button" className={c.reply} onClick={() => { setAfter(r.say); promise(null); }}>{r.label}</button>
          ))}
        </div>
      ) : invite.kind === "rest" ? (
        <button type="button" className={c.go} onClick={() => setAfter(RESTED)}>{invite.action}</button>
      ) : (
        <Link className={c.go} href={invite.href}>{invite.action}<Icon name="chevron" size={20} /></Link>
      )}
    </div>
  );
}
