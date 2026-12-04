import Link from "@/components/i18n/link";
import { Icon, type IconName } from "@/components/icon";

/**
 * En-tête des pages de connexion : filet tricolore, surtitre, titre Fraunces, texte (même langage que les bandeaux
 * du site). Sous .myca-auth (globals.css), les champs et boutons partagés prennent le style du site public.
 */
export function AuthHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center pt-10 pb-10 text-center md:pt-16 md:pb-14">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex" aria-hidden="true">
          <span className="h-0.5 w-4 bg-flag-blue" />
          <span className="h-0.5 w-4 bg-gray-300" />
          <span className="h-0.5 w-4 bg-brand-red" />
        </span>
        <p className="type-overline text-accent-text">Espace client MYCA</p>
      </div>
      <h1 className="type-display-l max-w-[18ch] text-fg">{title}</h1>
      <p className="type-body mt-4 max-w-xl text-fg-secondary">{text}</p>
    </div>
  );
}

export function AuthCardTitle({ icon, title, text, dark }: { icon: IconName; title: string; text: string; dark?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <Icon name={icon} size={22} className={`mt-1 shrink-0 ${dark ? "text-gold-400" : "text-accent-text"}`} />
      <span>
        <span className={`block font-display text-2xl leading-8 font-medium ${dark ? "text-white" : "text-fg"}`}>{title}</span>
        <span className={`mt-0.5 block text-sm ${dark ? "text-white/70" : "text-fg-secondary"}`}>{text}</span>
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
    <section className="relative overflow-hidden bg-hero p-6 pb-8 text-white md:p-10 md:pb-12">
      <AuthCardTitle icon="user-plus" title="Nouveau client ?" text="Créez votre compte MYCA en une minute." dark />
      <ul className="mt-7 flex flex-col border-t border-white/15">
        {PERKS.map(([icon, label]) => (
          <li key={label} className="flex min-h-12 items-center gap-3 border-b border-white/15 text-sm text-white/85">
            <Icon name={icon} size={18} className="shrink-0 text-gold-400" />
            {label}
          </li>
        ))}
      </ul>
      <Link
        href="/customer/account/create"
        className="btn btn-light mt-8 w-full"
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
    <section className="flex items-start gap-3 bg-surface-subtle p-5 md:px-6">
      <Icon name="store" size={20} className="mt-0.5 shrink-0 text-fg" />
      <p className="text-sm">
        <strong className="block font-semibold">Vous êtes une boutique partenaire ?</strong>
        <span className="text-fg-secondary">Connectez-vous ici avec votre compte partenaire. </span>
        <Link href="/candidature-partenaire" className="font-semibold text-fg underline underline-offset-4 hover:text-accent-text">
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
