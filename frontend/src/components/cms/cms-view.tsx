import Link from "@/components/i18n/link";
import type { CmsPage } from "@/lib/catalog";
import { adaptCmsHtml, isCmsTemplateError } from "@/lib/cms-html";
import { FOOTER_COLUMNS } from "@/lib/site";
import { Breadcrumbs, type Crumb } from "@/components/catalog/breadcrumbs";
import { Icon } from "@/components/icon";
import type { Dictionary } from "@/lib/i18n/dictionaries/fr";
import { getI18n } from "@/lib/i18n/server";

/** Rubrique de chaque page de service (surtitre du bandeau et fil d'Ariane), d'après son identifiant Magento. */
const BRAND = new Set(["notre-histoire", "nos-engagements", "qualite-matieres", "passeport-du-vetement"]);
const HELP = new Set(["livraison", "retours-echanges", "faq", "contact"]);
const LEGAL = new Set(["mentions-legales", "cgv", "cgu", "confidentialite", "cookies", "conditions-vente-professionnelles"]);

function section(identifier: string, d: Dictionary): { overline: string; crumbs: Crumb[] } {
  if (BRAND.has(identifier)) return { overline: d.footer.columns.brand, crumbs: [] };
  if (identifier === "aide") return { overline: d.contact.overline, crumbs: [] };
  if (HELP.has(identifier)) return { overline: d.drawer.help, crumbs: [{ label: d.drawer.help, href: "/aide" }] };
  if (LEGAL.has(identifier)) return { overline: d.sitemap.legal, crumbs: [] };
  return { overline: "MYCA", crumbs: [] };
}

/**
 * Page CMS Magento (contenu Page Builder) rendue telle quelle, mise en forme par la feuille .cms-prose (globals.css).
 * Bandeau éditorial : fil d'Ariane prolongé par la bannière du contenu (.myca-rx-hero, qui porte le titre ; surtitre et
 * filet tricolore ajoutés par la feuille via --cms-overline) ; sans bannière, surtitre et titre sont rendus ici.
 */
/**
 * Contenu indisponible : Magento a renvoyé le message d'erreur de son filtre de gabarit à la place du contenu
 * (directive invalide dans la page, à corriger dans l'admin). Message neutre et liens vers les autres pages de la
 * rubrique, plutôt que l'erreur brute.
 */
function UnavailableContent({ page, d }: { page: CmsPage; d: Dictionary }) {
  const brand = FOOTER_COLUMNS.find((c) => c.key === "brand")?.links ?? [];
  const links = brand.filter(([, href]) => href !== `/${page.identifier}`);
  return (
    <div className="flex max-w-[640px] flex-col gap-6">
      {page.meta_description && <p className="type-body text-fg-secondary md:text-base">{page.meta_description}</p>}
      <p className="type-body text-fg-secondary">
        {d.common.contentUpdating}
      </p>
      <ul className="flex flex-col border-t border-line">
        {links.map(([key, href]) => (
          <li key={href} className="border-b border-line">
            <Link href={href} className="group flex min-h-14 items-center justify-between gap-4 text-sm font-medium text-fg">
              {d.footer.links[key]}
              <Icon name="arrow-right" size={16} className="text-fg-muted transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function CmsView({ page }: { page: CmsPage }) {
  const { d } = await getI18n();
  const { overline, crumbs } = section(page.identifier, d);
  const unavailable = isCmsTemplateError(page.content);
  const content = unavailable ? "" : adaptCmsHtml(page.content);
  const hasHero = /class="[^"]*\bmyca-rx-hero\b/.test(content);
  const legal = LEGAL.has(page.identifier);

  return (
    <div className="cms-page">
      <div className="bg-surface-subtle">
        <div className="container-site">
          <Breadcrumbs items={[...crumbs, { label: page.title }]} />
          {!hasHero && (
            <>
              <div className="flex items-center gap-3 pt-2 md:pt-6">
                <span className="flex" aria-hidden="true">
                  <span className="h-0.5 w-4 bg-flag-blue" />
                  <span className="h-0.5 w-4 bg-gray-300" />
                  <span className="h-0.5 w-4 bg-brand-red" />
                </span>
                <p className="type-overline text-accent-text">{overline}</p>
              </div>
              <h1 className="type-display-l max-w-[18ch] pt-4 pb-10 text-fg md:pb-14">{page.content_heading || page.title}</h1>
            </>
          )}
        </div>
      </div>
      <div className="container-site pb-16 md:pb-24">
        {unavailable ? (
          <div className="pt-10 md:pt-14">
            <UnavailableContent page={page} d={d} />
          </div>
        ) : (
          <div
            className={`cms-prose ${legal ? "cms-legal" : ""} ${hasHero ? "" : "pt-10 md:pt-14"}`}
            style={{ "--cms-overline": JSON.stringify(overline) } as React.CSSProperties}
            dangerouslySetInnerHTML={{ __html: content }}
          />
        )}
      </div>
    </div>
  );
}
