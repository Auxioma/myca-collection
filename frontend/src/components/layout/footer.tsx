import Link from "next/link";
import { FOOTER_COLUMNS, LEGAL_LINKS, SOCIALS } from "@/lib/site";
import { Icon } from "@/components/icon";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

const divider = "xl:border-s xl:border-white/25 xl:ps-6 2xl:ps-8";

function Socials() {
  // Les URL des réseaux sont à renseigner (config Magento « Myca > Réseaux » côté thème Hyvä).
  return (
    <ul className="-ms-2 flex gap-1" aria-label="MYCA sur les réseaux sociaux">
      {SOCIALS.map(([icon, label]) => (
        <li key={icon}>
          <span className="inline-flex size-11 items-center justify-center opacity-60 md:size-9" role="img" aria-label={label}>
            <Icon name={icon} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Pied de page : marque, rubriques (accordéon en mobile), newsletter, liens légaux. */
export function Footer() {
  return (
    <footer className="bg-shell text-white">
      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 pt-9 pb-8 md:grid-cols-3 md:gap-x-8 md:px-10 xl:grid-cols-[minmax(180px,1fr)_repeat(3,auto)_minmax(220px,300px)] xl:gap-x-6 xl:pt-11 2xl:gap-x-8 2xl:px-12">
        <div className="flex flex-col items-center gap-4 text-center md:col-span-3 md:items-start md:text-start xl:col-span-1">
          <div className="flex flex-col items-center gap-2.5 md:items-start">
            <Logo className="-ms-1" />
            <div className="flex" aria-hidden="true">
              <span className="h-1.5 w-10 bg-flag-blue" />
              <span className="h-1.5 w-10 bg-white" />
              <span className="h-1.5 w-10 bg-brand-red" />
            </div>
          </div>
          <p className="max-w-[260px] text-sm leading-5 text-white/85">
            MYCA, une marque française au service du style et de la performance.
          </p>
          <Socials />
        </div>

        {FOOTER_COLUMNS.map((col) => (
          <details key={col.title} className={`footer-col group border-b border-white/20 md:border-b-0 ${divider} md:[&>summary]:pointer-events-none`}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-[15px] leading-5 font-semibold md:min-h-0 [&::-webkit-details-marker]:hidden">
              <h2>{col.title}</h2>
              <Icon name="chevron-down" size={16} className="transition-transform group-open:rotate-180 md:hidden" />
            </summary>
            <ul className="flex flex-col gap-1 pb-3 md:mt-3 md:gap-2 md:pb-0">
              {col.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="block py-1.5 text-sm leading-5 text-white/90 hover:text-white hover:underline md:py-0 xl:whitespace-nowrap">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}

        <div className={`flex flex-col gap-3 md:col-span-3 xl:col-span-1 ${divider}`}>
          <h2 className="text-[15px] leading-5 font-semibold" id="footer-newsletter">Newsletter</h2>
          <p className="text-sm leading-5 text-white/85">Restez connecté à l’univers MYCA</p>
          <NewsletterForm labelledBy="footer-newsletter" />
          <p className="max-w-[260px] text-[11px] leading-4 text-white/60">
            Consentement révocable à tout moment.{" "}
            <Link href="/confidentialite" className="underline hover:text-white">Confidentialité</Link>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-4 md:px-10 2xl:px-12">
        <div className="flex flex-col items-center gap-3 border-t border-white/25 py-5">
          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] leading-[18px]">
            {LEGAL_LINKS.map(([label, href], i) => (
              <li key={href} className="flex items-center gap-x-3">
                {i > 0 && <span className="text-white/40" aria-hidden="true">|</span>}
                <Link href={href} className="text-white/85 hover:text-white hover:underline">{label}</Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-white/60">© MYCA. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
