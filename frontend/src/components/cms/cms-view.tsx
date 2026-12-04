import type { CmsPage } from "@/lib/catalog";
import { Breadcrumbs, type Crumb } from "@/components/catalog/breadcrumbs";

/** Rubrique de chaque page de service (surtitre du bandeau et fil d'Ariane), d'après son identifiant Magento. */
const BRAND = new Set(["notre-histoire", "nos-engagements", "qualite-matieres", "passeport-du-vetement"]);
const HELP = new Set(["livraison", "retours-echanges", "faq", "contact"]);
const LEGAL = new Set(["mentions-legales", "cgv", "cgu", "confidentialite", "cookies", "conditions-vente-professionnelles"]);

function section(identifier: string): { overline: string; crumbs: Crumb[] } {
  if (BRAND.has(identifier)) return { overline: "La marque", crumbs: [] };
  if (identifier === "aide") return { overline: "Service client", crumbs: [] };
  if (HELP.has(identifier)) return { overline: "Aide & services", crumbs: [{ label: "Aide & services", href: "/aide" }] };
  if (LEGAL.has(identifier)) return { overline: "Informations légales", crumbs: [] };
  return { overline: "MYCA", crumbs: [] };
}

/**
 * Page CMS Magento (contenu Page Builder) rendue telle quelle, mise en forme par la feuille .cms-prose (globals.css).
 * Bandeau éditorial : fil d'Ariane prolongé par la bannière du contenu (.myca-rx-hero, qui porte le titre ; surtitre et
 * filet tricolore ajoutés par la feuille via --cms-overline) ; sans bannière, surtitre et titre sont rendus ici.
 */
export function CmsView({ page }: { page: CmsPage }) {
  const { overline, crumbs } = section(page.identifier);
  const hasHero = /class="[^"]*\bmyca-rx-hero\b/.test(page.content);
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
        <div
          className={`cms-prose ${legal ? "cms-legal" : ""} ${hasHero ? "" : "pt-10 md:pt-14"}`}
          style={{ "--cms-overline": JSON.stringify(overline) } as React.CSSProperties}
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </div>
    </div>
  );
}
