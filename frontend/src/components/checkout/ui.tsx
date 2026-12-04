import { Icon, type IconName } from "@/components/icon";
import { formatPrice, type Money } from "./format";
import type { Cart, FreeRelay } from "@/lib/checkout";

/**
 * Briques visuelles du panier et du tunnel de commande, dans le langage du site public : boutons rectangulaires
 * en capitales (classes globales btn), titres Fraunces, filets fins plutôt que cartes, champs de 48 px.
 */

/** Boutons : marine (étapes), rouge (paiement, passage de commande), contour (actions secondaires). */
export const cta = "btn btn-primary";
export const ctaAccent = "btn btn-accent";
export const ctaOutline = "btn btn-outline";
/** Lien d'action discret (Modifier, Se connecter…), cible de 44 px. */
export const textLink =
  "inline-flex min-h-11 items-center gap-1.5 text-[12px] leading-4 font-semibold tracking-[0.08em] text-fg uppercase underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-fg";

/** Titre de bloc (Fraunces) et sous-titre en capitales espacées. */
export const cardTitle = "flex items-center gap-2 font-display text-xl leading-7 font-medium text-fg";
export const subTitle = "type-overline text-fg-muted";
/** Encadré du récapitulatif : fond gris très clair, sans bordure ni ombre. */
export const summaryBox = "bg-surface-subtle p-5 md:p-6";
/** Choix (adresse, mode de livraison, carte) : cadre fin, marine une fois coché. */
export const choice =
  "flex min-h-12 cursor-pointer items-center gap-3 border border-line-strong/60 px-4 py-3 transition-colors duration-200 hover:border-navy-900 has-[:checked]:border-navy-900 has-[:checked]:bg-surface-subtle";
export const radio = "size-5 shrink-0 accent-navy-900";

export const field =
  "block h-12 w-full rounded-none border border-line-strong bg-white px-3.5 text-base text-fg placeholder:text-fg-muted transition-colors duration-150 hover:border-fg-secondary focus:border-navy-900 focus:outline-2 focus:outline-offset-1 focus:outline-navy-900 disabled:bg-surface-subtle disabled:text-fg-muted aria-[invalid=true]:border-danger md:text-[15px]";
export const label = "mb-2 block text-[12px] leading-4 font-semibold tracking-[0.08em] text-fg uppercase";

/*
 * Anciennes briques (rayons et boutons Hyvä), gardées pour l'espace client (components/checkout/saved-cards.tsx).
 * Le panier et le tunnel n'en utilisent plus.
 */
export const card = "rounded-lg border border-line bg-surface";
const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm leading-5 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-accent text-on-accent hover:brightness-90`;
export const btnSecondary = `${btn} border border-line-strong bg-surface text-fg hover:bg-surface-subtle`;

const STEPS: { key: string; icon: IconName; label: string }[] = [
  { key: "cart", icon: "cart", label: "Panier" },
  { key: "identification", icon: "user", label: "Identification" },
  { key: "shipping", icon: "truck", label: "Livraison" },
  { key: "payment", icon: "card", label: "Paiement" },
  { key: "confirmation", icon: "check-circle", label: "Confirmation" },
];

export type StepKey = "cart" | "identification" | "shipping" | "payment" | "confirmation";

/** Suivi des étapes du tunnel : pastilles numérotées reliées par un filet ; étapes passées cochées. */
export function CheckoutSteps({ current }: { current: StepKey }) {
  const currentIndex = STEPS.findIndex((s) => s.key === current);
  return (
    <nav className="border-b border-line" aria-label="Étapes de la commande">
      <ol className="container-site flex items-start py-5 md:py-6">
        {STEPS.map((s, index) => {
          const isCurrent = index === currentIndex;
          const isDone = index < currentIndex;
          return [
            index > 0 && (
              <li key={`${s.key}-bar`} className="flex-1 px-1 pt-[15px] md:px-3" aria-hidden="true">
                <span className={`block h-px ${isDone || isCurrent ? "bg-navy-900" : "bg-line-strong/50"}`} />
              </li>
            ),
            <li
              key={s.key}
              className="flex w-14 shrink-0 flex-col items-center gap-2 min-[360px]:w-16 md:w-28"
              aria-current={isCurrent ? "step" : undefined}
            >
              <span
                className={`flex size-8 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums transition-colors ${
                  isCurrent
                    ? "bg-navy-900 text-white"
                    : isDone
                      ? "border border-navy-900 bg-surface text-navy-900"
                      : "border border-line-strong/60 bg-surface text-fg-muted"
                }`}
                aria-hidden="true"
              >
                {isDone ? <Icon name="check" size={15} strokeWidth={2.25} /> : index + 1}
              </span>
              <span
                className={`text-center text-[10px] leading-4 font-semibold tracking-[0.14em] uppercase md:text-[11px] ${
                  isCurrent ? "text-fg" : isDone ? "text-fg-secondary" : "text-fg-muted"
                } ${isCurrent ? "" : "max-md:sr-only"}`}
              >
                {s.label}
                {isDone && <span className="sr-only"> (terminée)</span>}
              </span>
            </li>,
          ];
        })}
      </ol>
    </nav>
  );
}

function Row({ label, value, className = "" }: { label: React.ReactNode; value: string; className?: string }) {
  return (
    <div className={`flex items-center justify-between gap-2 py-1.5 text-[13px] leading-[18px] text-fg-secondary tabular-nums ${className}`}>
      <dt>{label}</dt>
      <dd className="text-end whitespace-nowrap">{value}</dd>
    </div>
  );
}

const negative = (m: Money) => formatPrice({ ...m, value: -Math.abs(m.value) });

/** Totaux du récapitulatif (php-cart/totals.phtml) : sous-total, remises en vert, livraison, TVA, total TTC sur fond doré. */
export function Totals({ cart, showShipping = true }: { cart: Cart; showShipping?: boolean }) {
  const p = cart.prices;
  const shipping = cart.shipping_addresses[0]?.selected_shipping_method;
  const tax = p.applied_taxes.reduce((sum, t) => sum + t.amount.value, 0);
  const n = cart.total_quantity;
  return (
    <dl>
      <Row label={`Sous-total (${n} article${n > 1 ? "s" : ""})`} value={formatPrice(p.subtotal_including_tax)} />
      {(p.discounts ?? []).map((d) => (
        <Row key={d.label} label={d.label} value={negative(d.amount)} className="text-success" />
      ))}
      {showShipping && shipping && (
        <Row
          label={`Livraison (${[shipping.carrier_title, shipping.method_title].filter(Boolean).join(" – ")})`}
          value={shipping.amount.value === 0 ? "Offerte" : formatPrice(shipping.amount)}
        />
      )}
      {tax > 0 && <Row label="dont TVA" value={formatPrice({ value: tax, currency: p.grand_total.currency })} />}
      <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-navy-900 pt-3.5 text-fg">
        <dt className="text-[12px] leading-4 font-semibold tracking-[0.14em] uppercase">Total TTC</dt>
        <dd className="text-2xl leading-8 font-semibold tabular-nums">{formatPrice(p.grand_total)}</dd>
      </div>
    </dl>
  );
}

/** Progression vers le point relais offert (php-cart/myca-relay-progress.phtml). */
export function RelayProgress({ relay }: { relay: FreeRelay }) {
  const euro = (value: number) => formatPrice({ value, currency: "EUR" });
  return (
    <div className="mt-5 flex flex-col gap-2">
      <div className="flex items-center gap-3 text-xs leading-4 text-fg">
        <span>Relais offert</span>
        <div
          className="h-1 flex-1 overflow-hidden bg-line"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={relay.percent}
          aria-label="Progression vers le point relais offert"
        >
          <div className={`h-full ${relay.reached ? "bg-green-600" : "bg-gold-500"}`} style={{ width: `${relay.percent}%` }} />
        </div>
        <span className="font-semibold">{relay.reached ? "atteint" : `${relay.percent} %`}</span>
      </div>
      <p className="text-xs leading-4 text-fg-secondary" role="status">
        {relay.reached
          ? `${euro(relay.eligible)} après remise ≥ ${euro(relay.threshold)} : point relais offert vers les destinations desservies.`
          : `Plus que ${euro(relay.remaining)} pour profiter du point relais offert (dès ${euro(relay.threshold)} TTC après remise, destinations desservies).`}
      </p>
    </div>
  );
}

/** Carte de réassurance (php-cart/myca-reassurance.phtml). */
export function Reassurance() {
  const items: [IconName, string, string][] = [
    ["rotate-ccw", "Rétractation 14 jours", "Conditions détaillées en ligne"],
    ["truck", "Point relais offert dès 100 € TTC", "après remise, destinations desservies"],
  ];
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map(([icon, title, text]) => (
        <li key={title} className="flex items-start gap-3 py-3.5">
          <Icon name={icon} size={18} className="mt-0.5 shrink-0 text-gold-700" />
          <span>
            <span className="block text-[13px] leading-[18px] font-semibold text-fg">{title}</span>
            <span className="block text-xs leading-4 text-fg-secondary">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Message d'erreur ou de succès annoncé aux lecteurs d'écran. */
export function Alert({ tone = "danger", children }: { tone?: "danger" | "success" | "info" | "warning"; children: React.ReactNode }) {
  const styles = {
    danger: "bg-danger-bg text-danger",
    success: "bg-success-bg text-success",
    info: "bg-info-bg text-info",
    warning: "bg-warning-bg text-warning",
  }[tone];
  return (
    <p role={tone === "danger" ? "alert" : "status"} className={`flex items-start gap-2 px-3.5 py-3 text-sm ${styles}`}>
      <Icon name={tone === "danger" ? "alert-circle" : tone === "success" ? "check-circle" : "info"} size={18} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}
