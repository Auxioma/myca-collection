/** Classes des composants Hyvä (web/tailwind/myca/components.css), reprises à l'identique. */
const btnBase =
  "inline-flex min-h-11 items-center gap-2 rounded-md px-4 py-2 text-sm leading-5 font-semibold transition-colors md:min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0";
export const btn = `${btnBase} justify-center whitespace-nowrap`;
export const btnPrimary = `${btn} bg-accent text-on-accent hover:brightness-90`;
export const btnSecondary = `${btn} border border-line-strong bg-surface text-fg hover:bg-surface-subtle`;
/** Bouton pleine largeur à texte aligné à gauche (« Actions rapides »). */
export const btnSecondaryBlock = `${btnBase} w-full justify-between text-left border border-line-strong bg-surface text-fg hover:bg-surface-subtle`;
export const card = "rounded-lg border border-line bg-surface";
export const cardTitle = "mb-3 flex font-sans items-center gap-2 text-[15px] leading-5 font-semibold text-fg";
export const badge = "inline-flex items-center gap-1 rounded-pill px-2.5 py-[3px] text-xs leading-4 font-semibold whitespace-nowrap";
export const badgeTone = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
  neutral: "bg-neutral-bg text-neutral",
  premium: "bg-premium-bg text-premium",
  info: "bg-info-bg text-info",
} as const;
export const fieldLabel = "mb-1 block text-xs leading-4 font-semibold text-fg";
export const field =
  "block min-h-11 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base text-fg placeholder:text-fg-muted md:min-h-9 md:text-sm focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/30 disabled:bg-surface-subtle disabled:text-fg-muted aria-invalid:border-danger";
export const bodyS = "text-[13px] leading-[18px]";
export const bodySStrong = "text-[13px] leading-[18px] font-semibold";
export const caption = "text-xs leading-4";
export const captionStrong = "text-xs leading-4 font-semibold";
