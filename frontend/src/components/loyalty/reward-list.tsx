"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icon";
import { redeemPoints } from "@/app/actions/loyalty";
import type { FormState } from "@/lib/forms";
import type { LoyaltyProgram } from "@/lib/loyalty";
import { btnPrimary, btnSecondary, Notice } from "@/components/quote/myca-ui";

function RedeemButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${btnPrimary} w-full whitespace-normal!`}>
      Utiliser maintenant
    </button>
  );
}

/** « Mes récompenses disponibles » : paliers, bouton « Utiliser maintenant » si le palier est atteint. */
export function RewardList({ rewards }: { rewards: LoyaltyProgram["rewards"] }) {
  const [state, formAction] = useActionState<FormState, FormData>(redeemPoints, undefined);
  return (
    <>
      {(state?.error || state?.ok) && (
        <div className="mb-3">
          <Notice tone={state.error ? "danger" : "success"}>
            <Icon name={state.error ? "alert-circle" : "check-circle"} size={16} className="mt-px shrink-0" />
            <span>{state.error ?? state.ok}</span>
          </Notice>
        </div>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {rewards.map((r) => (
          <li key={r.points} className={`flex flex-col gap-2 rounded-lg border p-3.5 ${r.usable ? "border-gold-500 bg-gold-100" : "border-line"}`}>
            <span className="text-[26px] leading-8 font-bold text-fg">{r.amount_label}</span>
            <span className="text-xs leading-4 text-fg-secondary">Bon d’achat fidélité · {r.points_label}</span>
            {r.usable ? (
              <form action={formAction} className="mt-auto">
                <input type="hidden" name="points" value={r.points} />
                <RedeemButton />
              </form>
            ) : (
              <span className={`${btnSecondary} mt-auto w-full cursor-default border-transparent! bg-surface-subtle! text-fg-secondary! whitespace-normal!`} aria-disabled="true">
                {r.missing_label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
