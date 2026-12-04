import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { getApplicationForm } from "@/lib/partner-core";
import { ApplicationForm } from "./application-form";
import { PIcon } from "./icons";
import { btnPrimary, btnSecondary } from "./ui";

const CARDS: { icon: string; title: string; items: [string, string][]; dark?: boolean }[] = [
  { icon: "truck", title: "Dropshipping", items: [["check", "Vous vendez et encaissez votre client"], ["check", "Vous commandez au tarif partenaire"], ["check", "MYCA expédie au client final"], ["check", "Prix public seulement conseillé"]] },
  { icon: "box", title: "Achat de stock", items: [["check", "Tarif grossiste selon volumes"], ["check", "Minimum de commande par modèle (à valider)"], ["check", "Livraison à votre boutique"], ["check", "Retours via votre boutique"]] },
  { icon: "store", title: "Votre espace partenaire", dark: true, items: [["chart", "Tableau de bord, commandes, marges estimées"], ["file", "Factures MYCA et avoirs"], ["users", "Comptes équipe avec rôles"], ["headset", "Support partenaire dédié"]] },
];

const STEPS = [
  ["file", "Candidature", "Vous remplissez le formulaire en quelques minutes."],
  ["shield-check", "Vérification", "MYCA vérifie vos identifiants et votre activité."],
  ["key", "Activation", "Votre espace partenaire est ouvert, avec vos tarifs."],
  ["store", "Vente", "Vous commandez et vendez MYCA dans votre boutique."],
] as const;

const FLAG = "bg-[linear-gradient(90deg,var(--color-flag-blue)_33.3%,#fff_33.3%_66.6%,var(--color-brand-red)_66.6%)]";
const heading = "flex items-center gap-3 font-display font-semibold text-navy-900 before:h-7 before:w-1 before:shrink-0 before:rounded-full before:bg-brand-red before:content-['']";

async function Form() {
  return <ApplicationForm options={await getApplicationForm()} />;
}

/** P17 — « Vendez MYCA dans votre boutique » : modèles, étapes, formulaire de candidature (become-partner.phtml). */
export function BecomePartnerView() {
  return (
    <div className="container-site">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 pb-8">
        <Breadcrumbs items={[{ label: "Devenir partenaire" }]} />

        <section className="relative grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl bg-hero text-white md:min-h-[400px] md:grid-cols-[560fr_640fr]">
          <div className="relative z-10 flex flex-col justify-center gap-4 p-6 md:p-14">
            <p className="text-xs leading-4 font-bold tracking-[0.12em] text-gold-400 uppercase">ESPACE PROFESSIONNEL</p>
            <h1 className="font-display text-[34px] leading-[40px] font-semibold md:text-[46px] md:leading-[52px]">Vendez MYCA dans votre boutique</h1>
            <p className="max-w-[500px] text-base leading-6">
              Deux modèles au choix : dropshipping sans stock ou achat de stock au tarif professionnel. MYCA prépare et expédie.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#candidature" className={`${btnPrimary} min-h-12 px-6 text-base md:min-h-12`}>
                <PIcon name="arrow-right" />Déposer ma candidature
              </a>
              <Link href="/customer/account/login" className="inline-flex min-h-11 items-center text-sm font-semibold text-white/85 underline underline-offset-2 hover:text-white">
                Déjà partenaire ? Se connecter
              </Link>
            </div>
            <span className={`mt-2 h-1.5 w-28 ${FLAG}`} aria-hidden="true" />
          </div>
          <div className="relative hidden bg-brand-red [clip-path:polygon(56px_0,100%_0,100%_100%,0_100%)] md:block" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/devenir-partenaire.webp" alt="" width={640} height={400} className="absolute inset-0 size-full object-cover [clip-path:polygon(63px_0,100%_0,100%_100%,7px_100%)]" />
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-3">
          {CARDS.map((c) => (
            <section key={c.title} className={`rounded-xl border p-5 shadow-card md:p-6 ${c.dark ? "border-navy-900 bg-navy-900" : "border-line bg-surface"}`}>
              <h2 className={`mb-3 flex items-center gap-3 font-display text-xl leading-7 font-semibold ${c.dark ? "text-white" : "text-navy-900"}`}>
                <span className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${c.dark ? "bg-white/10 text-gold-400" : "bg-gold-100 text-gold-700"}`}>
                  <PIcon name={c.icon} size={24} />
                </span>
                {c.title}
              </h2>
              <ul className={`flex flex-col divide-y ${c.dark ? "divide-white/15" : "divide-line"}`}>
                {c.items.map(([icon, label]) => (
                  <li key={label} className={`flex items-center gap-3 py-2.5 text-[15px] leading-5 ${c.dark ? "text-white/90" : "text-fg"}`}>
                    <PIcon name={icon} className={`shrink-0 ${c.dark ? "text-gold-400" : "text-success"}`} />
                    {label}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="rounded-xl bg-surface-subtle p-5 md:p-7" aria-labelledby="bp-steps-title">
          <h2 id="bp-steps-title" className={`${heading} mb-4 text-2xl leading-8`}>Comment devenir partenaire ?</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([icon, title, text], i) => (
              <li key={title} className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-red text-white"><PIcon name={icon} size={22} /></span>
                <span>
                  <strong className="block text-base leading-6 font-semibold text-navy-900">{i + 1}. {title}</strong>
                  <span className="block text-sm leading-5 text-fg-secondary">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <div id="candidature" className="grid scroll-mt-4 grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-xl border border-line bg-surface p-5 shadow-card md:p-7" aria-labelledby="bp-application-title">
            <h2 id="bp-application-title" className={`${heading} text-2xl leading-8 md:text-[28px] md:leading-9`}>Formulaire de candidature</h2>
            <p className="mt-1 mb-4 text-sm leading-5 text-fg-secondary">Les champs marqués d’un * sont obligatoires.</p>
            <Suspense fallback={<div className="h-[900px] animate-pulse rounded-lg bg-surface-subtle" aria-busy="true" />}>
              <Form />
            </Suspense>
          </section>
          <aside className="flex flex-col gap-4 lg:sticky lg:top-4">
            <div className="relative overflow-hidden rounded-xl bg-navy-900 p-5 text-white">
              <h2 className="font-display text-xl leading-7 font-semibold">Après votre envoi</h2>
              <ul className="mt-3 flex flex-col gap-2.5 pb-2">
                {["Vous recevez un e-mail de confirmation.", "MYCA vérifie votre SIRET et votre activité.", "Vous êtes recontacté pour l’ouverture de votre compte."].map((t) => (
                  <li key={t} className="flex gap-2.5 text-sm leading-5 text-white/85">
                    <PIcon name="check" size={16} className="mt-0.5 shrink-0 text-gold-400" />{t}
                  </li>
                ))}
              </ul>
              <span className={`absolute inset-x-0 bottom-0 h-1.5 ${FLAG}`} aria-hidden="true" />
            </div>
            <div className="flex flex-col items-start gap-2 rounded-xl border border-line bg-surface p-5 shadow-card">
              <p className="font-display text-lg leading-6 font-semibold text-navy-900">Une question ?</p>
              <p className="text-sm leading-5 text-fg-secondary">L’équipe MYCA répond aux boutiques avant leur candidature.</p>
              <Link href="/contact" className={`${btnSecondary} mt-1 w-full`}><PIcon name="mail" size={16} />Nous contacter</Link>
              <Link href="/faq#b2b" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text underline underline-offset-2">FAQ professionnels</Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
