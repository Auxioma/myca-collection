"use client";

import Link from "@/components/i18n/link";
import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icon";
import { requestQuote, type QuoteFormState } from "@/app/actions/quote";
import { btnPrimary, btnSecondary, field, fieldLabel, Notice } from "./myca-ui";

function Buttons() {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-2">
      <button type="submit" name="envoyer" value="1" disabled={pending} className={btnPrimary}>
        <Icon name="send" size={16} />
        Demander un devis
      </button>
      <button type="submit" name="brouillon" value="1" disabled={pending} className={btnSecondary}>
        Enregistrer en brouillon
      </button>
    </div>
  );
}

/**
 * Encart du panier « Commande en volume ou personnalisée ? Demandez un devis » (Myca_Quote::cart-request.phtml).
 * Le panier du client sert de liste d'articles ; il n'est pas vidé. À placer dans la future page panier :
 * `loggedIn` vient de la session (cookie lu côté serveur), `open` de `?devis=1`.
 */
export function CartQuoteRequest({ loggedIn, open = false }: { loggedIn: boolean; open?: boolean }) {
  const [state, formAction] = useActionState<QuoteFormState, FormData>(requestQuote, undefined);
  const noteId = useId();
  return (
    <details className="group mt-4 border-t border-line pt-4" open={open}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[13px] leading-[18px] font-semibold text-fg [&::-webkit-details-marker]:hidden">
        <Icon name="file" size={18} className="shrink-0" />
        <span className="flex-1">Commande en volume ou personnalisée ? Demandez un devis</span>
        <Icon name="chevron-down" size={16} className="shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      {loggedIn ? (
        state?.ok ? (
          <div className="mt-3 flex flex-col gap-2">
            <Notice tone="success">
              <Icon name="check-circle" size={16} className="mt-px shrink-0" />
              <span>{state.ok}</span>
            </Notice>
            <Link href={state.quoteId ? `/devis?devis=${state.quoteId}` : "/devis"} className="text-xs leading-4 font-semibold text-fg underline">
              Voir mes devis
            </Link>
          </div>
        ) : (
          <form action={formAction} className="mt-3 flex flex-col gap-2.5">
            {state?.error && (
              <Notice tone="danger">
                <Icon name="alert-circle" size={16} className="mt-px shrink-0" />
                <span>{state.error}</span>
              </Notice>
            )}
            <p className="text-xs leading-4 text-fg-secondary">
              Votre demande reprend les articles et quantités de ce panier. MYCA vous répond avec une proposition chiffrée.
            </p>
            <label htmlFor={noteId} className={fieldLabel}>
              Votre besoin (personnalisation, délai…)
            </label>
            <textarea id={noteId} name="note" rows={3} maxLength={2000} defaultValue={state?.values?.note} className={field} />
            <Buttons />
          </form>
        )
      ) : (
        <p className="mt-3 text-xs leading-4 text-fg-secondary">
          Connectez-vous pour demander un devis.{" "}
          <Link href="/customer/account/login?next=%2Fcheckout%2Fcart%3Fdevis%3D1" className="font-semibold text-fg underline">
            Se connecter
          </Link>
        </p>
      )}
    </details>
  );
}
