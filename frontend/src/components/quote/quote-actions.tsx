"use client";

import Link from "@/components/i18n/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Icon, type IconName } from "@/components/icon";
import { quoteAction, type QuoteFormState } from "@/app/actions/quote";
import { btnOutlineAccent, btnPrimary, btnSecondary, Notice } from "./myca-ui";

const STYLES: Record<string, [IconName, string]> = {
  envoyer: ["send", btnPrimary],
  accepter: ["check", btnPrimary],
  commander: ["cart", btnPrimary],
  refuser: ["logout", btnSecondary],
  annuler: ["logout", btnOutlineAccent],
};

// Le « ! » l'emporte sur justify-center / whitespace-nowrap du bouton de base (couche components côté Hyvä).
const ROW = "w-full justify-between! text-left whitespace-normal!";

function ActionButton({ code, label }: { code: string; label: string }) {
  const { pending } = useFormStatus();
  const [icon, style] = STYLES[code] ?? ["chevron-right", btnSecondary];
  return (
    <button type="submit" name="action" value={code} disabled={pending} className={`${style} ${ROW}`}>
      <span className="flex items-center gap-2">
        <Icon name={icon} size={16} />
        {label}
      </span>
      <Icon name="chevron-right" size={16} />
    </button>
  );
}

/** Carte « Actions » du devis sélectionné : actions selon le statut (décidées par Magento), PDF, contact. */
export function QuoteActions({
  quoteId,
  incrementId,
  actions,
  hasPdf,
}: {
  quoteId: number;
  incrementId: string;
  actions: { code: string; label: string }[];
  hasPdf: boolean;
}) {
  const [state, formAction] = useActionState<QuoteFormState, FormData>(quoteAction, undefined);
  return (
    <>
      {(state?.error || state?.ok) && (
        <Notice tone={state.error ? "danger" : "success"}>
          <Icon name={state.error ? "alert-circle" : "check-circle"} size={16} className="mt-px shrink-0" />
          <span>{state.error ?? state.ok}</span>
        </Notice>
      )}
      {actions.length > 0 && (
        <form action={formAction} className="flex flex-col gap-2.5">
          <input type="hidden" name="id" value={quoteId} />
          {actions.map((a) => (
            <ActionButton key={a.code} code={a.code} label={a.label} />
          ))}
        </form>
      )}
      {hasPdf && (
        <a href={`/devis/pdf?id=${quoteId}`} className={`${btnSecondary} ${ROW}`} aria-label={`Télécharger le devis ${incrementId} (PDF)`}>
          <span className="flex items-center gap-2">
            <Icon name="download" size={16} />
            Télécharger le devis (PDF)
          </span>
          <Icon name="chevron-right" size={16} />
        </a>
      )}
      <Link href="/contact" className={`${btnSecondary} ${ROW}`}>
        <span className="flex items-center gap-2">
          <Icon name="mail" size={16} />
          Contacter MYCA
        </span>
        <Icon name="chevron-right" size={16} />
      </Link>
      {actions.some((a) => a.code === "commander") && (
        <p className="text-xs leading-4 text-fg-secondary">« Transformer en commande » remplace le contenu de votre panier par les articles du devis.</p>
      )}
    </>
  );
}
