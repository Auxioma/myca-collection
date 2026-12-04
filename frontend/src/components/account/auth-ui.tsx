import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";

/** En-tête des pages de connexion (Hyvä « Mon compte MYCA ») : logo, filet tricolore, titre serif. */
export function AuthHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 pt-10 pb-8 text-center md:pt-14 md:pb-12">
      <span className="font-logo text-2xl leading-7">
        MYCA<sup className="text-[10px]">®</sup>
      </span>
      <span className="flex" aria-hidden="true">
        <span className="h-1 w-9 bg-flag-blue" />
        <span className="h-1 w-9 bg-gray-200" />
        <span className="h-1 w-9 bg-brand-red" />
      </span>
      <h1 className="font-display text-[32px] leading-10 font-semibold md:text-[42px] md:leading-[1.15]">{title}</h1>
      <p className="max-w-xl text-fg-secondary md:text-[17px]">{text}</p>
    </div>
  );
}

export function AuthCardTitle({ icon, title, text, dark }: { icon: IconName; title: string; text: string; dark?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <span
        className={`inline-flex size-12 shrink-0 items-center justify-center rounded-lg ${dark ? "bg-white/10 text-gold-400" : "bg-red-50 text-accent-text"}`}
        aria-hidden="true"
      >
        <Icon name={icon} size={22} />
      </span>
      <span>
        <span className="block font-display text-2xl leading-8 font-semibold">{title}</span>
        <span className={`block text-sm ${dark ? "text-white/80" : "text-fg-secondary"}`}>{text}</span>
      </span>
    </div>
  );
}

const PERKS: [IconName, string][] = [
  ["box", "Suivez vos commandes et vos retours"],
  ["qr", "Retrouvez vos passeports du vêtement"],
  ["heart", "Gardez vos favoris d’une visite à l’autre"],
  ["zap", "Commandez plus vite, adresses enregistrées"],
];

/** Encart « Nouveau client ? » (fond marine, filet tricolore). */
export function NewCustomerCard() {
  return (
    <section className="relative overflow-hidden rounded-xl bg-hero p-6 pb-8 text-white md:p-8 md:pb-10">
      <AuthCardTitle icon="user-plus" title="Nouveau client ?" text="Créez votre compte MYCA en une minute." dark />
      <ul className="mt-6 flex flex-col gap-3">
        {PERKS.map(([icon, label]) => (
          <li key={label} className="flex items-center gap-3 text-[15px]">
            <Icon name={icon} size={20} className="shrink-0 text-gold-400" />
            {label}
          </li>
        ))}
      </ul>
      <Link
        href="/customer/account/create"
        className="mt-6 flex min-h-12 items-center justify-center rounded-md bg-white px-5 font-semibold text-fg hover:bg-white/90"
      >
        Créer mon compte
      </Link>
      <span className="absolute inset-x-0 bottom-0 flex h-1.5" aria-hidden="true">
        <span className="flex-1 bg-flag-blue" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-brand-red" />
      </span>
    </section>
  );
}

export function PartnerCard() {
  return (
    <section className="flex items-start gap-3 rounded-xl border border-line bg-surface-subtle p-4 md:p-5">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-white" aria-hidden="true">
        <Icon name="store" size={20} />
      </span>
      <p className="text-sm">
        <strong className="block font-semibold">Vous êtes une boutique partenaire ?</strong>
        <span className="text-fg-secondary">Connectez-vous ici avec votre compte partenaire. </span>
        <Link href="/candidature-partenaire" className="font-semibold text-accent-text underline">
          Devenir partenaire
        </Link>
      </p>
    </section>
  );
}

export function SecureNote() {
  return (
    <p className="flex items-center justify-center gap-2 border-t border-line pt-4 text-xs text-fg-secondary">
      <Icon name="lock" size={16} className="text-success" />
      Connexion sécurisée. Vos données ne sont jamais partagées.
    </p>
  );
}
