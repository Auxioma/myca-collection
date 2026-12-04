import Link from "@/components/i18n/link";
import type { RmaDetail, RmaRow, Tone } from "@/lib/rma";
import { RmaIcon, type RmaIconName } from "./rma-icon";

/** Briques des pages retours, au style des gabarits Hyvä Myca_Rma (myca-card, myca-badge, myca-btn…). */

export const card = "rounded-lg border border-line bg-white";
export const cardTitle = "mb-3 flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg";
const btnCore =
  "inline-flex min-h-11 items-center gap-2 rounded-md px-4 py-2 text-sm leading-5 font-semibold transition-colors md:min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";
export const btn = `${btnCore} justify-center`;
export const btnPrimary = `${btn} whitespace-nowrap bg-accent text-on-accent hover:brightness-90`;
export const btnSecondary = `${btn} border border-line-strong bg-white text-fg hover:bg-surface-subtle`;
export const btnDark = `${btn} whitespace-nowrap bg-navy-900 text-white hover:bg-navy-800`;
/** Boutons « Actions rapides » de la boutique : libellé à gauche, chevron à droite. */
export const quickSecondary = `${btnCore} w-full justify-between border border-line-strong bg-white text-left whitespace-normal text-fg hover:bg-surface-subtle`;
export const quickOutlineAccent = `${btnCore} w-full justify-between border border-accent bg-red-50 text-left whitespace-normal text-accent-text`;
export const fieldLabel = "mb-1 block text-xs leading-4 font-semibold text-fg";
export const field =
  "block min-h-11 w-full rounded-md border border-line-strong bg-white px-3 py-2 text-base text-fg placeholder:text-fg-muted md:min-h-9 md:text-sm focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/30 disabled:bg-surface-subtle disabled:text-fg-muted";

const TONES: Record<Tone, string> = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  info: "bg-info-bg text-info",
  danger: "bg-danger-bg text-danger",
  neutral: "bg-neutral-bg text-neutral",
};

export function Badge({ tone, children, className = "" }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-pill px-2.5 font-sans py-[3px] text-xs leading-4 font-semibold whitespace-nowrap ${TONES[tone] ?? TONES.neutral} ${className}`}>
      {children}
    </span>
  );
}

export function CardTitle({ id, icon, iconClass = "", children, className = "" }: {
  id: string;
  icon: RmaIconName;
  iconClass?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 id={id} className={`${cardTitle} ${className}`}>
      <RmaIcon name={icon} size={18} className={`shrink-0 ${iconClass}`} />
      {children}
    </h2>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 self-start text-[13px] leading-[18px] font-semibold text-fg-secondary hover:text-fg">
      <RmaIcon name="chevron-left" size={16} />
      {children}
    </Link>
  );
}

export function Notice({ tone = "warning", icon = "info", children }: { tone?: "warning" | "success" | "danger"; icon?: RmaIconName; children: React.ReactNode }) {
  const colors = { warning: "bg-warning-bg text-warning", success: "bg-success-bg text-success", danger: "bg-danger-bg text-danger" }[tone];
  return (
    <p role={tone === "warning" ? undefined : tone === "danger" ? "alert" : "status"} className={`flex gap-2 rounded-md p-3 text-xs leading-4 ${colors}`}>
      <RmaIcon name={icon} size={16} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}

const qty = (n: number) => `× ${Number.isInteger(n) ? n : n.toLocaleString("fr-FR")}`;
export { qty as formatQty };

/** Tableau des demandes (customer/list.phtml et partner/returns.phtml) ; cartes empilées sous 768 px. */
export function RmaTable({ rows, variant, hrefFor, selectedId }: {
  rows: RmaRow[];
  variant: "customer" | "partner";
  hrefFor: (row: RmaRow) => string;
  selectedId?: number | null;
}) {
  const partner = variant === "partner";
  const th = "px-2.5 py-2 font-semibold";
  return (
    <div className="relative md:overflow-x-auto">
      <table className="w-full text-[13px] leading-[18px]">
        <caption className="sr-only">{partner ? "Demandes de la boutique" : "Mes demandes de retour et SAV"}</caption>
        <thead className="hidden md:table-header-group">
          <tr className="bg-surface-subtle text-left text-xs leading-4 text-fg-secondary">
            <th scope="col" className={th}>N° demande</th>
            <th scope="col" className={th}>Date</th>
            <th scope="col" className={th}>N° commande</th>
            <th scope="col" className={th}>Type</th>
            {partner && <th scope="col" className={th}>Article / modèle</th>}
            <th scope="col" className={th}>Motif</th>
            <th scope="col" className={th}>Statut</th>
            <th scope="col" className={`${th} text-right`}>{partner ? "Avoir MYCA" : "Remboursement"}</th>
            <th scope="col" className={th}><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-b border-line py-3 md:table-row md:py-0 ${selectedId === r.id ? "md:bg-red-50" : ""}`}
            >
              <td className="font-semibold whitespace-nowrap text-accent-text md:px-2.5 md:py-3">{r.increment_id}</td>
              <td className="whitespace-nowrap text-fg-secondary md:px-2.5 md:py-3 md:text-fg">{r.created_at}</td>
              <td className="text-fg md:px-2.5 md:py-3">{r.order_number}</td>
              <td className="md:px-2.5 md:py-3"><Badge tone={r.type.tone}>{r.type.label}</Badge></td>
              {partner && (
                <td className="col-span-2 text-fg md:px-2.5 md:py-3">
                  {r.first_item}
                  {r.items_count > 1 ? ` +${r.items_count - 1}` : ""}
                </td>
              )}
              <td className={`col-span-2 md:px-2.5 md:py-3 ${partner ? "text-fg-secondary md:text-fg" : "text-fg"}`}>{r.reason_label}</td>
              <td className="md:px-2.5 md:py-3"><Badge tone={r.status.tone}>{r.status.label}</Badge></td>
              <td className="whitespace-nowrap text-fg md:px-2.5 md:py-3 md:text-right">{r.refunded ?? "—"}</td>
              <td className="col-span-2 md:px-2.5 md:py-2">
                {partner ? (
                  <Link
                    href={hrefFor(r)}
                    scroll={false}
                    aria-label={`Afficher le détail de la demande ${r.increment_id}`}
                    aria-current={selectedId === r.id ? "true" : undefined}
                    className="inline-flex size-11 items-center justify-center rounded-md text-fg-secondary hover:bg-surface-subtle hover:text-fg md:size-8"
                  >
                    <RmaIcon name="eye" size={16} />
                  </Link>
                ) : (
                  <Link href={hrefFor(r)} className="inline-flex min-h-11 items-center gap-1 text-[13px] leading-[18px] font-semibold text-fg hover:text-accent-text md:min-h-8">
                    <RmaIcon name="eye" size={16} />
                    Voir<span className="sr-only"> {r.increment_id}</span>
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const DOTS = { done: "bg-green-600", current: "bg-accent ring-4 ring-red-100", upcoming: "bg-gray-300" };
const STATE_LABELS = { done: "terminée", current: "en cours", upcoming: "à venir" };

/** « Suivi de la demande » (partials/timeline.phtml). */
export function Timeline({ rma }: { rma: RmaDetail }) {
  return (
    <ol className="flex flex-col" aria-label={`Suivi de la demande ${rma.increment_id}`}>
      {rma.steps.map((step, i) => (
        <li key={`${step.label}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
          {i < rma.steps.length - 1 && (
            <span className={`absolute top-4 bottom-0 left-[6px] w-0.5 ${step.state === "done" ? "bg-green-600" : "bg-gray-300"}`} aria-hidden="true" />
          )}
          <span className={`relative mt-1 size-3.5 shrink-0 rounded-pill ${DOTS[step.state]}`} aria-hidden="true" />
          <span className="flex flex-col">
            <span className={`text-[13px] leading-[18px] font-semibold ${step.state === "upcoming" ? "text-fg-secondary" : "text-fg"}`}>
              {step.label}
              <span className="sr-only"> ({STATE_LABELS[step.state]})</span>
            </span>
            {step.date && <span className="text-xs leading-4 text-fg-muted">{step.date}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Messages échangés (partials/messages.phtml, partie lecture). */
export function MessageList({ rma }: { rma: RmaDetail }) {
  if (!rma.messages.length) return <p className="text-[13px] leading-[18px] text-fg-secondary">Aucun message pour le moment.</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {rma.messages.map((m, i) => (
        <li key={i} className={`rounded-md p-3 ${m.is_staff ? "bg-surface-subtle" : "border border-line"}`}>
          <p className="text-xs leading-4 text-fg-secondary">
            <span className="font-semibold text-fg">{m.author_label}</span> · {m.date}
          </p>
          <p className="mt-1 text-[13px] leading-[18px] break-words whitespace-pre-line text-fg">{m.message}</p>
        </li>
      ))}
    </ul>
  );
}

/** Indicateurs (Myca_Partner::partials/kpis.phtml), avec les icônes des retours. */
export function RmaKpis({ kpis }: { kpis: { icon: string; label: string; value: string; detail: string | null }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 2xl:grid-cols-7" aria-label="Indicateurs">
      {kpis.map((k) => (
        <li key={k.label}>
          <div className="flex h-full items-center gap-3 rounded-lg border border-line bg-white p-3.5 shadow-card">
            <RmaIcon name={k.icon} size={28} className="hidden shrink-0 text-icon-kpi sm:block" />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <span className="text-xs font-semibold text-fg-secondary">{k.label}</span>
              <span className="max-w-full truncate text-lg leading-6 font-bold sm:text-[22px] sm:leading-7">{k.value}</span>
              {k.detail && <span className="text-xs text-fg-muted">{k.detail}</span>}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function RmaSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="h-24 animate-pulse rounded-lg bg-surface-subtle" />
      <div className="h-64 animate-pulse rounded-lg bg-surface-subtle" />
    </div>
  );
}
