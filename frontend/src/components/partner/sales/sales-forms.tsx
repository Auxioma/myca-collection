"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { declareSale, saveSalePrices } from "@/app/actions/partner-sales";
import type { MarginModel } from "@/lib/partner-sales";
import { FormMessage } from "@/components/account/form-ui";
import { btnPrimary, btnSecondary, bodyS, caption, field } from "./ui";

function Submit({ className, children }: { className: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending}>
      {pending ? "Enregistrement…" : children}
    </button>
  );
}

/** « Déclarer le prix de vente HT » d'une commande (une ligne du détail des ventes). */
export function DeclareSaleForm({ orderId, incrementId, value }: { orderId: number; incrementId: string; value: string }) {
  const [state, action] = useActionState(declareSale, undefined);
  const errorId = `myca-declare-${orderId}-msg`;
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input type="hidden" name="order_id" value={orderId} />
        <input
          type="text"
          inputMode="decimal"
          name="amount"
          className={`${field} w-28`}
          defaultValue={state?.values?.amount ?? value}
          key={state?.ok ? `ok-${value}` : "edit"}
          aria-label={`Prix de vente HT de la commande ${incrementId}`}
          aria-invalid={state?.error ? true : undefined}
          aria-describedby={state ? errorId : undefined}
        />
        <Submit className={btnSecondary}>Enregistrer</Submit>
      </div>
      {state && (
        <p id={errorId} role={state.error ? "alert" : "status"} className={`${caption} ${state.error ? "text-danger" : "text-success"}`}>
          {state.error ?? state.ok}
        </p>
      )}
    </form>
  );
}

/** « Mes prix de vente » : grille HT par modèle, modifiable par le titulaire seulement. */
export function SalePricesForm({ models, isOwner }: { models: MarginModel[]; isOwner: boolean }) {
  const [state, action] = useActionState(saveSalePrices, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <FormMessage error={state?.error} ok={state?.ok} />
      <ul className="grid gap-x-6 gap-y-3 md:grid-cols-2">
        {models.map((m) => (
          <li key={m.product_id} className="flex items-center justify-between gap-3">
            <label htmlFor={`myca-price-${m.product_id}`} className={`${bodyS} text-fg`}>{m.name}</label>
            <span className="flex shrink-0 items-center gap-1.5">
              <input
                id={`myca-price-${m.product_id}`}
                type="text"
                inputMode="decimal"
                name={`price[${m.product_id}]`}
                className={`${field} w-28 text-right`}
                defaultValue={state?.error ? (state.values?.[m.product_id] ?? m.price) : m.price}
                key={state?.ok ? `ok-${m.price}` : "edit"}
                disabled={!isOwner}
              />
              <span className={`${caption} text-fg-secondary`}>€ HT</span>
            </span>
          </li>
        ))}
      </ul>
      {isOwner ? (
        <Submit className={`${btnPrimary} self-start`}>Enregistrer mes prix</Submit>
      ) : (
        <p className={`${caption} text-fg-secondary`}>Seul le titulaire du compte boutique peut modifier les prix de vente.</p>
      )}
    </form>
  );
}
