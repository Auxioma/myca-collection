"use client";

import Link from "@/components/i18n/link";
import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icon";
import { claimPassport, releasePassport } from "@/app/actions/passport";
import type { FormState } from "@/lib/forms";
import type { OwnedPassport } from "@/lib/passport";
import { Badge, btnPrimary, card, cardTitle, field, fieldLabel, Notice } from "@/components/quote/myca-ui";

function Message({ state }: { state: FormState }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <div className="mb-3">
      <Notice tone={state.error ? "danger" : "success"}>
        <Icon name={state.error ? "alert-circle" : "check-circle"} size={16} className="mt-px shrink-0" />
        <span>{state.error ?? state.ok}</span>
      </Notice>
    </div>
  );
}

function AddButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={btnPrimary}>
      <Icon name="user-plus" size={16} />
      Ajouter
    </button>
  );
}

/** « Ajouter un passeport » : numéro imprimé sur l'étiquette (ou adresse du QR code). */
export function AddPassport({ initial }: { initial?: FormState }) {
  const [state, formAction] = useActionState<FormState, FormData>(claimPassport, initial);
  const id = useId();
  return (
    <section className={`${card} p-4`} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={cardTitle}>
        <Icon name="qr" size={18} />
        Ajouter un passeport
      </h2>
      <Message state={state} />
      <form action={formAction} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={`${id}-code`} className={fieldLabel}>Numéro de passeport (étiquette du vêtement)</label>
          <input id={`${id}-code`} name="code" type="text" required autoComplete="off" className={field} placeholder="MYCA-XXXX-XXXX-XXXX-XXXX-XXXX" defaultValue={state?.error ? state.values?.code : undefined} key={state?.ok ?? "form"} />
        </div>
        <AddButton />
      </form>
      <p className="mt-2 text-xs leading-4 text-fg-secondary">Vous pouvez aussi scanner le QR code de l’étiquette, puis choisir « Ajouter à mes passeports ».</p>
    </section>
  );
}

function ReleaseButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex min-h-11 items-center text-xs leading-4 text-fg-secondary hover:text-fg md:min-h-0">
      Retirer de ma liste
    </button>
  );
}

/** « Mes passeports » : cartes avec lien vers la page publique et retrait de la liste. */
export function PassportList({ passports }: { passports: OwnedPassport[] }) {
  const [state, formAction] = useActionState<FormState, FormData>(releasePassport, undefined);
  return (
    <section className={`${card} p-4`} aria-labelledby="myca-passport-list">
      <h2 id="myca-passport-list" className={cardTitle}>
        <Icon name="book" size={18} />
        Mes passeports
      </h2>
      <Message state={state} />
      {passports.length ? (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {passports.map((p) => (
            <li key={p.id} className="flex gap-3 rounded-lg border border-line p-3">
              {p.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image_url} alt="" className="size-16 shrink-0 object-contain" width={64} height={64} loading="lazy" />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-[13px] leading-[18px] font-semibold text-fg">{p.title}</span>
                <span className="text-xs leading-4 [overflow-wrap:anywhere] text-fg-secondary">{p.lot_label}</span>
                <Badge tone={p.active ? "success" : "danger"} className="self-start">{p.status_label}</Badge>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <Link href={`/passeport/${p.token}`} className="inline-flex min-h-11 items-center gap-1 text-xs leading-4 font-semibold text-fg underline md:min-h-0">
                    Voir le passeport<span className="sr-only"> {p.title}</span>
                  </Link>
                  <form action={formAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <ReleaseButton />
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] leading-[18px] text-fg-secondary">Aucun passeport enregistré. Ajoutez celui de vos vêtements MYCA avec le numéro ou le QR code de leur étiquette.</p>
      )}
    </section>
  );
}
