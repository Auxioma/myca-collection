"use client";

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useId, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { placeOrder, type PlaceOrderResult } from "@/app/actions/checkout";
import { formatPrice } from "./format";
import type { Cart, CartAddress, SavedCard } from "@/lib/checkout";
import { Alert, btnPrimary } from "./ui";

/** Chargement unique de Stripe.js par clé publique (la clé vient de getStripeConfiguration côté serveur). */
const stripeCache = new Map<string, Promise<Stripe | null>>();
function getStripe(key: string) {
  if (!stripeCache.has(key)) stripeCache.set(key, loadStripe(key, { locale: "fr" }));
  return stripeCache.get(key)!;
}

/** Couleurs et rayons MYCA dans le formulaire de carte hébergé par Stripe. */
const appearance: StripeElementsOptions["appearance"] = {
  theme: "stripe",
  variables: {
    colorPrimary: "#d71920",
    colorText: "#111827",
    colorTextSecondary: "#4b5563",
    colorDanger: "#b3121a",
    borderRadius: "8px",
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
    fontSizeBase: "15px",
  },
  rules: {
    ".Input": { border: "1px solid #858d9a", boxShadow: "none" },
    ".Input:focus": { border: "1px solid #d71920", boxShadow: "0 0 0 2px rgb(215 25 32 / 0.3)" },
    ".Label": { fontWeight: "600", fontSize: "13px" },
  },
};

const OK_STATUSES = ["succeeded", "processing", "requires_capture"];

const BRANDS: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  cartes_bancaires: "CB",
  discover: "Discover",
};

export type PaymentOutcome =
  | { status: "success"; orderNumber: string; email: string | null }
  | { status: "failed-after-order"; orderNumber: string; message: string }
  | { status: "expired"; message: string };

type Props = {
  stripeKey: string;
  cart: Cart;
  savedCards: SavedCard[];
  canSave: boolean;
  /** Pose l'adresse de facturation sur le panier, puis renvoie l'adresse retenue (ou une erreur affichée par le parent). */
  prepare: () => Promise<CartAddress | null>;
  onOutcome: (outcome: PaymentOutcome) => void;
};

export function StripePayment(props: Props) {
  const amount = Math.round(props.cart.prices.grand_total.value * 100);
  const options = useMemo<StripeElementsOptions>(
    () => ({
      mode: "payment",
      amount: Math.max(amount, 50),
      currency: props.cart.prices.grand_total.currency.toLowerCase(),
      paymentMethodCreation: "manual",
      locale: "fr",
      appearance,
    }),
    [amount, props.cart.prices.grand_total.currency],
  );
  return (
    <Elements stripe={getStripe(props.stripeKey)} options={options}>
      <PaymentForm {...props} />
    </Elements>
  );
}

function PaymentForm({ cart, savedCards, canSave, prepare, onOutcome }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [selected, setSelected] = useState<string>(savedCards[0]?.id ?? "new");
  const [save, setSave] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const groupId = useId();
  const total = formatPrice(cart.prices.grand_total);

  /** Après la commande : action 3-D Secure éventuelle, puis contrôle du statut du paiement. */
  async function finish(result: Extract<PlaceOrderResult, { ok: true }>) {
    if (!stripe || !result.clientSecret) return onOutcome({ status: "success", orderNumber: result.orderNumber, email: result.email });
    const { paymentIntent, error: retrieveError } = await stripe.retrievePaymentIntent(result.clientSecret);
    let status = paymentIntent?.status;
    if (status === "requires_action") {
      const next = await stripe.handleNextAction({ clientSecret: result.clientSecret });
      if (next.error) {
        return onOutcome({
          status: "failed-after-order",
          orderNumber: result.orderNumber,
          message: next.error.message ?? "L’authentification du paiement a échoué.",
        });
      }
      status = next.paymentIntent?.status;
    }
    if (status && OK_STATUSES.includes(status)) return onOutcome({ status: "success", orderNumber: result.orderNumber, email: result.email });
    if (!status && retrieveError) return onOutcome({ status: "success", orderNumber: result.orderNumber, email: result.email });
    onOutcome({ status: "failed-after-order", orderNumber: result.orderNumber, message: "Le paiement n’a pas été confirmé." });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements || busy) return;
    setBusy(true);
    setError(null);
    try {
      const billing = await prepare();
      if (!billing) return;

      let payment: Parameters<typeof placeOrder>[0];
      if (selected !== "new") {
        payment = { paymentMethod: selected };
      } else {
        elements.update({ setupFutureUsage: canSave && save ? "off_session" : null });
        const submitted = await elements.submit();
        if (submitted.error) {
          setError(submitted.error.message ?? "Vérifiez les informations de la carte.");
          return;
        }
        const ship = cart.shipping_addresses[0];
        const { confirmationToken, error: tokenError } = await stripe.createConfirmationToken({
          elements,
          params: {
            payment_method_data: {
              allow_redisplay: canSave && save ? "always" : "unspecified",
              billing_details: {
                name: `${billing.firstname} ${billing.lastname}`.trim(),
                email: cart.email ?? "",
                phone: billing.telephone ?? "",
                address: {
                  line1: billing.street[0] ?? "",
                  line2: billing.street.slice(1).join(" "),
                  city: billing.city,
                  state: "",
                  postal_code: billing.postcode ?? "",
                  country: billing.country.code,
                },
              },
            },
            ...(ship && !cart.is_virtual
              ? {
                  shipping: {
                    name: `${ship.firstname} ${ship.lastname}`.trim(),
                    address: {
                      line1: ship.street[0] ?? "",
                      line2: ship.street.slice(1).join(" "),
                      city: ship.city,
                      state: "",
                      postal_code: ship.postcode ?? "",
                      country: ship.country.code,
                    },
                  },
                }
              : {}),
          },
        });
        if (tokenError || !confirmationToken) {
          setError(tokenError?.message ?? "La carte n’a pas pu être vérifiée.");
          return;
        }
        payment = { confirmationToken: confirmationToken.id };
      }

      let result = await placeOrder(payment);
      if (!result.ok && result.authClientSecret) {
        // Parcours historique du module : authentification avant la création de la commande, puis nouvel essai.
        const next = await stripe.handleNextAction({ clientSecret: result.authClientSecret });
        if (next.error) {
          setError(next.error.message ?? "L’authentification du paiement a échoué.");
          return;
        }
        result = await placeOrder(payment);
      }
      if (!result.ok) {
        if (result.expired) return onOutcome({ status: "expired", message: result.error });
        setError(result.error);
        return;
      }
      await finish(result);
    } catch {
      setError("Le paiement n’a pas pu aboutir. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" aria-busy={busy}>
      {savedCards.length > 0 && (
        <fieldset>
          <legend id={groupId} className="mb-2 text-[13px] leading-[18px] font-semibold text-fg">Mes cartes enregistrées</legend>
          <div className="flex flex-col gap-2">
            {savedCards.map((c) => (
              <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line-strong px-3 py-2 has-[:checked]:border-accent has-[:checked]:bg-red-50">
                <input type="radio" name="saved_card" value={c.id} checked={selected === c.id} onChange={() => setSelected(c.id)} className="size-5 accent-accent" />
                <Icon name="card" size={18} className="shrink-0 text-fg-secondary" />
                <span className="flex-1 text-sm">
                  <span className="font-semibold">{BRANDS[c.brand ?? ""] ?? c.brand ?? "Carte"}</span> {c.label}
                </span>
                {c.exp_month && c.exp_year && (
                  <span className="text-xs text-fg-secondary">Exp. {String(c.exp_month).padStart(2, "0")}/{c.exp_year}</span>
                )}
              </label>
            ))}
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line-strong px-3 py-2 has-[:checked]:border-accent has-[:checked]:bg-red-50">
              <input type="radio" name="saved_card" value="new" checked={selected === "new"} onChange={() => setSelected("new")} className="size-5 accent-accent" />
              <Icon name="plus" size={18} className="shrink-0 text-fg-secondary" />
              <span className="text-sm font-semibold">Nouvelle carte</span>
            </label>
          </div>
        </fieldset>
      )}

      <div hidden={selected !== "new"} className="flex flex-col gap-3">
        {!ready && <div className="h-28 animate-pulse rounded-md bg-surface-subtle" aria-hidden="true" />}
        <PaymentElement
          onReady={() => setReady(true)}
          options={{
            layout: "tabs",
            wallets: { applePay: "never", googlePay: "never", link: "never" },
            fields: { billingDetails: { name: "never", email: "never", phone: "never", address: "never" } },
            terms: { card: "never" },
          }}
        />
        {canSave && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
            <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="size-5 shrink-0 accent-accent" />
            Enregistrer cette carte pour mes prochains achats
          </label>
        )}
      </div>

      {error && <Alert>{error}</Alert>}

      <button type="submit" disabled={!stripe || busy || (selected === "new" && !ready)} className={`${btnPrimary} w-full min-h-12 text-base`}>
        <Icon name="lock" size={18} />
        {busy ? "Paiement en cours…" : `Valider et payer ${total}`}
      </button>
      <p className="text-center text-xs leading-4 text-fg-secondary">
        Paiement sécurisé par Stripe : vos données de carte ne transitent pas par MYCA. En validant, vous acceptez nos{" "}
        <a href="/cgv" target="_blank" className="underline">conditions générales de vente</a>.
      </p>
    </form>
  );
}
