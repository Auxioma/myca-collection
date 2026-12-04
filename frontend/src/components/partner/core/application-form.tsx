"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitPartnerApplication } from "@/app/actions/partner-core";
import { FormMessage, SubmitButton } from "@/components/account/form-ui";
import type { ApplicationForm as Options } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { field, fieldLabel } from "./ui";

type Input = { name: string; label: string; required?: boolean; autoComplete: string; type?: string; wide?: boolean; extra?: React.InputHTMLAttributes<HTMLInputElement> };

const GROUPS: { title: string; fields: Input[] }[] = [
  {
    title: "Votre entreprise",
    fields: [
      { name: "company_name", label: "Raison sociale", required: true, autoComplete: "organization" },
      { name: "siret", label: "SIRET", required: true, autoComplete: "off", extra: { inputMode: "numeric", placeholder: "123 456 789 00045" } },
      { name: "vat_id", label: "N° de TVA intracommunautaire", autoComplete: "off", extra: { placeholder: "FR12 123456789" } },
      { name: "country_id", label: "Pays", required: true, autoComplete: "country", type: "select" },
    ],
  },
  {
    title: "Votre contact",
    fields: [
      { name: "contact_name", label: "Nom du contact", required: true, autoComplete: "name" },
      { name: "email", label: "E-mail professionnel", required: true, autoComplete: "email", type: "email" },
      { name: "phone", label: "Téléphone", required: true, autoComplete: "tel", type: "tel" },
    ],
  },
  {
    title: "Votre boutique",
    fields: [
      { name: "website", label: "Site web / boutique en ligne", autoComplete: "url", wide: true },
      { name: "street", label: "Adresse de la boutique", autoComplete: "street-address", wide: true },
      { name: "postcode", label: "Code postal", autoComplete: "postal-code" },
      { name: "city", label: "Ville", autoComplete: "address-level2" },
    ],
  },
];

const group = "rounded-lg border border-line bg-surface-subtle/50 p-4 md:p-5";
const legend = "float-left mb-3 flex w-full items-center gap-2 text-base leading-6 font-semibold text-navy-900";
const num = "flex size-6 items-center justify-center rounded-full bg-navy-900 text-xs text-white";

/** Formulaire de candidature P17 : saisie conservée en cas d'erreur, message de confirmation après envoi. */
export function ApplicationForm({ options }: { options: Options }) {
  const [state, action] = useActionState(submitPartnerApplication, undefined);
  const v = (k: string, d = "") => state?.values?.[k] ?? d;

  if (state?.ok) {
    return (
      <div className="flex flex-col gap-3">
        <FormMessage ok={state.ok} />
        <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text underline">Retour à l’accueil</Link>
      </div>
    );
  }

  return (
    // key : réinitialise les valeurs par défaut après une erreur (saisie réaffichée)
    <form action={action} className="flex flex-col gap-4" key={JSON.stringify(state?.values ?? {})}>
      <FormMessage error={state?.error} />
      <div className="hidden" aria-hidden="true">
        <label htmlFor="bp-company-website">Ne pas remplir</label>
        <input id="bp-company-website" type="text" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      {GROUPS.map((g, gi) => (
        <fieldset key={g.title} className={group}>
          <legend className={legend}><span className={num}>{gi + 1}</span>{g.title}</legend>
          <div className="clear-both grid gap-3 md:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.name} className={f.wide ? "md:col-span-2" : ""}>
                <label htmlFor={`bp-${f.name}`} className={fieldLabel}>{f.label}{f.required ? " *" : ""}</label>
                {f.type === "select" ? (
                  <select id={`bp-${f.name}`} name={f.name} className={field} required autoComplete={f.autoComplete} defaultValue={v(f.name, options.default_country)}>
                    {options.countries.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
                  </select>
                ) : (
                  <input
                    id={`bp-${f.name}`}
                    name={f.name}
                    type={f.type ?? "text"}
                    className={field}
                    autoComplete={f.autoComplete}
                    required={f.required}
                    maxLength={255}
                    defaultValue={v(f.name)}
                    {...f.extra}
                  />
                )}
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset className={group}>
        <legend className={legend}><span className={num}>4</span>Votre projet</legend>
        <div className="clear-both grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="bp-sales-mode" className={fieldLabel}>Mode souhaité *</label>
            <select id="bp-sales-mode" name="sales_mode" className={field} required defaultValue={v("sales_mode")}>
              <option value="">Choisir…</option>
              {options.sales_modes.map((m) => <option key={m.code} value={m.code}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="bp-volume" className={fieldLabel}>Volume annuel estimé</label>
            <select id="bp-volume" name="annual_volume" className={field} defaultValue={v("annual_volume")}>
              <option value="">Je ne sais pas encore</option>
              {options.volumes.map((m) => <option key={m.code} value={m.code}>{m.label}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="bp-message" className={fieldLabel}>Présentez votre boutique (facultatif)</label>
            <textarea id="bp-message" name="message" rows={4} maxLength={2000} className={field} defaultValue={v("message")} />
          </div>
        </div>
      </fieldset>
      <label className="flex min-h-11 items-start gap-2 text-[13px] leading-[18px] text-fg">
        <input type="checkbox" name="terms" value="1" required className="mt-0.5 size-4 shrink-0 rounded-sm accent-accent" />
        <span>
          J’accepte les{" "}
          {options.terms_url ? (
            <a href={options.terms_url} target="_blank" rel="noopener" className="underline hover:text-accent">conditions de vente professionnelles (B2B)</a>
          ) : (
            "conditions de vente professionnelles (B2B)"
          )}{" "}
          *
        </span>
      </label>
      <label className="flex min-h-11 items-start gap-2 text-[13px] leading-[18px] text-fg">
        <input type="checkbox" name="contact_consent" value="1" required className="mt-0.5 size-4 shrink-0 rounded-sm accent-accent" />
        <span>J’accepte d’être recontacté par l’équipe MYCA *</span>
      </label>
      <SubmitButton pendingLabel="Envoi…" className="mt-1 min-h-12 self-stretch px-8 text-base sm:self-start">
        <PIcon name="send" size={16} />Envoyer ma candidature
      </SubmitButton>
      <p className="text-xs leading-4 text-fg-secondary">
        Chaque candidature est vérifiée (identifiants, activité) avant activation du compte par l’administration MYCA.
      </p>
    </form>
  );
}
