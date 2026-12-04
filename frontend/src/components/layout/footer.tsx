import Link from "@/components/i18n/link";
import { FOOTER_COLUMNS, LEGAL_LINKS, REASSURANCE } from "@/lib/site";
import { Icon } from "@/components/icon";
import { LanguageMenu } from "@/components/i18n/language-switcher";
import { getI18n } from "@/lib/i18n/server";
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

/** Bandeau de réassurance en tête du pied de page (mêmes engagements que le site). */
async function Reassurance() {
  const { d } = await getI18n();
  return (
    <div className="border-b border-white/10">
      <ul className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-4 gap-y-7 px-4 py-8 md:px-10 xl:grid-cols-4 xl:py-10 2xl:px-12">
        {REASSURANCE.map((r) => (
          <li key={r.key} className="flex flex-col items-center gap-3 text-center xl:flex-row xl:justify-center xl:gap-4 xl:text-start">
            <Icon name={r.icon} size={22} className="shrink-0 text-gold-400" />
            <span>
              <span className="block text-[11px] leading-4 font-semibold tracking-[0.16em] uppercase">{d.reassurance[r.key].title}</span>
              <span className="mt-1 block text-[13px] leading-[18px] text-white/60">{d.reassurance[r.key].text}</span>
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
export async function Footer() {
  const { d } = await getI18n();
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
              {d.footer.brandLine}
            </p>
            {/* Réseaux sociaux : aucune adresse configurée dans Magento (myca_site/footer/*), comme le pied de page Hyvä
                qui ne les rend pas en liens sans adresse ; pas d'icônes décoratives sans lien. */}
          </div>

          <div className="flex flex-col gap-4 md:max-w-md xl:ms-auto xl:w-full xl:max-w-[460px]">
            <h2 className="text-[11px] leading-4 font-semibold tracking-[0.2em] text-gold-400 uppercase" id="footer-newsletter">
              {d.footer.newsletter}
            </h2>
            <p className="font-display text-2xl leading-8 text-white">{d.footer.newsletterTitle}</p>
            <NewsletterForm labelledBy="footer-newsletter" />
            <p className="text-[11px] leading-4 text-white/55">
              {d.footer.consent}{" "}
              <Link href="/confidentialite" className="underline underline-offset-2 hover:text-white">{d.footer.privacy}</Link>
            </p>
          </div>
        </div>

        <div className="grid py-4 md:grid-cols-3 md:gap-8 md:py-12 xl:gap-16">
          {FOOTER_COLUMNS.map((col) => (
            <details key={col.key} className="footer-col group border-b border-white/10 last:border-b-0 md:border-b-0 md:[&>summary]:pointer-events-none">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between md:min-h-0 [&::-webkit-details-marker]:hidden">
                <h2 className="text-[11px] leading-4 font-semibold tracking-[0.2em] uppercase">{d.footer.columns[col.key]}</h2>
                <Icon name="chevron-down" size={16} className="text-white/60 transition-transform duration-300 ease-premium group-open:rotate-180 md:hidden" />
              </summary>
              <ul className="flex flex-col pb-4 md:mt-5 md:gap-2.5 md:pb-0">
                {col.links.map(([key, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center text-sm leading-5 text-white/70 transition-colors duration-200 hover:text-white md:min-h-0"
                    >
                      {d.footer.links[key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>

        <div className="flex flex-col items-center gap-4 border-t border-white/10 py-6 md:flex-row-reverse md:justify-between md:gap-8">
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 md:justify-end">
            {LEGAL_LINKS.map(([key, href]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-8 items-center text-xs leading-4 text-white/60 transition-colors duration-200 hover:text-white">
                  {d.footer.legal[key]}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-col items-center gap-2 md:flex-row md:gap-6">
            <p className="flex items-center gap-3 text-xs text-white/50">
              <Tricolour className="[&>span]:w-2.5" />
              {d.footer.rights}
            </p>
            <LanguageMenu tone="light" />
          </div>
        </div>
      </div>
    </footer>
  );
}
