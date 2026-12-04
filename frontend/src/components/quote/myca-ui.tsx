/**
 * Classes des composants Hyvä (web/tailwind/myca/components.css) reprises pour les pages devis, fidélité et
 * passeports : myca-btn, myca-badge, myca-card, myca-card-title, myca-field.
 */

export const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm leading-5 font-semibold whitespace-nowrap transition-colors md:min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0";
export const btnPrimary = `${btn} bg-accent text-on-accent hover:brightness-90`;
export const btnSecondary = `${btn} border border-line-strong bg-surface text-fg hover:bg-surface-subtle`;
export const btnOutlineAccent = `${btn} border border-accent bg-surface text-accent-text hover:bg-red-50`;

export const card = "rounded-lg border border-line bg-surface";
export const cardTitle = "mb-3 flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg";

export const fieldLabel = "mb-1 block text-xs leading-4 font-semibold text-fg";
export const field =
  "block min-h-11 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base text-fg placeholder:text-fg-muted md:min-h-9 md:text-sm focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/30";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONES: Record<Tone, string> = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
  info: "bg-info-bg text-info",
  neutral: "bg-neutral-bg text-neutral",
};

export function Badge({ tone, children, className = "" }: { tone: string; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-[3px] text-xs leading-4 font-semibold whitespace-nowrap ${TONES[tone as Tone] ?? TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

/** Message de résultat d'une action (équivalent des messages flash Magento). */
export function Notice({ tone, children }: { tone: "success" | "danger" | "info" | "warning"; children: React.ReactNode }) {
  return (
    <p role={tone === "danger" ? "alert" : "status"} className={`flex gap-2 rounded-md p-3 text-[13px] leading-[18px] ${TONES[tone]}`}>
      {children}
    </p>
  );
}
