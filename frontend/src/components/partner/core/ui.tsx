import Link from "@/components/i18n/link";
import { Fragment } from "react";
import type { Badge as BadgeData, Filter, Kpi, Line, Step } from "@/lib/partner-core";
import { PIcon } from "./icons";

/**
 * Briques des pages partenaire (équivalents Next des classes Hyvä myca-card, myca-btn, myca-badge, partials/kpis…).
 * Composants serveur : aucune logique métier, les données arrivent prêtes de Magento.
 */

const btnBase = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm leading-5 font-semibold transition-colors md:min-h-9";
export const btn = `${btnBase} whitespace-nowrap`;
/** Bouton pleine largeur des « Actions rapides » (libellé sur plusieurs lignes si besoin). */
export const actionBtn = `${btnBase} w-full justify-between border border-line-strong bg-surface text-left text-fg hover:bg-surface-subtle`;
const actionBtnPrimary = `${btnBase} w-full justify-between bg-accent text-left text-on-accent hover:brightness-90`;
export const btnPrimary = `${btn} bg-accent text-on-accent hover:brightness-90`;
export const btnSecondary = `${btn} border border-line-strong bg-surface text-fg hover:bg-surface-subtle`;
export const btnDark = `${btn} bg-navy-900 text-white hover:bg-navy-800`;
export const field =
  "block min-h-11 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base text-fg placeholder:text-fg-muted md:min-h-9 md:text-sm focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/30 disabled:bg-surface-subtle disabled:text-fg-muted";
export const fieldLabel = "mb-1 block text-xs leading-4 font-semibold text-fg";
export const card = "rounded-lg border border-line bg-white p-4 shadow-card";
export const iconButton = "inline-flex size-11 items-center justify-center rounded-md text-fg-secondary hover:bg-surface-subtle hover:text-fg md:size-8";

const TONES: Record<string, string> = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  info: "bg-info-bg text-info",
  danger: "bg-danger-bg text-danger",
  neutral: "bg-neutral-bg text-neutral",
  premium: "bg-premium-bg text-premium",
};

export function Badge({ badge, className = "" }: { badge: BadgeData; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-[3px] text-xs leading-4 font-semibold whitespace-nowrap ${TONES[badge.tone] ?? TONES.neutral} ${className}`}>
      {badge.label}
    </span>
  );
}

export function Variation({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`rounded-pill px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${value >= 0 ? "bg-success-bg text-success" : "bg-danger-bg text-danger"} ${className}`}>
      {`${value >= 0 ? "+" : ""}${Math.trunc(value)} %`}
      <span className="sr-only"> par rapport à la période précédente</span>
    </span>
  );
}

const COLUMNS: Record<number, string> = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

/** Rangée de cartes KPI (partials/kpis.phtml). */
export function KpiRow({ kpis }: { kpis: Kpi[] }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 ${COLUMNS[kpis.length] ?? "lg:grid-cols-4"}`} aria-label="Indicateurs">
      {kpis.map((k) => {
        const body = (
          <>
            <PIcon name={k.icon} size={28} className="hidden shrink-0 text-icon-kpi sm:block" />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <span className="text-xs leading-4 font-semibold text-fg-secondary">{k.label}</span>
              <span className="max-w-full truncate text-lg leading-6 font-bold text-fg sm:text-[22px] sm:leading-7">{k.value}</span>
              {k.detail && <span className="text-xs leading-4 text-fg-muted">{k.detail}</span>}
              {k.variation != null && <Variation value={k.variation} />}
            </span>
            {k.url && <PIcon name="chevron-right" size={16} className="shrink-0 text-fg-secondary" />}
          </>
        );
        const cls = "flex h-full items-center gap-3 rounded-lg border border-line bg-white p-3.5 shadow-card";
        return (
          <li key={k.label}>
            {k.url ? <Link href={k.url} className={`${cls} hover:border-line-strong`}>{body}</Link> : <div className={cls}>{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

/** Carte avec titre (myca-card + myca-card-title). */
export function Panel({ id, title, icon, aside, children, className = "", titleClassName = "" }: {
  id: string;
  title: React.ReactNode;
  icon: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  titleClassName?: string;
}) {
  return (
    <section className={`${card} ${className}`} aria-labelledby={id}>
      <h2 id={id} className={`mb-3 flex flex-wrap items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg ${titleClassName}`}>
        <PIcon name={icon} size={18} className="shrink-0 text-accent-text" />
        {title}
        {aside}
      </h2>
      {children}
    </section>
  );
}

/** Boutons de filtre (statut / segment), avec compteur ; aria-current sur le filtre actif. */
export function FilterNav({ label, filters, current, link }: { label: string; filters: Filter[]; current: string; link: (code: string) => string }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <li key={f.code}>
            <Link href={link(f.code)} aria-current={f.code === current ? "page" : undefined} className={f.code === current ? btnPrimary : btnSecondary}>
              <PIcon name={f.icon} size={16} className="shrink-0" />
              {f.label} ({f.count})
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Recherche GET (comme le formulaire Hyvä) : champ, éventuels champs en plus, Rechercher / Réinitialiser. */
export function SearchForm({ action, id, label, placeholder, search, hidden = {}, extra, columns = "md:grid-cols-[minmax(0,1fr)_auto_auto]" }: {
  action: string;
  id: string;
  label: string;
  placeholder: string;
  search: string;
  hidden?: Record<string, string | undefined>;
  extra?: React.ReactNode;
  columns?: string;
}) {
  return (
    <form method="get" action={action} role="search" className={`grid gap-3 md:items-end ${columns}`}>
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <div>
        <label htmlFor={id} className="sr-only">{label}</label>
        <input id={id} type="search" name="q" defaultValue={search} placeholder={placeholder} className={field} />
      </div>
      {extra}
      <button type="submit" className={btnDark}>
        <PIcon name="search" size={16} />Rechercher
      </button>
      <Link href={action} className={btnSecondary}>
        <PIcon name="refresh" size={16} />Réinitialiser
      </Link>
    </form>
  );
}

/** Tableau responsive : en-tête masqué en mobile, chaque ligne devient une carte (grille 2 colonnes). */
export function DataTable({ caption, head, children }: { caption: string; head: { label: string; align?: "right"; srOnly?: boolean; className?: string }[]; children: React.ReactNode }) {
  return (
    <div className="relative md:overflow-x-auto">
      <table className="w-full text-[13px] leading-[18px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden md:table-header-group">
          <tr className="bg-surface-subtle text-left text-xs leading-4 font-semibold text-fg-secondary">
            {head.map((h, i) => (
              <th key={i} scope="col" className={`px-2.5 py-2 ${h.align === "right" ? "text-right" : ""} ${h.className ?? ""}`}>
                {h.srOnly ? <span className="sr-only">{h.label}</span> : h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export const rowClass = (selected = false) =>
  `grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-b border-line py-3 md:table-row md:py-0 ${selected ? "md:bg-red-50" : ""}`;

/** Totaux / détails « libellé : valeur » (dl). */
export function Lines({ lines, className = "" }: { lines: Line[]; className?: string }) {
  return (
    <dl className={`flex flex-col gap-1.5 text-[13px] leading-[18px] ${className}`}>
      {lines.map((l) => (
        <div
          key={l.label}
          className={`flex justify-between gap-3 ${l.emphasis ? "mt-1 rounded-md bg-gold-100 px-3 py-2" : ""} ${l.separated ? "mt-2 border-t border-line pt-2" : ""}`}
        >
          <dt className={l.emphasis ? "font-semibold text-fg" : "text-fg-secondary"}>{l.label}</dt>
          <dd className={`text-right ${l.emphasis ? "font-bold" : "font-semibold"} ${l.tone === "success" ? "text-success" : l.tone === "danger" ? "text-danger" : "text-fg"}`}>
            {l.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Lignes à icône (performances, statistiques client). */
export function IconLines({ lines }: { lines: Line[] }) {
  return (
    <dl className="flex flex-col">
      {lines.map((l, i) => (
        <div key={l.label} className={`flex items-center gap-2.5 px-1 py-2 ${i < lines.length - 1 ? "border-b border-line" : ""}`}>
          {l.icon && <PIcon name={l.icon} size={18} className="shrink-0 text-accent-text" />}
          <dt className="min-w-0 flex-1 text-[13px] leading-[18px] text-fg">{l.label}</dt>
          <dd className="text-[13px] leading-[18px] font-semibold whitespace-nowrap text-fg">{l.value}</dd>
          {l.variation != null && <dd><Variation value={l.variation} /></dd>}
        </div>
      ))}
    </dl>
  );
}

const STEP_ICONS: Record<string, string> = { validated: "check", preparation: "check", shipped: "truck", delivered: "home" };

/** Suivi en 4 étapes (Magento_Sales::order/myca-tracking.phtml). */
export function Tracking({ label, steps }: { label: string; steps: Step[] }) {
  return (
    <ol className="flex items-start" aria-label={label}>
      {steps.map((s, i) => (
        <Fragment key={s.code}>
          {i > 0 && (
            <li className="w-3 shrink-0 pt-4 sm:w-6" aria-hidden="true">
              <span className={`block h-[3px] rounded-[2px] ${s.done ? "bg-green-600" : "bg-gray-300"}`} />
            </li>
          )}
          <li className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
            <span className={`flex size-8 items-center justify-center rounded-pill ${s.done ? "bg-green-600 text-white" : "border border-line-strong bg-surface-subtle text-fg-secondary"}`}>
              <PIcon name={s.done ? "check" : STEP_ICONS[s.code] ?? "check"} size={16} />
            </span>
            <span className="text-[11px] leading-[14px] font-semibold text-fg sm:text-xs sm:leading-4">{s.label}</span>
            <span className="text-xs leading-4 text-fg-muted">
              {s.date ?? (
                <>
                  <span className="sr-only">{s.done ? "terminée" : "à venir"}</span>—
                </>
              )}
            </span>
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

export type QuickAction = { href: string; label: string; icon: string; primary?: boolean; download?: boolean };

/** Liste « Actions rapides ». */
export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {actions.map((a) => {
        const cls = a.primary ? actionBtnPrimary : actionBtn;
        const body = (
          <>
            <span className="flex items-center gap-2">
              <PIcon name={a.icon} size={16} className={a.primary ? "" : "text-accent-text"} />
              {a.label}
            </span>
            <PIcon name="chevron-right" size={16} />
          </>
        );
        return (
          <li key={a.label}>
            {a.download ? (
              // Route de téléchargement (PDF) : lien classique, pas de navigation client.
              <a href={a.href} className={cls}>{body}</a>
            ) : (
              <Link href={a.href} className={cls}>{body}</Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warning"; children: React.ReactNode }) {
  return (
    <p className={`flex items-start gap-2 rounded-md px-3 py-2.5 text-xs leading-4 ${tone === "info" ? "bg-info-bg text-info" : "bg-warning-bg text-warning"}`}>
      <PIcon name={tone === "info" ? "info" : "alert"} size={16} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] leading-[18px] text-fg-secondary">{children}</p>;
}

export function Thumb({ src, size, className = "" }: { src: string | null; size: number; className?: string }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={size} height={size} loading="lazy" className={`shrink-0 rounded-sm object-contain ${className}`} />;
}

export function Initials({ text, size = "size-8" }: { text: string; size?: string }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-pill bg-red-50 text-xs leading-4 font-semibold text-accent-text`} aria-hidden="true">
      {text}
    </span>
  );
}

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Chargement">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-lg bg-surface-subtle" />)}
      </div>
      <div className="h-11 animate-pulse rounded-lg bg-surface-subtle" />
      <div className="h-72 animate-pulse rounded-lg bg-surface-subtle" />
    </div>
  );
}
