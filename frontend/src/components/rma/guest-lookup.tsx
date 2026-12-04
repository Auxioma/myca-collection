"use client";

import { useActionState } from "react";
import { findGuestOrder } from "@/app/actions/rma";
import { Field, FormMessage, SubmitButton } from "@/components/account/form-ui";
import type { FormState } from "@/lib/forms";

/** Client sans compte : retrouver sa commande (référence, nom de facturation, e-mail), comme « Suivre ma commande ». */
export function GuestLookupForm() {
  const [state, action] = useActionState<FormState, FormData>(findGuestOrder, undefined);
  const v = state?.values ?? {};
  return (
    <form action={action} className="flex flex-col gap-4" noValidate={false}>
      <FormMessage error={state?.error} />
      <Field label="N° de commande" name="order_number" required autoComplete="off" defaultValue={v.order_number} />
      <Field label="Nom de facturation" name="lastname" required autoComplete="family-name" defaultValue={v.lastname} />
      <Field label="E-mail" name="email" type="email" required autoComplete="email" defaultValue={v.email} />
      <SubmitButton pendingLabel="Recherche…" className="self-start">Retrouver ma commande</SubmitButton>
    </form>
  );
}
