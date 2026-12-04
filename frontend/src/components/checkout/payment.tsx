"use client";

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe, type StripeElementsOptions } from "@stripe/stripe-js";
import { useId, useMemo, useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { Icon } from "@/components/icon";
import { placeOrder, type PlaceOrderResult } from "@/app/actions/checkout";
import { formatPrice } from "./format";
import { useLang } from "@/lib/i18n/client";
import { localePath, type Locale } from "@/lib/i18n/locales";
import type { Cart, CartAddress, SavedCard } from "@/lib/checkout";
import { Alert, choice, ctaAccent, radio } from "./ui";

/** Chargement unique de Stripe.js par clé publique (la clé vient de getStripeConfiguration côté serveur). */
const stripeCache = new Map<string, Promise<Stripe | null>>();
function getStripe(key: string, locale: Locale) {
  const k = `${key}:${locale}`;
  if (!stripeCache.has(k)) stripeCache.set(k, loadStripe(key, { locale }));
  return stripeCache.get(k)!;
}

/**
 * Formulaire de carte hébergé par Stripe, aux couleurs du site : angles droits, marine (jetons de globals.css),
 * champs de 48 px et libellés en capitales espacées comme les champs du tunnel. Inter si elle est installée,
 * sinon la police système (aucune police tierce chargée dans l'iframe).
 */
const appearance: StripeElementsOptions["appearance"] = {
  theme: "stripe",
  variables: {
    colorPrimary: "#0f1b35",
    colorText: "#111827",
    colorTextSecondary: "#4b5563",
    colorTextPlaceholder: "#858d9a",
    colorDanger: "#b3121a",
    colorBackground: "#ffffff",
    borderRadius: "0px",
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
    fontSizeBase: "15px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": { border: "1px solid #858d9a", boxShadow: "none", padding: "13px 14px" },
    ".Input:hover": { border: "1px solid #4b5563" },
    ".Input:focus": { border: "1px solid #0f1b35", boxShadow: "0 0 0 1px #0f1b35" },
    ".Input--invalid": { border: "1px solid #b3121a", boxShadow: "none" },
    ".Label": { fontWeight: "600", fontSize: "12px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#111827" },
    ".Tab": { border: "1px solid #d1d5db", boxShadow: "none" },
    ".Tab--selected": { border: "1px solid #0f1b35", boxShadow: "0 0 0 1px #0f1b35" },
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
  const lang = useLang();
  const amount = Math.round(props.cart.prices.grand_total.value * 100);
  const options = useMemo<StripeElementsOptions>(
    () => ({
      mode: "payment",
      amount: Math.max(amount, 50),
      currency: props.cart.prices.grand_total.currency.toLowerCase(),
      paymentMethodCreation: "manual",
      locale: lang,
      appearance,
    }),
    [amount, props.cart.prices.grand_total.currency, lang],
  );
  return (
    <Elements stripe={getStripe(props.stripeKey, lang)} options={options}>
      <PaymentForm {...props} />
    </Elements>
  );
}

function PaymentForm({ cart, savedCards, canSave, prepare, onOutcome }: Props) {
  const lang = useLang();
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
    } catch (e) {
      // La redirection vers la page de confirmation (completeOrder) passe par une erreur interne de Next :
      // ce n'est pas un échec de paiement, on n'affiche donc aucun message.
      try {
        unstable_rethrow(e);
      } catch {
        return;
      }
      setError("Le paiement n’a pas pu aboutir. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" aria-busy={busy}>
      {savedCards.length > 0 && (
        <fieldset>
          <legend id={groupId} className="mb-3 text-[12px] leading-4 font-semibold tracking-[0.08em] text-fg uppercase">Mes cartes enregistrées</legend>
          <div className="flex flex-col gap-2">
            {savedCards.map((c) => (
              <label key={c.id} className={choice}>
                <input type="radio" name="saved_card" value={c.id} checked={selected === c.id} onChange={() => setSelected(c.id)} className={radio} />
                <Icon name="card" size={18} className="shrink-0 text-fg-secondary" />
                <span className="flex-1 text-sm">
                  <span className="font-semibold">{BRANDS[c.brand ?? ""] ?? c.brand ?? "Carte"}</span> {c.label}
                </span>
                {c.exp_month && c.exp_year && (
                  <span className="text-xs text-fg-secondary">Exp. {String(c.exp_month).padStart(2, "0")}/{c.exp_year}</span>
                )}
              </label>
            ))}
            <label className={choice}>
              <input type="radio" name="saved_card" value="new" checked={selected === "new"} onChange={() => setSelected("new")} className={radio} />
              <Icon name="plus" size={18} className="shrink-0 text-fg-secondary" />
              <span className="text-sm font-semibold">Nouvelle carte</span>
            </label>
          </div>
        </fieldset>
      )}

      <div hidden={selected !== "new"} className="flex flex-col gap-3">
        {!ready && <div className="h-28 animate-pulse bg-surface-subtle" aria-hidden="true" />}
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
            <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="size-5 shrink-0 accent-navy-900" />
            Enregistrer cette carte pour mes prochains achats
          </label>
        )}
      </div>

      {error && <Alert>{error}</Alert>}

      <button type="submit" disabled={!stripe || busy || (selected === "new" && !ready)} className={`${ctaAccent} w-full min-h-14 text-[13px]`}>
        <Icon name="lock" size={18} />
        {busy ? "Paiement en cours…" : `Valider et payer ${total}`}
      </button>
      <p className="text-center text-xs leading-4 text-fg-secondary">
        Paiement sécurisé par Stripe : vos données de carte ne transitent pas par MYCA. En validant, vous acceptez nos{" "}
        <a href={localePath(lang, "/cgv")} target="_blank" className="underline">conditions générales de vente</a>.
      </p>
    </form>
  );
}
