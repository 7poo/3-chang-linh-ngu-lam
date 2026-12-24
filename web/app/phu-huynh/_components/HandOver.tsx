"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { useStore } from "@/lib/store";
import { PURPOSES } from "./consent";
import a from "../phA.module.css";

export const DURATIONS = [{ min: 15, label: "15 phút", short: "15p" }, { min: 30, label: "30 phút", short: "30p" }, { min: 60, label: "1 giờ", short: "1h" }, { min: 120, label: "2 giờ", short: "2h" }];
const ICON: Record<string, IconName> = { guidance: "bulb", photo: "camera", learningProfile: "sprout" };
const SHORT: Record<string, string> = { guidance: "Hướng dẫn", photo: "Đọc ảnh", learningProfile: "Lưu tiến bộ" };

/** Cấp phiên giới hạn cho con rồi chuyển sang màn của con. Khi quay lại, ba mẹ phải nhập lại mã. */
export function HandOver({ childId }: { childId: string }) {
  const router = useRouter();
  const { children, handOver, busy } = useStore();
  const kid = children.find((c) => c.id === childId);
  const [ttl, setTtl] = useState(30);
  const [error, setError] = useState("");
  if (!kid) return null;
  const on = (k: string) => !!kid.consents[k === "learningProfile" ? "learning_profile" : k as "guidance" | "photo"]?.granted;
  const items: { icon: IconName; label: string; on: boolean }[] = [
    { icon: "tasks", label: "Việc được giao", on: true },
    { icon: "bag", label: "Luyện tập", on: true },
    ...PURPOSES.map((p) => ({ icon: ICON[p.key], label: SHORT[p.key], on: on(p.key) })),
  ];

  return (
    <div className="stack">
      <ul className={a.perms} aria-label={`${kid.nickname} dùng được`}>
        {items.map((i) => (
          <li key={i.label} className={i.on ? "" : a.off}>
            <Icon name={i.on ? i.icon : "close"} size={20} />
            <span>{i.label}</span>
            {!i.on && <span className="sr-only"> (đang tắt)</span>}
          </li>
        ))}
      </ul>
      <div role="group" aria-label="Thời gian con được dùng" className={a.minutes}>
        {DURATIONS.map((d) => (
          <button key={d.min} type="button" className={a.minBtn} aria-label={d.label} aria-pressed={ttl === d.min} onClick={() => setTtl(d.min)}>{d.short}</button>
        ))}
      </div>
      <p className={a.kv}><Icon name="lock" size={22} />Ba mẹ quay lại bằng PIN</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" className={`btn primary ${a.cta}`} disabled={busy} aria-label={`Giao máy cho ${kid.nickname}`} onClick={async () => {
        setError("");
        const failed = await handOver(childId, ttl);
        if (failed) setError(failed); else router.push("/");
      }}>
        <Icon name="play" />{busy ? "Đang giao…" : "Giao máy"}
      </button>
    </div>
  );
}
