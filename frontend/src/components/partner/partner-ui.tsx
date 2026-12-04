import Link from "@/components/i18n/link";
import { cache, Suspense } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Logo } from "@/components/layout/logo";
import { SpaceMenu } from "@/components/layout/space-menu";
import {
  CurrentYear,
  LegalList,
  SpaceDivider,
  SpaceHelpLink,
  SpaceMenuLink,
  SpaceMenuLogout,
  Tricolore,
} from "@/components/layout/space-chrome";
import { getPartnerSpace } from "@/lib/partner";
import { lhref } from "@/lib/i18n/server";

/** Une seule requête mycaPartnerSpace par rendu, partagée par l'en-tête, le menu latéral et le pied de page. */
const partnerSpace = cache(getPartnerSpace);

/** En-tête du menu partenaire : logo de la boutique (ou icône), nom, badge « Partenaire MYCA ». */
export async function PartnerNavHeader() {
  const p = await partnerSpace();
  return <PartnerIdentity name={p.company_name} logo={p.logo_url} />;
}

export function PartnerIdentity({ name, logo }: { name: string; logo?: string | null }) {
  return (
    <>
      <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-pill border-2 border-gold-500 bg-white text-navy-900 lg:size-14">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="size-full object-cover" width={56} height={56} />
        ) : (
          <Icon name="store" size={24} />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <span className="text-sm font-semibold">{name}</span>
        <span className="rounded-pill bg-gold-500 px-2.5 py-[3px] text-xs font-semibold text-navy-950">Partenaire MYCA</span>
      </span>
    </>
  );
}

/** Bandeau des pages partenaire (Figma « Bandeau/Partenaire B2B »). */
export function PartnerBanner({ kicker = "Espace Partenaire B2B", title, subtitle }: { kicker?: string; title: string; subtitle?: string }) {
  return (
    <section className="mb-4 flex items-stretch gap-4 overflow-hidden rounded-lg bg-hero text-white md:min-h-[132px] md:pe-5">
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 p-5 md:py-4 md:ps-8 md:pe-0">
        <p className="text-xs font-semibold tracking-[0.18em] text-gold-400 uppercase">{kicker}</p>
        <h1 className="font-display text-[28px] leading-9 font-semibold md:text-[34px] md:leading-10">{title}</h1>
        {subtitle && <p className="text-[15px] text-white/90">{subtitle}</p>}
      </div>
      <div className="relative hidden w-[300px] shrink-0 overflow-hidden lg:block 2xl:w-[520px]" aria-hidden="true">
        {/* eslint-disable @next/next/no-img-element */}
        <img src="/images/espace-partenaire-bandeau.webp" alt="" className="absolute inset-0 size-full object-cover" width={520} height={132} />
        <span className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-hero to-transparent" />
        <img src="/images/bandeau-b2b-trait-plein.svg" alt="" className="absolute top-0 right-0 h-full w-[50px]" width={50} height={132} />
        <img src="/images/bandeau-b2b-trait-oblique.svg" alt="" className="absolute top-0 right-[14px] h-full w-[66px]" width={66} height={132} />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <div className="hidden h-[118px] w-[150px] shrink-0 flex-col items-center justify-center gap-0.5 self-center rounded-pill border-2 border-gold-500 xl:flex" aria-hidden="true">
        <Icon name="crown" size={18} className="text-gold-400" />
        <span className="font-logo text-2xl leading-[26px] font-bold">MYCA®</span>
        <span className="text-[9px] leading-[11px] font-semibold tracking-[0.2em] text-gold-400">COLLECTIONS</span>
        <span className="text-[9px] leading-[11px] font-semibold tracking-[0.2em] text-gold-400">SPORTSWEAR</span>
      </div>
    </section>
  );
}

export type Kpi = {
  icon: string;
  label: string;
  value: string;
  detail?: string | null;
  url?: string | null;
  variation?: number | null;
};

const COLUMNS: Record<number, string> = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-3 2xl:grid-cols-6",
  7: "lg:grid-cols-4 2xl:grid-cols-7",
};

/** Indicateurs (partials/kpis.phtml) : icône, libellé, valeur, détail, variation vs période précédente. */
export function Kpis({ kpis }: { kpis: Kpi[] }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 ${COLUMNS[kpis.length] ?? "lg:grid-cols-4"}`} aria-label="Indicateurs">
      {kpis.map((k) => {
        const body = (
          <>
            <Icon name={k.icon as IconName} size={28} className="hidden shrink-0 text-icon-kpi sm:block" />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <span className="text-xs font-semibold text-fg-secondary">{k.label}</span>
              <span className="max-w-full truncate text-lg leading-6 font-bold sm:text-[22px] sm:leading-7">{k.value}</span>
              {k.detail && <span className="text-xs text-fg-muted">{k.detail}</span>}
              {k.variation != null && (
                <span className={`rounded-pill px-2 py-0.5 text-xs font-semibold ${k.variation >= 0 ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}>
                  {`${k.variation >= 0 ? "+" : ""}${Math.trunc(k.variation)} %`}
                  <span className="sr-only"> par rapport à la période précédente</span>
                </span>
              )}
            </span>
            {k.url && <Icon name="chevron-right" size={16} className="shrink-0 text-fg-secondary" />}
          </>
        );
        const cls = "flex h-full items-center gap-3 rounded-lg border border-line bg-white p-3.5 shadow-card";
        return (
          <li key={k.label}>
            {k.url ? (
              <Link href={k.url} className={`${cls} hover:border-line-strong`}>{body}</Link>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- En-tête et pied de page de l'espace partenaire (Hyvä Myca_Partner::html/header|footer.phtml) ---------- */

function PartnerAvatar({ logo }: { logo?: string | null }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-pill border-[1.5px] border-white bg-white text-shell">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="size-full object-cover" width={36} height={36} />
      ) : (
        <Icon name="store" size={18} />
      )}
    </span>
  );
}

async function PartnerAccountTrigger() {
  const p = await partnerSpace();
  return (
    <>
      <PartnerAvatar logo={p.logo_url} />
      <span className="hidden flex-col whitespace-nowrap md:flex">
        <span className="text-[13px] leading-[18px] font-semibold">{p.company_name}</span>
        <span className="text-xs leading-4 opacity-85">N° {p.code}</span>
      </span>
    </>
  );
}

async function PartnerCustomerName() {
  const p = await partnerSpace();
  return <li className="px-4 pt-1 pb-2 text-xs leading-4 text-fg-secondary">{p.customer_name}</li>;
}

/** En-tête « Partenaire B2B » : logo, titre (≥ 1536 px), recherche (≥ 768 px), aide, compte boutique. */
export async function PartnerHeader() {
  const formAction = await lhref("/recherche");
  return (
    <header className="relative z-30 bg-shell text-white">
      <div className="flex items-center gap-3 px-2 py-2 md:gap-5 md:px-6 md:py-3">
        <Logo />
        <SpaceDivider />
        <p className="hidden font-display text-[22px] leading-7 font-semibold whitespace-nowrap 2xl:block">Espace Partenaire B2B</p>
        <form
          action={formAction}
          method="get"
          role="search"
          className="ms-auto hidden h-9 w-full max-w-[420px] items-center gap-2.5 rounded-pill border border-white/35 bg-white/10 px-4 md:flex 2xl:ms-0"
        >
          <Icon name="search" size={16} className="shrink-0" />
          <label htmlFor="myca-partner-search" className="sr-only">Rechercher un article, une référence</label>
          <input
            id="myca-partner-search"
            type="search"
            name="q"
            className="w-full border-0 bg-transparent p-0 text-[13px] leading-[18px] text-white outline-none placeholder:text-white/80"
            placeholder="Rechercher un article, une référence…"
          />
        </form>
        <SpaceHelpLink className="ms-auto md:ms-0 md:size-8 2xl:ms-auto" />
        <SpaceDivider />
        <SpaceMenu
          label="Mon compte"
          className="w-60"
          trigger={
            <Suspense fallback={<PartnerAvatar />}>
              <PartnerAccountTrigger />
            </Suspense>
          }
        >
          <Suspense fallback={null}>
            <PartnerCustomerName />
          </Suspense>
          <SpaceMenuLink href="/partenaire/profil">Mon profil boutique</SpaceMenuLink>
          <SpaceMenuLink href="/customer/account/edit">Mon compte utilisateur</SpaceMenuLink>
          <SpaceMenuLink href="/">Retour à la boutique</SpaceMenuLink>
          <SpaceMenuLogout />
        </SpaceMenu>
      </div>
    </header>
  );
}

const PARTNER_FOOTER_COLUMNS: [string, [string, string][]][] = [
  ["Navigation partenaire", [
    ["Tableau de bord", "/partenaire"],
    ["Catalogue MYCA", "/collections"],
    ["Mes commandes", "/partenaire/commandes"],
    ["Suivi des livraisons", "/partenaire/livraisons"],
  ]],
  ["Gestion & comptabilité", [
    ["Mes marges & ventes", "/partenaire/marges"],
    ["Mes factures", "/partenaire/factures"],
    ["Retours & SAV", "/partenaire/retours"],
    ["Mes clients", "/partenaire/clients"],
  ]],
  ["Mon compte", [
    ["Mon profil boutique", "/partenaire/profil"],
    ["Paramètres", "/partenaire/parametres"],
    ["Contact B2B", "/contact"],
  ]],
];

const PARTNER_SOCIALS = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["linkedin", "LinkedIn"],
  ["youtube", "YouTube"],
] as const;

const PARTNER_LEGAL: [string, string][] = [
  ["Conditions de vente B2B", "/conditions-vente-professionnelles"],
  ["CGU", "/cgu"],
  ["Politique de confidentialité", "/confidentialite"],
  ["Cookies", "/cookies"],
  ["Mentions légales", "/mentions-legales"],
];

/** Coordonnées du Service Partenaire B2B (configuration Magento, via mycaPartnerSpace.contact). */
async function PartnerContact() {
  const { contact } = await partnerSpace();
  return (
    <>
      {contact.hours && <p className="w-[230px] text-xs leading-4">{contact.hours}</p>}
      {contact.phone && (
        <a
          href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-brand-red px-3.5 py-1.5 text-[13px] leading-[18px] font-semibold md:min-h-0"
        >
          <Icon name="phone" size={14} className="shrink-0" />
          {contact.phone}
        </a>
      )}
      {contact.email && (
        <a
          href={`mailto:${contact.email}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-white px-3.5 py-1.5 text-xs leading-4 md:min-h-0"
        >
          <Icon name="mail" size={14} className="shrink-0" />
          {contact.email}
        </a>
      )}
    </>
  );
}

/** Pied de page « Partenaire B2B » : logo, rubriques, Service Partenaire B2B, réseaux, liens légaux, tricolore. */
export function PartnerFooter() {
  return (
    <footer className="bg-shell text-white">
      <div className="flex flex-col gap-6 px-4 py-6 md:flex-row md:flex-wrap md:gap-10 md:px-8">
        <div className="flex flex-col gap-2.5">
          <Logo className="self-start" />
          <p className="w-[200px] text-xs leading-4">Vêtements et accessoires sportswear au style raffiné.</p>
        </div>

        {PARTNER_FOOTER_COLUMNS.map(([title, links]) => (
          <nav key={title} className="flex flex-col gap-1.5" aria-label={title}>
            <h2 className="font-sans text-[13px] leading-[18px] font-semibold">{title}</h2>
            <ul className="flex flex-col gap-1.5">
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="flex items-center gap-1.5 py-1.5 text-xs leading-4 hover:underline md:py-0">
                    <Icon name="chevron-right" size={12} className="shrink-0" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col items-start gap-2">
          <h2 className="flex items-center gap-2 font-sans text-[13px] leading-[18px] font-semibold">
            <Icon name="headset" size={18} className="shrink-0" />
            Service Partenaire B2B
          </h2>
          <Suspense fallback={null}>
            <PartnerContact />
          </Suspense>
        </div>

        <div className="flex flex-col gap-2.5">
          <h2 className="font-sans text-[13px] leading-[18px] font-semibold">Suivez MYCA</h2>
          <ul className="flex gap-1 md:gap-3">
            {PARTNER_SOCIALS.map(([icon, label]) => (
              <li key={icon}>
                <span className="inline-flex size-11 items-center justify-center opacity-60 md:size-5" role="img" aria-label={label}>
                  <Icon name={icon} size={20} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-white px-4 py-3 md:px-8 lg:flex-row lg:items-center lg:gap-6">
        <Tricolore />
        <p className="text-xs leading-4">Espace Partenaire MYCA © <CurrentYear /></p>
        <LegalList links={PARTNER_LEGAL} />
      </div>
    </footer>
  );
}
