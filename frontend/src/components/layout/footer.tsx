import Link from "next/link";
import { FOOTER_COLUMNS, LEGAL_LINKS, REASSURANCE, SOCIALS } from "@/lib/site";
import { Icon } from "@/components/icon";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

function Tricolour({ className = "" }: { className?: string }) {
  return (
    <span className={`flex ${className}`} aria-hidden="true">
      <span className="h-0.5 w-6 bg-flag-blue" />
      <span className="h-0.5 w-6 bg-white" />
      <span className="h-0.5 w-6 bg-brand-red" />
    </span>
  );
}

function Socials() {
  // Les URL des réseaux sont à renseigner (config Magento « Myca > Réseaux » côté thème Hyvä).
  return (
    <ul className="-ms-1 flex gap-1" aria-label="MYCA sur les réseaux sociaux">
      {SOCIALS.map(([icon, label]) => (
        <li key={icon}>
          <span className="inline-flex size-11 items-center justify-center text-white/55" role="img" aria-label={label}>
            <Icon name={icon} size={18} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Bandeau de réassurance en tête du pied de page (mêmes engagements que le site). */
function Reassurance() {
  return (
    <div className="border-b border-white/10">
      <ul className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-4 gap-y-7 px-4 py-8 md:px-10 xl:grid-cols-4 xl:py-10 2xl:px-12">
        {REASSURANCE.map((r) => (
          <li key={r.title} className="flex flex-col items-center gap-3 text-center xl:flex-row xl:justify-center xl:gap-4 xl:text-start">
            <Icon name={r.icon} size={22} className="shrink-0 text-gold-400" />
            <span>
              <span className="block text-[11px] leading-4 font-semibold tracking-[0.16em] uppercase">{r.title}</span>
              <span className="mt-1 block text-[13px] leading-[18px] text-white/60">{r.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Pied de page : réassurance, marque et newsletter, rubriques (accordéon en mobile, toujours dépliées
 * à partir de 768 px), barre légale.
 */
export function Footer() {
  return (
    <footer className="bg-shell text-white">
      <Reassurance />

      <div className="mx-auto max-w-[1600px] px-4 md:px-10 2xl:px-12">
        <div className="grid gap-10 border-b border-white/10 py-10 md:py-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:items-end xl:gap-20 xl:py-14">
          <div className="flex flex-col items-center gap-5 text-center md:items-start md:text-start">
            <div className="flex flex-col items-center gap-3 md:items-start">
              <Logo className="-ms-1" />
              <Tricolour />
            </div>
            <p className="max-w-[320px] text-sm leading-6 text-white/70">
              MYCA, une marque française au service du style et de la performance.
            </p>
            <Socials />
          </div>

          <div className="flex flex-col gap-4 md:max-w-md xl:ms-auto xl:w-full xl:max-w-[460px]">
            <h2 className="text-[11px] leading-4 font-semibold tracking-[0.2em] text-gold-400 uppercase" id="footer-newsletter">
              Newsletter
            </h2>
            <p className="font-display text-2xl leading-8 text-white">Restez connecté à l’univers MYCA</p>
            <NewsletterForm labelledBy="footer-newsletter" />
            <p className="text-[11px] leading-4 text-white/55">
              Consentement révocable à tout moment.{" "}
              <Link href="/confidentialite" className="underline underline-offset-2 hover:text-white">Confidentialité</Link>
            </p>
          </div>
        </div>

        <div className="grid py-4 md:grid-cols-3 md:gap-8 md:py-12 xl:gap-16">
          {FOOTER_COLUMNS.map((col) => (
            <details key={col.title} className="footer-col group border-b border-white/10 last:border-b-0 md:border-b-0 md:[&>summary]:pointer-events-none">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between md:min-h-0 [&::-webkit-details-marker]:hidden">
                <h2 className="text-[11px] leading-4 font-semibold tracking-[0.2em] uppercase">{col.title}</h2>
                <Icon name="chevron-down" size={16} className="text-white/60 transition-transform duration-300 ease-premium group-open:rotate-180 md:hidden" />
              </summary>
              <ul className="flex flex-col pb-4 md:mt-5 md:gap-2.5 md:pb-0">
                {col.links.map(([label, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center text-sm leading-5 text-white/70 transition-colors duration-200 hover:text-white md:min-h-0"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>

        <div className="flex flex-col items-center gap-4 border-t border-white/10 py-6 md:flex-row-reverse md:justify-between md:gap-8">
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 md:justify-end">
            {LEGAL_LINKS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-8 items-center text-xs leading-4 text-white/60 transition-colors duration-200 hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="flex items-center gap-3 text-xs text-white/50">
            <Tricolour className="[&>span]:w-2.5" />
            © MYCA. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
