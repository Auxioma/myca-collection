"use client";

import Link from "@/components/i18n/link";
import { useDict } from "@/lib/i18n/client";

const SIZES = {
  md: { m: "text-[32px] leading-8", square: "h-5 w-[22px]", word: "text-2xl leading-6", tag: "text-[7px] leading-[9px]" },
  sm: { m: "text-[22px] leading-6", square: "h-3.5 w-[15px]", word: "text-[17px] leading-[18px]", tag: "text-[5px] leading-[7px]" },
} as const;

/**
 * Logotype MYCA (même construction que le thème Hyvä : M, carré rouge, MYCA® et signature).
 * tone « light » (défaut) sur fond sombre, « dark » sur fond clair ; size « sm » pour l'en-tête compact.
 */
export function Logo({
  className = "",
  tone = "light",
  size = "md",
}: {
  className?: string;
  tone?: "light" | "dark";
  size?: keyof typeof SIZES;
}) {
  const s = SIZES[size];
  const d = useDict();
  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 items-center gap-1.5 p-1 ${tone === "dark" ? "text-navy-900" : "text-white"} ${className}`}
      aria-label={d.common.logoLabel}
    >
      <span className={`${s.m} font-black`} aria-hidden="true">M</span>
      <span className={`${s.square} rounded-[2px] bg-brand-red`} aria-hidden="true" />
      <span className="flex flex-col whitespace-nowrap" aria-hidden="true">
        <span className={`font-logo ${s.word} font-bold`}>MYCA®</span>
        <span className={`${s.tag} font-semibold tracking-[0.28em]`}>{d.common.logoTagline}</span>
      </span>
    </Link>
  );
}
