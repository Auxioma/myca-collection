"use client";

import { useId } from "react";
import type { AddressInput } from "@/app/actions/checkout";
import type { Country } from "@/lib/account";
import { field, label as labelClass } from "./ui";

export type AddressDefaults = Partial<{
  firstname: string;
  lastname: string;
  company: string | null;
  street: string[];
  city: string;
  postcode: string | null;
  country_code: string;
  telephone: string | null;
}>;

function Input({
  label,
  name,
  required,
  className = "",
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      <input id={id} name={name} required={required} className={field} {...input} />
    </div>
  );
}

/**
 * Champs d'adresse (livraison ou facturation), non contrôlés : lus avec readAddress(FormData).
 * `prefix` distingue deux adresses dans un même formulaire.
 */
export function AddressFields({
  countries,
  defaults = {},
  prefix = "",
  section,
  saveOption = false,
}: {
  countries: Country[];
  defaults?: AddressDefaults;
  prefix?: string;
  /** Jeton autocomplete « shipping » ou « billing ». */
  section: "shipping" | "billing";
  saveOption?: boolean;
}) {
  const countryId = useId();
  const ac = (token: string) => `${section} ${token}`;
  return (
    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
      <Input label="Prénom" name={`${prefix}firstname`} autoComplete={ac("given-name")} required defaultValue={defaults.firstname ?? ""} />
      <Input label="Nom" name={`${prefix}lastname`} autoComplete={ac("family-name")} required defaultValue={defaults.lastname ?? ""} />
      <Input label="Société" name={`${prefix}company`} autoComplete={ac("organization")} defaultValue={defaults.company ?? ""} className="sm:col-span-2" />
      <Input label="Adresse" name={`${prefix}street1`} autoComplete={ac("address-line1")} required defaultValue={defaults.street?.[0] ?? ""} className="sm:col-span-2" />
      <Input
        label="Complément d’adresse"
        name={`${prefix}street2`}
        autoComplete={ac("address-line2")}
        defaultValue={defaults.street?.slice(1).join(" ") ?? ""}
        className="sm:col-span-2"
      />
      <Input label="Code postal" name={`${prefix}postcode`} autoComplete={ac("postal-code")} inputMode="numeric" required defaultValue={defaults.postcode ?? ""} />
      <Input label="Ville" name={`${prefix}city`} autoComplete={ac("address-level2")} required defaultValue={defaults.city ?? ""} />
      <div>
        <label htmlFor={countryId} className={labelClass}>
          Pays<span className="text-danger"> *</span>
        </label>
        <select id={countryId} name={`${prefix}country_code`} autoComplete={ac("country")} defaultValue={defaults.country_code ?? "FR"} className={field} required>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <Input label="Téléphone" name={`${prefix}telephone`} type="tel" autoComplete={ac("tel")} required defaultValue={defaults.telephone ?? ""} />
      {saveOption && (
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm sm:col-span-2">
          <input type="checkbox" name={`${prefix}save_in_address_book`} className="size-5 shrink-0 accent-navy-900" />
          Enregistrer dans mon carnet d’adresses
        </label>
      )}
    </div>
  );
}

export function readAddress(formData: FormData, prefix = ""): AddressInput {
  const get = (k: string) => {
    const v = formData.get(prefix + k);
    return typeof v === "string" ? v : "";
  };
  return {
    firstname: get("firstname"),
    lastname: get("lastname"),
    company: get("company"),
    street: [get("street1"), get("street2")],
    city: get("city"),
    postcode: get("postcode"),
    country_code: get("country_code"),
    telephone: get("telephone"),
    save_in_address_book: formData.get(prefix + "save_in_address_book") === "on",
  };
}

/** Adresse sur plusieurs lignes, pour les récapitulatifs d'étape. */
export function AddressText({ a, countryName }: { a: AddressDefaults; countryName?: string }) {
  return (
    <address className="text-[13px] leading-5 text-fg not-italic">
      <strong className="font-semibold">{a.firstname} {a.lastname}</strong>
      {a.company && <><br />{a.company}</>}
      {(a.street ?? []).filter(Boolean).map((s) => <span key={s}><br />{s}</span>)}
      <br />{a.postcode} {a.city}
      {countryName && <><br />{countryName}</>}
      {a.telephone && <><br />Tél. {a.telephone}</>}
    </address>
  );
}
