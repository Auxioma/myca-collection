import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { Reveal } from "@/components/home/reveal";
import { Icon, type IconName } from "@/components/icon";
import { getApplicationForm } from "@/lib/partner-core";
import { ApplicationForm } from "./application-form";

/*
 * P17 — « Vendez MYCA dans votre boutique » (become-partner.phtml), page de recrutement des boutiques.
 * Direction éditoriale du site public : bandeau marine plein cadre, deux modèles en vis-à-vis, espace partenaire,
 * parcours en quatre étapes, engagements de la marque, formulaire de candidature et bandeau « Une question ? ».
 * Textes et faits repris du gabarit Hyvä et du contenu du site : aucun chiffre ni témoignage inventé.
 */

type Model = { id: string; index: string; icon: IconName; title: string; kicker: string; items: string[]; dark?: boolean };

const MODELS: Model[] = [
  {
    id: "modele-dropshipping",
    index: "01",
    icon: "truck",
    title: "Dropshipping",
    kicker: "Sans stock",
    items: ["Vous vendez et encaissez votre client", "Vous commandez au tarif partenaire", "MYCA expédie au client final", "Prix public seulement conseillé"],
  },
  {
    id: "modele-stock",
    index: "02",
    icon: "box",
    title: "Achat de stock",
    kicker: "Au tarif professionnel",
    items: ["Tarif grossiste selon volumes", "Minimum de commande par modèle (à valider)", "Livraison à votre boutique", "Retours via votre boutique"],
    dark: true,
  },
];

const SPACE: [IconName, string][] = [
  ["chart", "Tableau de bord, commandes, marges estimées"],
  ["file", "Factures MYCA et avoirs"],
  ["users", "Comptes équipe avec rôles"],
  ["headset", "Support partenaire dédié"],
];

const STEPS: [IconName, string, string][] = [
  ["file", "Candidature", "Vous remplissez le formulaire en quelques minutes."],
  ["shield-check", "Vérification", "MYCA vérifie vos identifiants et votre activité."],
  ["key", "Activation", "Votre espace partenaire est ouvert, avec vos tarifs."],
  ["store", "Vente", "Vous commandez et vendez MYCA dans votre boutique."],
];
const STEP_DELAYS = ["", "[transition-delay:90ms]", "[transition-delay:180ms]", "[transition-delay:270ms]"];

/** Engagements de la marque (mêmes formulations que l'accueil et le pied de page). */
const BRAND: [IconName, string][] = [
  ["badge-check", "Matières sélectionnées et finitions soignées"],
  ["layers", "Passeport du vêtement par QR code"],
  ["check", "Contrôle qualité avant chaque expédition"],
];

const AFTER = [
  "Vous recevez un e-mail de confirmation.",
  "MYCA vérifie votre SIRET et votre activité.",
  "Vous êtes recontacté pour l’ouverture de votre compte.",
];

/** Grain photographique léger (bruit SVG) posé sur les aplats marine. */
const GRAIN = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
};

function Grain() {
  return <span className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] mix-blend-overlay" style={GRAIN} aria-hidden="true" />;
}

/** Filet tricolore bleu / blanc / rouge. */
function FlagBar({ className = "" }: { className?: string }) {
  return (
    <span className={`flex ${className}`} aria-hidden="true">
      <span className="w-1/3 bg-flag-blue" />
      <span className="w-1/3 bg-white" />
      <span className="w-1/3 bg-brand-red" />
    </span>
  );
}

/** Surtitre précédé de trois traits tricolores. */
function Overline({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <div className="mb-4 flex items-center gap-3 md:mb-5">
      <span className="flex shrink-0" aria-hidden="true">
        <span className="h-0.5 w-4 bg-flag-blue" />
        <span className={`h-0.5 w-4 ${light ? "bg-white" : "bg-gray-300"}`} />
        <span className="h-0.5 w-4 bg-brand-red" />
      </span>
      <p className={`type-overline ${light ? "text-gold-400" : "text-accent-text"}`}>{children}</p>
    </div>
  );
}

function Arrow() {
  return <Icon name="arrow-right" size={14} className="transition-transform duration-300 group-hover:translate-x-1" />;
}

async function Form() {
  return <ApplicationForm options={await getApplicationForm()} />;
}

/* -- 1. Bandeau ---------------------------------------------------------------------------------------------------- */

function Hero() {
  return (
    <section aria-labelledby="bp-title" className="relative isolate overflow-hidden bg-navy-950 text-white">
      <Grain />
      <span
        className="absolute inset-0 -z-20 bg-[radial-gradient(70%_90%_at_88%_20%,rgb(31_53_102/0.85)_0%,transparent_70%)]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-[0.3em] -left-[0.05em] -z-10 font-logo text-[20rem] leading-none text-white/[0.035] select-none md:text-[34rem]"
        aria-hidden="true"
      >
        M
      </span>

      <div className="container-site">
        <Breadcrumbs
          items={[{ label: "Devenir partenaire" }]}
          className="text-white/65 [&_a:hover]:text-white [&_li>span[aria-hidden]]:text-white/30 [&_[aria-current]]:text-white/85"
        />

        <div className="grid gap-14 pt-4 pb-16 md:pt-8 md:pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:items-center lg:gap-16 lg:pb-28 xl:gap-24">
          <div className="myca-hero-copy flex flex-col items-start">
            <Overline light>Espace professionnel</Overline>
            <h1 id="bp-title" className="type-display-xl max-w-[13ch]">
              Vendez MYCA <em className="font-normal text-gold-400 italic">dans votre boutique</em>
            </h1>
            <p className="type-body mt-6 max-w-[34rem] text-white/80 md:text-[17px]">
              Deux modèles au choix : dropshipping sans stock ou achat de stock au tarif professionnel. MYCA prépare et expédie.
            </p>
            <div className="mt-9 flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-7">
              <a href="#candidature" className="group btn btn-accent w-full sm:w-auto">
                Déposer ma candidature
                <Icon name="arrow-right" size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <Link href="/customer/account/login" className="btn-link justify-center whitespace-nowrap text-white/85 hover:text-white sm:justify-start">
                <span>Déjà partenaire ? Se connecter</span>
              </Link>
            </div>

            {/* Sommaire des deux modèles : ancres vers la comparaison. */}
            <nav aria-label="Les deux modèles" className="mt-12 w-full max-w-[34rem] md:mt-14">
              <ul className="grid grid-cols-2 border-t border-white/15">
                {MODELS.map((m, i) => (
                  <li key={m.id} className={i === 0 ? "border-r border-white/15" : ""}>
                    <a
                      href={`#${m.id}`}
                      className={`group flex min-h-[4.5rem] flex-col justify-center gap-1 py-4 transition-colors duration-300 hover:text-gold-400 ${i === 0 ? "pr-4" : "pl-5"}`}
                    >
                      <span className="type-overline text-white/60 tabular-nums">{m.index}</span>
                      <span className="flex items-center gap-2 font-display text-lg leading-6 md:text-xl">
                        {m.title}
                        <Icon
                          name="arrow-right"
                          size={14}
                          className="shrink-0 transition duration-300 group-hover:translate-x-1 md:-translate-x-1 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Composition photo : visuels en petite définition, jamais affichés au-delà de ~1,1× leur taille native. */}
          <div className="relative mx-auto w-full max-w-[560px] pr-3 pb-14 pl-5 motion-safe:animate-[myca-hero-copy_1.1s_var(--ease-out-expo)_250ms_both] md:pr-4 md:pb-16 md:pl-10 lg:mr-0">
            <span className="absolute top-[-12px] right-0 bottom-24 left-12 border border-gold-400/50 md:top-[-18px] md:left-24" aria-hidden="true" />
            <div className="group relative aspect-[5/4] overflow-hidden bg-navy-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/devenir-partenaire.webp"
                alt="Polo MYCA blanc à col marine et liseré rouge, porté"
                width={640}
                height={400}
                fetchPriority="high"
                className="media-cover media-zoom object-[62%_30%]"
              />
              <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_20_40/0.55)_0%,rgb(10_20_40/0)_45%)]" aria-hidden="true" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/bandeau-b2b-trait-oblique.svg"
              alt=""
              width={66}
              height={132}
              className="absolute top-[18%] left-0 h-[52%] w-auto md:left-3"
              aria-hidden="true"
            />
            <div className="absolute bottom-0 left-0 w-[46%] max-w-[240px] bg-white p-1.5 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.6)] md:left-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/b2b-nouvelles-collections.webp"
                alt="Casquettes MYCA marine, blanche et beige"
                width={420}
                height={228}
                className="block aspect-[420/228] w-full object-cover"
              />
            </div>
            <p className="absolute right-3 bottom-4 hidden type-overline text-white/60 sm:block md:right-4" aria-hidden="true">
              Dropshipping · Achat de stock
            </p>
          </div>
        </div>
      </div>
      <FlagBar className="absolute inset-x-0 bottom-0 h-1" />
    </section>
  );
}

/* -- 2. Les deux modèles ------------------------------------------------------------------------------------------- */

function Models() {
  return (
    <section aria-labelledby="bp-models" className="container-site section-y">
      <Reveal className="section-head">
        <Overline>Deux modèles au choix</Overline>
        <h2 id="bp-models" className="type-display-l max-w-[20ch]">
          Choisissez votre façon de <em className="font-normal italic">vendre MYCA</em>
        </h2>
      </Reveal>

      <Reveal className="relative grid md:grid-cols-2">
        <ModelColumn model={MODELS[0]} />
        <div className="pointer-events-none relative z-10 -my-7 flex justify-center md:absolute md:inset-0 md:my-0 md:items-center" aria-hidden="true">
          <span className="flex size-14 items-center justify-center rounded-full bg-white font-display text-xl text-navy-900 italic shadow-[0_0_0_1px_var(--color-gray-200),0_12px_32px_-12px_rgb(15_27_53/0.35)] md:size-16 md:text-2xl">
            ou
          </span>
        </div>
        <ModelColumn model={MODELS[1]} />
      </Reveal>

      <div className="mt-8 flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="type-small text-fg-secondary">Vous indiquez le mode souhaité dans votre candidature.</p>
        <a href="#candidature" className="group btn-link text-fg">
          <span>Déposer ma candidature</span>
          <Arrow />
        </a>
      </div>
    </section>
  );
}

function ModelColumn({ model: m }: { model: Model }) {
  return (
    <article
      id={m.id}
      aria-labelledby={`${m.id}-title`}
      className={`group relative isolate flex scroll-mt-24 flex-col overflow-hidden px-6 pt-10 pb-12 md:px-10 md:pt-12 lg:px-14 lg:pt-14 lg:pb-16 ${
        m.dark ? "bg-navy-900 text-white" : "bg-surface-subtle text-fg"
      }`}
    >
      {m.dark && <Grain />}
      {/* Filet d'accent qui se déploie au survol. */}
      <span
        className={`absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.18] transition-transform duration-700 ease-out-expo group-hover:scale-x-100 ${m.dark ? "bg-gold-400" : "bg-brand-red"}`}
        aria-hidden="true"
      />
      <span
        className={`pointer-events-none absolute -top-5 right-4 font-display text-[8rem] leading-none font-light tabular-nums transition-transform duration-700 ease-out-expo select-none group-hover:-translate-y-1.5 md:text-[10rem] ${
          m.dark ? "text-white/[0.07]" : "text-navy-900/[0.06]"
        }`}
        aria-hidden="true"
      >
        {m.index}
      </span>

      <span className={`mb-8 flex size-12 items-center justify-center border ${m.dark ? "border-white/25 text-gold-400" : "border-navy-900/15 text-navy-900"}`}>
        <Icon name={m.icon} size={22} />
      </span>
      <p className={`type-overline ${m.dark ? "text-gold-400" : "text-accent-text"}`}>
        <span className="sr-only">Modèle {m.index} : </span>
        {m.kicker}
      </p>
      <h3 id={`${m.id}-title`} className="type-display-l mt-3">
        {m.title}
      </h3>
      <ul className={`mt-8 border-t ${m.dark ? "border-white/15" : "border-line"}`}>
        {m.items.map((item) => (
          <li key={item} className={`flex items-start gap-4 border-b py-4 text-[15px] leading-6 ${m.dark ? "border-white/15 text-white/90" : "border-line text-fg"}`}>
            <Icon name="check" size={18} className={`mt-[3px] shrink-0 ${m.dark ? "text-gold-400" : "text-gold-700"}`} />
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}

/* -- 3. Espace partenaire ------------------------------------------------------------------------------------------ */

function PartnerSpace() {
  return (
    <section aria-labelledby="bp-space" className="relative isolate overflow-hidden bg-navy-950 text-white">
      <Grain />
      <span className="absolute -top-40 -right-40 -z-10 size-[30rem] rounded-full border border-gold-400/10" aria-hidden="true" />
      <span className="absolute -top-20 -right-20 -z-10 size-[18rem] rounded-full border border-gold-400/10" aria-hidden="true" />
      <Reveal className="container-site section-y grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="flex flex-col items-start">
          <Overline light>Espace partenaire</Overline>
          <h2 id="bp-space" className="type-display-l">
            Votre espace <em className="font-normal text-gold-400 italic">partenaire</em>
          </h2>
          <p className="type-body mt-5 max-w-[26rem] text-white/80">Votre espace partenaire est ouvert, avec vos tarifs.</p>
          <Link href="/customer/account/login" className="btn btn-outline-light mt-8">
            Déjà partenaire ? Se connecter
          </Link>
        </div>
        <ul className="grid border-t border-white/15 sm:grid-cols-2">
          {SPACE.map(([icon, label], i) => (
            <li
              key={label}
              className={`group flex items-center gap-5 border-b border-white/15 py-6 sm:flex-col sm:items-stretch sm:gap-6 sm:py-9 ${i % 2 === 0 ? "sm:border-r sm:pr-8" : "sm:pl-8"}`}
            >
              <span className="flex shrink-0 items-center justify-between">
                <Icon name={icon} size={26} className="text-gold-400 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1" />
                <span className="hidden type-overline text-white/45 tabular-nums sm:inline" aria-hidden="true">
                  0{i + 1}
                </span>
              </span>
              <span className="font-display text-xl leading-7 text-balance md:text-[22px] md:leading-8">{label}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

/* -- 4. Étapes ----------------------------------------------------------------------------------------------------- */

function Steps() {
  return (
    <section aria-labelledby="bp-steps" className="container-site section-y">
      <Reveal className="section-head">
        <Overline>En quatre étapes</Overline>
        <h2 id="bp-steps" className="type-display-l">
          Comment devenir partenaire ?
        </h2>
      </Reveal>
      <ol className="grid lg:grid-cols-4">
        {STEPS.map(([icon, title, text], i) => {
          const last = i === STEPS.length - 1;
          return (
            <li key={title}>
              <Reveal
                className={`group relative grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-5 pb-10 lg:grid-cols-1 lg:gap-y-7 lg:pr-8 lg:pb-0 ${STEP_DELAYS[i]}`}
              >
                {/* Ligne de liaison : verticale en mobile, horizontale en ≥ 1024 px. */}
                {!last && (
                  <span
                    className="absolute top-16 bottom-2 left-7 w-px bg-line-strong/60 lg:top-7 lg:right-0 lg:bottom-auto lg:left-[4.5rem] lg:h-px lg:w-auto"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative flex size-14 items-center justify-center rounded-full font-display text-xl tabular-nums transition-colors duration-300 ${
                    last
                      ? "bg-navy-900 text-white"
                      : "border border-line-strong bg-white text-navy-900 group-hover:border-navy-900 group-hover:bg-navy-900 group-hover:text-white"
                  }`}
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="pt-1 lg:pt-0">
                  <h3 className="flex items-center gap-2.5 font-display text-2xl leading-8">
                    <span className="sr-only">Étape {i + 1} : </span>
                    {title}
                    <Icon name={icon} size={18} className={last ? "text-brand-red" : "text-gold-700"} />
                  </h3>
                  <p className="type-body mt-2 max-w-[22rem] text-fg-secondary">{text}</p>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* -- 5. La marque -------------------------------------------------------------------------------------------------- */

function Brand() {
  return (
    <section aria-labelledby="bp-brand" className="bg-surface-subtle">
      <Reveal className="container-site section-y grid items-center gap-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12 lg:gap-24">
        {/* Visuel de 420 px : cadre limité à sa largeur native pour rester net. */}
        <div className="relative mx-auto w-full max-w-[420px] pt-5 pr-5 md:mx-0 md:justify-self-end">
          <span className="absolute top-0 right-0 bottom-12 left-5 border border-gold-500/60" aria-hidden="true" />
          <div className="group media-frame relative aspect-[420/228] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/b2b-nouvelles-collections.webp"
              alt="Casquettes brodées MYCA"
              width={420}
              height={228}
              loading="lazy"
              className="media-cover media-zoom"
            />
          </div>
          <p className="mt-4 flex items-center gap-3 font-logo text-lg text-navy-900">
            <span className="h-px w-8 bg-gold-500" aria-hidden="true" />
            L’élégance sportive
          </p>
        </div>
        <div className="flex flex-col items-start">
          <Overline>Ce que vous vendez</Overline>
          <h2 id="bp-brand" className="type-display-l max-w-[18ch]">
            Une marque française au service du style et de la <em className="font-normal italic">performance</em>
          </h2>
          <ul className="mt-8 w-full max-w-[32rem] border-t border-line">
            {BRAND.map(([icon, label]) => (
              <li key={label} className="flex items-center gap-4 border-b border-line py-4 text-[15px] font-medium">
                <Icon name={icon} size={20} className="shrink-0 text-gold-700" />
                {label}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-8">
            <Link href="/passeport-du-vetement" className="group btn-link text-fg">
              <span>Passeport du vêtement</span>
              <Arrow />
            </Link>
            <Link href="/qualite-matieres" className="group btn-link text-fg">
              <span>Qualité & matières</span>
              <Arrow />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* -- 6. Candidature ------------------------------------------------------------------------------------------------ */

function Candidature() {
  return (
    <section id="candidature" aria-labelledby="bp-application-title" className="scroll-mt-16 border-t border-line lg:scroll-mt-12">
      <div className="container-site section-y grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Overline>Candidature</Overline>
          <h2 id="bp-application-title" className="type-display-l">
            Formulaire de <em className="font-normal italic">candidature</em>
          </h2>
          <p className="type-small mt-4 text-fg-secondary">Les champs marqués d’un * sont obligatoires.</p>

          <div className="relative isolate mt-10 overflow-hidden bg-navy-900 px-6 pt-7 pb-9 text-white md:px-8">
            <Grain />
            <h3 className="font-display text-xl leading-7">Après votre envoi</h3>
            <ol className="mt-5 flex flex-col">
              {AFTER.map((t, i) => (
                <li key={t} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < AFTER.length - 1 && <span className="absolute top-8 bottom-1 left-[13px] w-px bg-white/20" aria-hidden="true" />}
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gold-400/70 text-xs font-semibold text-gold-400 tabular-nums"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-sm leading-6 text-white/85">{t}</span>
                </li>
              ))}
            </ol>
            <FlagBar className="absolute inset-x-0 bottom-0 h-1" />
          </div>
        </div>

        <div className="min-w-0">
          <Suspense fallback={<div className="h-[900px] animate-pulse bg-surface-subtle" aria-busy="true" />}>
            <Form />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

/* -- 7. Une question ? --------------------------------------------------------------------------------------------- */

function Questions() {
  return (
    <section aria-labelledby="bp-questions" className="relative isolate overflow-hidden border-b border-white/10 bg-navy-900 text-white">
      <Grain />
      {/* Traits du bandeau B2B (identité de l'espace partenaire), à droite en ≥ 768 px. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/bandeau-b2b-trait-oblique.svg"
        alt=""
        width={66}
        height={132}
        className="pointer-events-none absolute top-0 right-[5%] -z-10 hidden h-full w-auto md:block"
        aria-hidden="true"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/bandeau-b2b-trait-plein.svg"
        alt=""
        width={50}
        height={132}
        className="pointer-events-none absolute top-0 right-0 -z-10 hidden h-full w-[2.5%] md:block"
        aria-hidden="true"
      />
      <Reveal className="container-site section-y-sm grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-12 md:pr-[14%]">
        <div>
          <Overline light>Avant de candidater</Overline>
          <h2 id="bp-questions" className="type-display-l">
            Une question ?
          </h2>
          <p className="type-body mt-4 max-w-[30rem] text-white/80">L’équipe MYCA répond aux boutiques avant leur candidature.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row md:flex-col xl:flex-row">
          <Link href="/contact" className="btn btn-light">
            <Icon name="mail" size={16} />
            Nous contacter
          </Link>
          <Link href="/faq#b2b" className="btn btn-outline-light">
            FAQ professionnels
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

/** P17 — « Vendez MYCA dans votre boutique » : modèles, étapes, formulaire de candidature (become-partner.phtml). */
export function BecomePartnerView() {
  return (
    <>
      <Hero />
      <Models />
      <PartnerSpace />
      <Steps />
      <Brand />
      <Candidature />
      <Questions />
    </>
  );
}
