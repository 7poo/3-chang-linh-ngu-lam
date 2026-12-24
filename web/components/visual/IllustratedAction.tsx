import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";
import s from "./visualB.module.css";
import { illustrationSrc, shortText, type IllustrationName } from "./logic-b.ts";

/** Nút/thẻ hành động lớn: một hình + nhãn 1–2 từ (tối đa 3). */
export function IllustratedAction({ illustration, label, variant = "plain", onClick, disabled, type = "button", href, ...rest }: {
  illustration: IllustrationName; label: string; variant?: "plain" | "primary" | "soft"; href?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  if (href) {
    // Điều hướng: dùng liên kết thật (không lồng nút trong liên kết).
    return (
      <Link href={href} aria-label={rest["aria-label"]} data-testid={(rest as Record<string, unknown>)["data-testid"] as string | undefined}
        className={`${s.action} ${variant === "primary" ? s.actionPrimary : variant === "soft" ? s.actionSoft : ""} ${rest.className ?? ""}`}>
        <img src={illustrationSrc(illustration)} alt="" aria-hidden="true" />
        <span>{shortText(label, 3)}</span>
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} {...rest}
      className={`${s.action} ${variant === "primary" ? s.actionPrimary : variant === "soft" ? s.actionSoft : ""} ${rest.className ?? ""}`}>
      <img src={illustrationSrc(illustration)} alt="" aria-hidden="true" />
      <span>{shortText(label, 3)}</span>
    </button>
  );
}
