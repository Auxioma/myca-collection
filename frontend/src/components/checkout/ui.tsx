import { Icon, type IconName } from "@/components/icon";
import { formatPrice, type Money } from "./format";
import type { Cart, FreeRelay } from "@/lib/checkout";

/** Briques visuelles du panier et du tunnel, au style des classes Hyvä (myca-card, myca-btn, myca-field…). */

export const card = "rounded-lg border border-line bg-surface";
export const cardTitle = "flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg";
export const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm leading-5 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-accent text-on-accent hover:brightness-90`;
export const btnSecondary = `${btn} border border-line-strong bg-surface text-fg hover:bg-surface-subtle`;
export const field =
  "block min-h-11 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base text-fg placeholder:text-fg-muted focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/30 disabled:bg-surface-subtle disabled:text-fg-muted aria-[invalid=true]:border-danger md:text-sm";
export const label = "mb-1.5 block text-[13px] leading-[18px] font-semibold text-fg";

const STEPS: { key: string; icon: IconName; label: string }[] = [
  { key: "cart", icon: "cart", label: "Panier" },
  { key: "identification", icon: "user", label: "Identification" },
  { key: "shipping", icon: "truck", label: "Livraison" },
  { key: "payment", icon: "card", label: "Paiement" },
  { key: "confirmation", icon: "check-circle", label: "Confirmation" },
];

export type StepKey = "cart" | "identification" | "shipping" | "payment" | "confirmation";

/** Suivi des étapes du tunnel (Magento_Checkout::myca/steps.phtml). */
export function CheckoutSteps({ current }: { current: StepKey }) {
  const currentIndex = STEPS.findIndex((s) => s.key === current);
  return (
    <nav className="container-site mt-4" aria-label="Étapes de la commande">
      <ol className="flex items-start">
        {STEPS.map((s, index) => {
          const isCurrent = index === currentIndex;
          const isDone = index < currentIndex;
          return [
            index > 0 && (
              <li key={`${s.key}-bar`} className="flex-1 pt-3.5" aria-hidden="true">
                <span className={`block h-[3px] rounded-[2px] ${isDone || isCurrent ? "bg-accent" : "bg-gray-300"}`} />
              </li>
            ),
            <li
              key={s.key}
              className="flex w-14 shrink-0 flex-col items-center gap-1 min-[360px]:w-16 md:w-[110px]"
              aria-current={isCurrent ? "step" : undefined}
            >
              <span
                className={`flex size-8 items-center justify-center rounded-pill ${
                  isCurrent || isDone ? "bg-accent text-on-accent" : "border border-line-strong bg-surface-subtle text-fg"
                }`}
              >
                <Icon name={s.icon} size={16} />
              </span>
              <span className={`text-center text-xs leading-4 font-semibold text-fg ${isCurrent ? "" : "max-md:sr-only"}`}>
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
    <div className={`flex items-center justify-between gap-2 py-1 text-[13px] leading-[18px] text-fg-secondary ${className}`}>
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
      <div className="mt-2 flex items-center justify-between gap-2 rounded-md bg-gold-100 px-3 py-2.5 text-fg">
        <dt className="text-sm leading-5 font-semibold">Total TTC</dt>
        <dd className="text-xl leading-7 font-bold">{formatPrice(p.grand_total)}</dd>
      </div>
    </dl>
  );
}

/** Progression vers le point relais offert (php-cart/myca-relay-progress.phtml). */
export function RelayProgress({ relay }: { relay: FreeRelay }) {
  const euro = (value: number) => formatPrice({ value, currency: "EUR" });
  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex items-center gap-3 text-xs leading-4 text-fg">
        <span>Relais offert</span>
        <div
          className="h-2 flex-1 overflow-hidden rounded-pill bg-surface-page"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={relay.percent}
          aria-label="Progression vers le point relais offert"
        >
          <div className={`h-full rounded-pill ${relay.reached ? "bg-green-600" : "bg-amber-500"}`} style={{ width: `${relay.percent}%` }} />
        </div>
        <span className="font-semibold">{relay.reached ? "atteint" : `${relay.percent} %`}</span>
      </div>
      <p className={`text-xs leading-4 ${relay.reached ? "text-fg-secondary" : "text-warning"}`} role="status">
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
    <ul className={`${card} divide-y divide-line px-4 py-2`}>
      {items.map(([icon, title, text]) => (
        <li key={title} className="flex items-start gap-3 py-2.5">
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
    <p role={tone === "danger" ? "alert" : "status"} className={`flex items-start gap-2 rounded-md p-3 text-sm ${styles}`}>
      <Icon name={tone === "danger" ? "alert-circle" : tone === "success" ? "check-circle" : "info"} size={18} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}
