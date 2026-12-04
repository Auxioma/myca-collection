"use client";

import { useActionState, useState } from "react";
import { updatePartnerProfile } from "@/app/actions/partner-core";
import { FormMessage, SubmitButton } from "@/components/account/form-ui";
import type { Profile } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { Switch } from "./switch";
import { Badge, card, field, fieldLabel, Notice } from "./ui";

/** M25 — formulaire du profil boutique. Champs désactivés pour un collaborateur ; le rôle est revérifié par Magento. */
export function ProfileForm({ profile: p }: { profile: Profile }) {
  const [state, action] = useActionState(updatePartnerProfile, undefined);
  const v = (k: keyof Profile & string) => state?.values?.[k] ?? String(p[k] ?? "");
  const on = (k: string, fallback: boolean) => (state?.values?.[k] !== undefined ? state.values[k] === "1" : fallback);
  const [length, setLength] = useState(p.description.length);
  const ro = !p.can_edit;
  const title = "mb-0 flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg";

  return (
    <form action={action} className="flex flex-col gap-4">
      {ro && <Notice>Seul le titulaire du compte peut modifier le profil de la boutique.</Notice>}
      <FormMessage error={state?.error} ok={state?.ok} />

      <div className="grid gap-4 xl:grid-cols-3">
        <section className={`${card} flex flex-col gap-3`} aria-labelledby="partner-profile-general">
          <h2 id="partner-profile-general" className={title}><PIcon name="store" className="text-accent-text" />Informations de la boutique</h2>
          <div>
            <label htmlFor="partner-company-name" className={fieldLabel}>Nom de la boutique *</label>
            <input id="partner-company-name" name="company_name" className={field} required maxLength={255} defaultValue={v("company_name")} disabled={ro} />
          </div>
          <div>
            <label htmlFor="partner-code" className={fieldLabel}>N° de partenaire MYCA</label>
            <input id="partner-code" className={field} defaultValue={p.code} disabled aria-describedby="partner-code-help" />
            <p id="partner-code-help" className="mt-1 text-xs leading-4 text-fg-muted">Identifiant contrôlé par MYCA</p>
          </div>
          <dl className="flex flex-col gap-2 text-[13px] leading-[18px]">
            <div className="flex items-center justify-between"><dt className="text-fg-secondary">Statut du compte</dt><dd><Badge badge={p.status} /></dd></div>
            <div className="flex items-center justify-between"><dt className="text-fg-secondary">Type de partenariat</dt><dd><Badge badge={p.partnership} /></dd></div>
          </dl>
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-xs leading-4 font-semibold text-fg">Modes de vente (définis par MYCA)</legend>
            {p.sales_modes.map((m) => (
              <label key={m.code} className="flex items-center gap-2 text-[13px] leading-[18px] text-fg">
                <input type="checkbox" className="size-4 rounded-sm accent-accent" disabled defaultChecked={m.enabled} />
                {m.label}
              </label>
            ))}
          </fieldset>
        </section>

        <section className={`${card} flex flex-col gap-3`} aria-labelledby="partner-profile-logo">
          <h2 id="partner-profile-logo" className={title}><PIcon name="file" className="text-accent-text" />Logo &amp; identité</h2>
          <div className="flex items-center gap-4">
            <span className="flex size-[120px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-subtle text-fg-muted">
              {p.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.logo_url} alt={`Logo de ${p.company_name}`} className="size-full object-cover" width={120} height={120} />
              ) : (
                <PIcon name="store" size={40} />
              )}
            </span>
            <p className="text-xs leading-4 text-fg-secondary">
              Pour changer de logo ou de bannière, envoyez vos fichiers au Service Partenaire : l’équipe MYCA les valide avant publication.
            </p>
          </div>
        </section>

        <section className={`${card} flex flex-col gap-3`} aria-labelledby="partner-profile-address">
          <h2 id="partner-profile-address" className={title}><PIcon name="map-pin" className="text-accent-text" />Coordonnées &amp; localisation</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="partner-street" className={fieldLabel}>Adresse</label>
              <input id="partner-street" name="street" autoComplete="street-address" maxLength={255} className={field} defaultValue={v("street")} disabled={ro} />
            </div>
            <div>
              <label htmlFor="partner-postcode" className={fieldLabel}>Code postal</label>
              <input id="partner-postcode" name="postcode" autoComplete="postal-code" maxLength={16} className={field} defaultValue={v("postcode")} disabled={ro} />
            </div>
            <div>
              <label htmlFor="partner-city" className={fieldLabel}>Ville</label>
              <input id="partner-city" name="city" autoComplete="address-level2" maxLength={128} className={field} defaultValue={v("city")} disabled={ro} />
            </div>
            <div>
              <label htmlFor="partner-country" className={fieldLabel}>Pays</label>
              <select id="partner-country" name="country_id" className={field} defaultValue={v("country_id")} disabled={ro}>
                <option value="">Choisir…</option>
                {p.countries.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="partner-phone" className={fieldLabel}>Téléphone</label>
              <input id="partner-phone" name="phone" type="tel" autoComplete="tel" maxLength={32} className={field} defaultValue={v("phone")} disabled={ro} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="partner-email" className={fieldLabel}>E-mail de la boutique</label>
              <input id="partner-email" name="email" type="email" autoComplete="email" maxLength={255} className={field} defaultValue={v("email")} disabled={ro} />
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <section className={`${card} flex flex-col gap-3`} aria-labelledby="partner-profile-presentation">
          <h2 id="partner-profile-presentation" className={title}><PIcon name="file" className="text-accent-text" />Présentation de la boutique</h2>
          <label htmlFor="partner-description" className="sr-only">Présentation de la boutique</label>
          <textarea
            id="partner-description"
            name="description"
            rows={6}
            maxLength={p.description_max}
            className={field}
            aria-describedby="partner-description-count"
            defaultValue={v("description")}
            onChange={(e) => setLength(e.target.value.length)}
            disabled={ro}
          />
          <p id="partner-description-count" className="text-right text-xs leading-4 text-fg-muted" aria-live="polite">
            {length} / {p.description_max} caractères
          </p>
        </section>

        <section className={`${card} flex flex-col gap-3`} aria-labelledby="partner-profile-commercial">
          <h2 id="partner-profile-commercial" className={title}><PIcon name="cart" className="text-accent-text" />Informations commerciales</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="partner-opening" className={fieldLabel}>Date d’ouverture</label>
              <input id="partner-opening" name="opening_date" type="date" className={field} defaultValue={v("opening_date")} disabled={ro} />
            </div>
            <div>
              <label htmlFor="partner-siret" className={fieldLabel}>SIRET / N° TVA</label>
              <input id="partner-siret" className={field} defaultValue={p.siret_vat} disabled aria-describedby="partner-siret-help" />
              <p id="partner-siret-help" className="mt-1 text-xs leading-4 text-fg-muted">Vérifié par MYCA avant activation</p>
            </div>
          </div>
          <label className="flex min-h-11 items-start gap-2 text-[13px] leading-[18px] text-fg">
            <input type="checkbox" name="show_in_directory" value="1" className="mt-0.5 size-4 rounded-sm accent-accent" defaultChecked={on("show_in_directory", p.show_in_directory)} disabled={ro} />
            Afficher ma boutique sur le site MYCA (annuaire des partenaires)
          </label>
        </section>

        <section className={`${card} flex flex-col lg:col-span-2 2xl:col-span-1`} aria-labelledby="partner-profile-settings">
          <h2 id="partner-profile-settings" className={`${title} mb-3`}><PIcon name="settings" className="text-accent-text" />Paramètres de la boutique</h2>
          {p.switches.map((s) => <Switch key={s.code} name={s.code} label={s.label} checked={on(s.code, s.enabled)} disabled={ro} />)}
        </section>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className={`${card} flex flex-1 items-center gap-4 !py-3`}>
          <span className="text-[13px] leading-[18px] text-fg" id="partner-profile-completion">Profil complété</span>
          <span className="h-2 flex-1 overflow-hidden rounded-pill bg-gray-200" role="progressbar" aria-labelledby="partner-profile-completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.completion}>
            <span className="block h-full rounded-pill bg-green-600" style={{ width: `${p.completion}%` }} />
          </span>
          <span className="text-[13px] leading-[18px] font-semibold text-fg">{p.completion} %</span>
        </div>
        {p.can_edit && (
          <SubmitButton pendingLabel="Enregistrement…">
            <PIcon name="check" size={16} />Enregistrer les modifications
          </SubmitButton>
        )}
      </div>
    </form>
  );
}
