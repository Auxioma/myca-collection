"use client";

import Link from "@/components/i18n/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { sendContact } from "@/app/actions/contact";
import type { FormState } from "@/lib/forms";
import { FormMessage } from "@/components/account/form-ui";
import { Icon } from "@/components/icon";
import { useDict } from "@/lib/i18n/client";

/** Sujets (valeur envoyée : la clé, traduite en français pour le service client par l'action). */
const SUBJECTS = ["order", "delivery", "return", "product", "passport", "account", "partner", "other"] as const;

const field =
  "min-h-12 w-full border border-line-strong bg-white px-3.5 text-[15px] text-fg placeholder:text-fg-muted transition-colors duration-150 hover:border-fg-secondary focus-visible:border-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy-900";
const label = "mb-2 block text-[12px] font-semibold tracking-[0.08em] text-fg uppercase";

function Submit() {
  const { pending } = useFormStatus();
  const c = useDict().contact;
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className="btn btn-accent w-full sm:w-auto disabled:opacity-60">
      <Icon name="send" size={16} />
      {pending ? c.sending : c.send}
    </button>
  );
}

export function ContactForm({ defaults }: { defaults?: { name?: string; email?: string } }) {
  const c = useDict().contact;
  const [state, action] = useActionState<FormState, FormData>(sendContact, undefined);
  const v = state?.values ?? {};
  // Après un envoi réussi, le formulaire repart vide (clé changée).
  const formKey = state?.ok ? "sent" : "form";

  return (
    <form key={formKey} action={action} className="flex flex-col gap-6" noValidate={false}>
      <div>
        <h2 className="type-display-m text-fg">{c.formTitle}</h2>
        <p className="type-small mt-2 text-fg-muted">{c.required}</p>
      </div>

      <FormMessage error={state?.error} ok={state?.ok} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-subject" className={label}>{c.subject}</label>
          <select id="contact-subject" name="subject" defaultValue={v.subject ?? ""} className={`${field} pe-8`}>
            <option value="">{c.chooseSubject}</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{c.subjects[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="contact-order" className={label}>{c.order}</label>
          <input id="contact-order" name="order" type="text" maxLength={40} autoComplete="off" placeholder={c.orderPlaceholder} defaultValue={v.order} className={field} />
        </div>
        <div>
          <label htmlFor="contact-name" className={label}>{c.name} <span className="text-danger">*</span></label>
          <input id="contact-name" name="name" type="text" required autoComplete="name" defaultValue={v.name ?? defaults?.name} className={field} />
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>{c.email} <span className="text-danger">*</span></label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" defaultValue={v.email ?? defaults?.email} className={field} />
        </div>
        <div>
          <label htmlFor="contact-telephone" className={label}>{c.phone}</label>
          <input id="contact-telephone" name="telephone" type="tel" autoComplete="tel" defaultValue={v.telephone} className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-comment" className={label}>{c.message} <span className="text-danger">*</span></label>
          <textarea
            id="contact-comment"
            name="comment"
            required
            rows={7}
            maxLength={5000}
            placeholder={c.messagePlaceholder}
            defaultValue={v.comment}
            className={`${field} py-3 leading-relaxed`}
          />
        </div>
        {/* Champ piège anti-robots, invisible et hors tabulation. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="contact-website">{c.honeypot}</label>
          <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Submit />
        <p className="type-small max-w-sm text-fg-muted">
          {c.privacyNote}{" "}
          <Link href="/confidentialite" className="link-underline text-fg">{c.privacyLink}</Link>
        </p>
      </div>
    </form>
  );
}
