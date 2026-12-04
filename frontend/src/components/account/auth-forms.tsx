"use client";

import Link from "@/components/i18n/link";
import { useActionState } from "react";
import { forgotPassword, login, register, resetPassword } from "@/app/actions/auth";
import { Checkbox, Field, FormMessage, PasswordField, SubmitButton } from "./form-ui";
import { AuthCardTitle, SecureNote } from "./auth-ui";

/** Bouton d'envoi au style du site public (SubmitButton est partagé avec les espaces client et partenaire). */
const submitClass = "mt-1 min-h-12 w-full rounded-none! text-xs! tracking-[0.14em] uppercase transition-colors hover:bg-red-700 hover:brightness-100!";

const PASSWORD_HINT = "8 caractères minimum, avec au moins 3 types : minuscules, majuscules, chiffres, caractères spéciaux.";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="flex h-full flex-col gap-5 border-t-2 border-fg pt-8">
      <AuthCardTitle icon="user" title="Déjà client ?" text="Connectez-vous avec votre adresse e-mail." />
      {notice && !state && <FormMessage ok={notice} />}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="username" placeholder="vous@exemple.com" required defaultValue={state?.values?.email} />
      <PasswordField
        label="Mot de passe"
        name="password"
        autoComplete="current-password"
        required
        aside={
          <Link href="/customer/account/forgotpassword" className="text-[13px] font-semibold text-fg underline underline-offset-4 hover:text-accent-text">
            Mot de passe oublié ?
          </Link>
        }
      />
      <SubmitButton pendingLabel="Connexion…" className={submitClass}>Se connecter</SubmitButton>
      <FormMessage error={state?.error} />
      <div className="mt-auto pt-4">
        <SecureNote />
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, undefined);
  const v = state?.values ?? {};
  return (
    <form action={action} className="flex flex-col gap-5 border-t-2 border-fg pt-8">
      <AuthCardTitle icon="user-plus" title="Vos informations" text="Les champs marqués d’un astérisque sont obligatoires." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" name="firstname" autoComplete="given-name" required defaultValue={v.firstname} />
        <Field label="Nom" name="lastname" autoComplete="family-name" required defaultValue={v.lastname} />
      </div>
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required defaultValue={v.email} />
      <PasswordField label="Mot de passe" name="password" autoComplete="new-password" required minLength={8} hint={PASSWORD_HINT} />
      <PasswordField label="Confirmation du mot de passe" name="password_confirmation" autoComplete="new-password" required minLength={8} />
      <Checkbox name="is_subscribed" label="Je souhaite recevoir la newsletter MYCA (désinscription à tout moment)." />
      <SubmitButton pendingLabel="Création…" className={submitClass}>Créer mon compte</SubmitButton>
      <FormMessage error={state?.error} />
      <p className="text-center text-sm text-fg-secondary">
        Déjà client ?{" "}
        <Link href="/customer/account/login" className="font-semibold text-fg underline underline-offset-4 hover:text-accent-text">
          Se connecter
        </Link>
      </p>
      <SecureNote />
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-5 border-t-2 border-fg pt-8">
      <AuthCardTitle icon="mail" title="Mot de passe oublié" text="Indiquez l’adresse e-mail de votre compte." />
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required defaultValue={state?.values?.email} />
      <SubmitButton pendingLabel="Envoi…" className={submitClass}>Recevoir le lien</SubmitButton>
      <FormMessage error={state?.error} ok={state?.ok} />
      <Link href="/customer/account/login" className="text-center text-sm font-semibold text-fg underline underline-offset-4 hover:text-accent-text">
        Retour à la connexion
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ token, email }: { token: string; email?: string }) {
  const [state, action] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-5 border-t-2 border-fg pt-8">
      <AuthCardTitle icon="lock" title="Nouveau mot de passe" text="Choisissez le mot de passe de votre compte." />
      <input type="hidden" name="token" value={token} />
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="username" required defaultValue={state?.values?.email ?? email} />
      <PasswordField label="Nouveau mot de passe" name="password" autoComplete="new-password" required minLength={8} hint={PASSWORD_HINT} />
      <PasswordField label="Confirmation" name="password_confirmation" autoComplete="new-password" required minLength={8} />
      <SubmitButton pendingLabel="Enregistrement…" className={submitClass}>Enregistrer</SubmitButton>
      <FormMessage error={state?.error} />
    </form>
  );
}
