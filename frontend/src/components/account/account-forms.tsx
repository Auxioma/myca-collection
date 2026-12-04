"use client";

import Link from "@/components/i18n/link";
import { useActionState } from "react";
import { changeEmail, changePassword, saveAddress, setNewsletter, updateProfile } from "@/app/actions/account";
import type { Address, Country } from "@/lib/account";
import { Checkbox, Field, FormMessage, PasswordField, SubmitButton, fieldClass, labelClass } from "./form-ui";

const box = "flex flex-col gap-4 rounded-lg border border-line bg-white p-4 shadow-card md:p-5";
const heading = "text-[15px] leading-5 font-semibold";

export function ProfileForm({ firstname, lastname }: { firstname: string; lastname: string }) {
  const [state, action] = useActionState(updateProfile, undefined);
  const v = state?.values ?? { firstname, lastname };
  return (
    <form action={action} className={box}>
      <h2 className={heading}>Mes informations</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" name="firstname" autoComplete="given-name" required defaultValue={v.firstname} />
        <Field label="Nom" name="lastname" autoComplete="family-name" required defaultValue={v.lastname} />
      </div>
      <FormMessage error={state?.error} ok={state?.ok} />
      <SubmitButton pendingLabel="Enregistrement…" className="self-start">Enregistrer</SubmitButton>
    </form>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [state, action] = useActionState(changeEmail, undefined);
  return (
    <form action={action} className={box}>
      <h2 className={heading}>Adresse e-mail</h2>
      <Field label="Nouvelle adresse e-mail" name="email" type="email" autoComplete="email" required defaultValue={state?.values?.email ?? email} />
      <PasswordField label="Mot de passe actuel" name="password" autoComplete="current-password" required />
      <FormMessage error={state?.error} ok={state?.ok} />
      <SubmitButton pendingLabel="Enregistrement…" variant="outline" className="self-start">Changer d’adresse</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  return (
    <form action={action} className={box}>
      <h2 className={heading}>Mot de passe</h2>
      <PasswordField label="Mot de passe actuel" name="current_password" autoComplete="current-password" required />
      <PasswordField
        label="Nouveau mot de passe"
        name="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="8 caractères minimum, avec au moins 3 types : minuscules, majuscules, chiffres, caractères spéciaux."
      />
      <PasswordField label="Confirmation" name="password_confirmation" autoComplete="new-password" required minLength={8} />
      <FormMessage error={state?.error} ok={state?.ok} />
      <SubmitButton pendingLabel="Enregistrement…" variant="outline" className="self-start">Changer de mot de passe</SubmitButton>
    </form>
  );
}

export function NewsletterForm({ subscribed }: { subscribed: boolean }) {
  const [state, action] = useActionState(setNewsletter, undefined);
  return (
    <form action={action} className={box}>
      <h2 className={heading}>Newsletter</h2>
      <Checkbox
        name="is_subscribed"
        defaultChecked={subscribed}
        label="Je souhaite recevoir la newsletter MYCA : nouvelles collections, offres et invitations."
      />
      <p className="text-xs text-fg-muted">Consentement révocable à tout moment, depuis cette page ou le lien de chaque e-mail.</p>
      <FormMessage error={state?.error} ok={state?.ok} />
      <SubmitButton pendingLabel="Enregistrement…" className="self-start">Enregistrer</SubmitButton>
    </form>
  );
}

export function AddressForm({ address, countries }: { address?: Address; countries: Country[] }) {
  const [state, action] = useActionState(saveAddress, undefined);
  const v = state?.values ?? {
    firstname: address?.firstname ?? "",
    lastname: address?.lastname ?? "",
    company: address?.company ?? "",
    street1: address?.street[0] ?? "",
    street2: address?.street.slice(1).join(" ") ?? "",
    postcode: address?.postcode ?? "",
    city: address?.city ?? "",
    country_code: address?.country_code ?? "FR",
    telephone: address?.telephone ?? "",
  };
  return (
    <form action={action} className={box}>
      {address && <input type="hidden" name="id" value={address.id} />}
      <p className="text-xs text-fg-secondary">Les champs marqués d’un astérisque sont obligatoires.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" name="firstname" autoComplete="given-name" required defaultValue={v.firstname} />
        <Field label="Nom" name="lastname" autoComplete="family-name" required defaultValue={v.lastname} />
      </div>
      <Field label="Société" name="company" autoComplete="organization" defaultValue={v.company} />
      <Field label="Adresse" name="street1" autoComplete="address-line1" required defaultValue={v.street1} />
      <Field label="Complément d’adresse" name="street2" autoComplete="address-line2" defaultValue={v.street2} />
      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <Field label="Code postal" name="postcode" autoComplete="postal-code" required defaultValue={v.postcode} />
        <Field label="Ville" name="city" autoComplete="address-level2" required defaultValue={v.city} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="country_code" className={labelClass}>Pays<span className="text-danger"> *</span></label>
          <select id="country_code" name="country_code" autoComplete="country" defaultValue={v.country_code} className={fieldClass} required>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <Field label="Téléphone" name="telephone" type="tel" autoComplete="tel" required defaultValue={v.telephone} />
      </div>
      <div className="flex flex-col">
        <Checkbox name="default_shipping" defaultChecked={address?.default_shipping} label="Adresse de livraison par défaut" />
        <Checkbox name="default_billing" defaultChecked={address?.default_billing} label="Adresse de facturation par défaut" />
      </div>
      <FormMessage error={state?.error} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton pendingLabel="Enregistrement…">Enregistrer l’adresse</SubmitButton>
        <Link href="/customer/address" className="inline-flex min-h-11 items-center rounded-md border border-line-strong px-5 text-sm font-semibold hover:border-fg">
          Annuler
        </Link>
      </div>
    </form>
  );
}
