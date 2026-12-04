"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { sendContact } from "@/app/actions/contact";
import type { FormState } from "@/lib/forms";
import { FormMessage } from "@/components/account/form-ui";
import { Icon } from "@/components/icon";

const SUBJECTS = [
  "Ma commande",
  "Livraison",
  "Retour ou échange",
  "Produit, taille ou entretien",
  "Passeport du vêtement",
  "Mon compte",
  "Boutique partenaire",
  "Autre demande",
];

const field =
  "min-h-12 w-full border border-line-strong bg-white px-3.5 text-[15px] text-fg placeholder:text-fg-muted transition-colors duration-150 hover:border-fg-secondary focus-visible:border-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy-900";
const label = "mb-2 block text-[12px] font-semibold tracking-[0.08em] text-fg uppercase";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className="btn btn-accent w-full sm:w-auto disabled:opacity-60">
      <Icon name="send" size={16} />
      {pending ? "Envoi…" : "Envoyer mon message"}
    </button>
  );
}

export function ContactForm({ defaults }: { defaults?: { name?: string; email?: string } }) {
  const [state, action] = useActionState<FormState, FormData>(sendContact, undefined);
  const v = state?.values ?? {};
  // Après un envoi réussi, le formulaire repart vide (clé changée).
  const formKey = state?.ok ? "sent" : "form";

  return (
    <form key={formKey} action={action} className="flex flex-col gap-6" noValidate={false}>
      <div>
        <h2 className="type-display-m text-fg">Écrivez-nous</h2>
        <p className="type-small mt-2 text-fg-muted">Les champs marqués d’un * sont obligatoires.</p>
      </div>

      <FormMessage error={state?.error} ok={state?.ok} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-subject" className={label}>Sujet</label>
          <select id="contact-subject" name="subject" defaultValue={v.subject ?? ""} className={`${field} pe-8`}>
            <option value="">Choisir un sujet…</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="contact-order" className={label}>N° de commande (si concerné)</label>
          <input id="contact-order" name="order" type="text" maxLength={40} autoComplete="off" placeholder="Ex. : 000000123" defaultValue={v.order} className={field} />
        </div>
        <div>
          <label htmlFor="contact-name" className={label}>Nom <span className="text-danger">*</span></label>
          <input id="contact-name" name="name" type="text" required autoComplete="name" defaultValue={v.name ?? defaults?.name} className={field} />
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>Adresse e-mail <span className="text-danger">*</span></label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" defaultValue={v.email ?? defaults?.email} className={field} />
        </div>
        <div>
          <label htmlFor="contact-telephone" className={label}>Téléphone</label>
          <input id="contact-telephone" name="telephone" type="tel" autoComplete="tel" defaultValue={v.telephone} className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-comment" className={label}>Votre message <span className="text-danger">*</span></label>
          <textarea
            id="contact-comment"
            name="comment"
            required
            rows={7}
            maxLength={5000}
            placeholder="Décrivez votre demande : modèle, taille, couleur…"
            defaultValue={v.comment}
            className={`${field} py-3 leading-relaxed`}
          />
        </div>
        {/* Champ piège anti-robots, invisible et hors tabulation. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="contact-website">Site web</label>
          <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Submit />
        <p className="type-small max-w-sm text-fg-muted">
          Vos données servent uniquement à traiter votre demande.{" "}
          <Link href="/confidentialite" className="link-underline text-fg">Politique de confidentialité</Link>
        </p>
      </div>
    </form>
  );
}
