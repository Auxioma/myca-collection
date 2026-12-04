"use client";

import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { useActionState, useState } from "react";
import { Icon } from "@/components/icon";
import { addSavedCard, deleteSavedCard } from "@/app/actions/checkout";
import type { FormState } from "@/lib/forms";
import type { SavedCard } from "@/lib/checkout";
import { Alert, btnPrimary, btnSecondary, card } from "./ui";
import { useLang } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/locales";

const BRANDS: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  cartes_bancaires: "CB",
  discover: "Discover",
};

let stripePromise: Promise<Stripe | null> | null = null;
const getStripe = (key: string, locale: Locale) => (stripePromise ??= loadStripe(key, { locale }));

function CardRow({ c }: { c: SavedCard }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteSavedCard, undefined);
  const brand = BRANDS[c.brand ?? ""] ?? c.brand ?? "Carte";
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-subtle text-fg-secondary">
        <Icon name="card" size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{brand} {c.label}</span>
        {c.exp_month && c.exp_year && (
          <span className="block text-xs leading-4 text-fg-secondary">
            Expire fin {String(c.exp_month).padStart(2, "0")}/{c.exp_year}
          </span>
        )}
      </span>
      <form action={action}>
        <input type="hidden" name="id" value={c.id} />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-danger hover:bg-danger-bg disabled:opacity-60"
        >
          <Icon name="trash" size={16} />
          {pending ? "Suppression…" : "Supprimer"}
          <span className="sr-only"> la carte {brand} {c.label}</span>
        </button>
      </form>
      {state?.error && <p role="alert" className="w-full text-xs text-danger">{state.error}</p>}
    </li>
  );
}

function AddCardForm({ onDone }: { onDone: (saved: boolean) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements || busy) return;
    setBusy(true);
    setError(null);
    try {
      const submitted = await elements.submit();
      if (submitted.error) return setError(submitted.error.message ?? "Vérifiez les informations de la carte.");
      const { paymentMethod, error: pmError } = await stripe.createPaymentMethod({ elements, params: { allow_redisplay: "always" } });
      if (pmError || !paymentMethod) return setError(pmError?.message ?? "La carte n’a pas pu être vérifiée.");
      const r = await addSavedCard(paymentMethod.id);
      if (!r.ok) return setError(r.error ?? "La carte n’a pas pu être enregistrée.");
      onDone(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {!ready && <div className="h-28 animate-pulse rounded-md bg-surface-subtle" aria-hidden="true" />}
      <PaymentElement onReady={() => setReady(true)} options={{ wallets: { applePay: "never", googlePay: "never", link: "never" }, terms: { card: "never" } }} />
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={!stripe || !ready || busy} className={btnPrimary}>
          <Icon name="lock" size={16} />
          {busy ? "Enregistrement…" : "Enregistrer la carte"}
        </button>
        <button type="button" onClick={() => onDone(false)} className={btnSecondary}>Annuler</button>
      </div>
    </form>
  );
}

/** Liste des cartes enregistrées, suppression et ajout d'une carte (Stripe Payment Element, mode « setup »). */
export function SavedCards({ cards, stripeKey }: { cards: SavedCard[]; stripeKey: string | null }) {
  const lang = useLang();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      {added && <Alert tone="success">La carte a été enregistrée.</Alert>}
      <section className={`${card} p-4 shadow-card md:p-5`} aria-labelledby="saved-cards-title">
        <h2 id="saved-cards-title" className="mb-1 flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold">
          <Icon name="card" size={18} />
          Mes cartes enregistrées
        </h2>
        {cards.length ? (
          <ul className="divide-y divide-line">
            {cards.map((c) => <CardRow key={c.id} c={c} />)}
          </ul>
        ) : (
          <p className="py-3 text-sm text-fg-secondary">
            Aucune carte enregistrée. Vous pouvez enregistrer une carte lors de votre prochaine commande, ou l’ajouter ici.
          </p>
        )}
        <p className="mt-2 flex items-start gap-2 text-xs leading-4 text-fg-secondary">
          <Icon name="shield-check" size={16} className="shrink-0" />
          Vos cartes sont conservées par notre prestataire de paiement Stripe : MYCA ne stocke aucun numéro de carte.
        </p>
      </section>

      {stripeKey &&
        (adding ? (
          <section className={`${card} p-4 shadow-card md:p-5`} aria-labelledby="add-card-title">
            <h2 id="add-card-title" className="mb-3 font-sans text-[15px] leading-5 font-semibold">Ajouter une carte</h2>
            <Elements
              stripe={getStripe(stripeKey, lang)}
              options={{ mode: "setup", currency: "eur", paymentMethodCreation: "manual", allowedPaymentMethodTypes: ["card"], locale: lang, appearance: { theme: "stripe", variables: { colorPrimary: "#d71920", borderRadius: "8px" } } }}
            >
              <AddCardForm
                onDone={(saved) => {
                  setAdding(false);
                  setAdded(saved);
                }}
              />
            </Elements>
          </section>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAdded(false);
              setAdding(true);
            }}
            className={`${btnPrimary} self-start`}
          >
            <Icon name="plus" size={16} />
            Ajouter une carte
          </button>
        ))}
    </div>
  );
}
