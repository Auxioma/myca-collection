"use client";

import { useLang, useLocaleRouter } from "@/lib/i18n/client";
import { localePath } from "@/lib/i18n/locales";
import { useTransition } from "react";
import type { MarginView } from "@/lib/partner-sales";
import { btnSecondary, field, fieldLabel } from "./ui";

/** Période (GET, comme Hyvä) : changement immédiat avec JavaScript, bouton « Afficher » sans. */
export function PeriodSelect({ view, period, periods }: { view: MarginView; period: number; periods: { value: number; label: string }[] }) {
  const router = useLocaleRouter();
  const lang = useLang();
  const [pending, start] = useTransition();
  return (
    <form method="get" action={localePath(lang, "/partenaire/marges")} className="flex items-end gap-2" aria-busy={pending}>
      {view !== "ensemble" && <input type="hidden" name="vue" value={view} />}
      <div>
        <label htmlFor="myca-margins-period" className={fieldLabel}>Période</label>
        <select
          id="myca-margins-period"
          name="periode"
          className={`${field} w-52`}
          defaultValue={period}
          onChange={(e) => {
            const q = new URLSearchParams();
            if (view !== "ensemble") q.set("vue", view);
            if (e.target.value !== "30") q.set("periode", e.target.value);
            const s = q.toString();
            start(() => router.push(s ? `/partenaire/marges?${s}` : "/partenaire/marges", { scroll: false }));
          }}
        >
          {periods.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>
      <noscript>
        <button type="submit" className={btnSecondary}>Afficher</button>
      </noscript>
    </form>
  );
}
