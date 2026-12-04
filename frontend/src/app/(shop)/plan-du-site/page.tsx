import type { Metadata } from "next";
import Link from "next/link";
import { categoryHref, getMenu } from "@/lib/catalog";
import { FOOTER_COLUMNS, LEGAL_LINKS, OG_DEFAULTS } from "@/lib/site";
import { ListingHeader } from "@/components/catalog/listing-header";

const DESCRIPTION =
  "Toutes les pages du site MYCA : collections et catégories, la marque, aide et services, espace client et informations légales.";

export const metadata: Metadata = {
  title: "Plan du site",
  description: DESCRIPTION,
  alternates: { canonical: "/plan-du-site" },
  openGraph: { ...OG_DEFAULTS, title: "Plan du site", description: DESCRIPTION, url: "/plan-du-site" },
};

type Group = { title: string; links: [string, string][] };

/** Liens de l'espace client (mêmes intitulés que sa navigation). */
const ACCOUNT_LINKS: [string, string][] = [
  ["Connexion", "/customer/account/login"],
  ["Créer un compte", "/customer/account/create"],
  ["Tableau de bord", "/customer/account"],
  ["Mes commandes", "/sales/order/history"],
  ["Mes favoris", "/wishlist"],
  ["Mes passeports MYCA", "/passeport/mes"],
  ["Mon panier", "/checkout/cart"],
];

function LinkGroup({ group, id }: { group: Group; id: string }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 border-t border-fg pt-5">
      <h2 id={id} className="type-overline text-fg">
        {group.title}
      </h2>
      <ul className="flex flex-col">
        {group.links.map(([label, href]) => (
          <li key={href}>
            <Link
              href={href}
              className="inline-flex min-h-10 items-center text-sm leading-5 text-fg-secondary underline-offset-4 transition-colors duration-200 hover:text-fg hover:underline"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Plan du site : catégories du menu Magento, rubriques du pied de page, espace client et pages légales. */
export default async function SitemapPage() {
  const menu = await getMenu();
  const visible = (nodes: typeof menu = []) => nodes.filter((c) => c.include_in_menu !== 0);

  const collections = menu.find((c) => c.url_path === "collections");
  const shop = menu.filter((c) => c !== collections);
  const groups: Group[] = [
    { title: "Boutique", links: shop.map((c) => [c.name, categoryHref(c.url_path)]) },
    ...(collections
      ? [
          {
            title: collections.name,
            links: [
              ["Toutes les collections", categoryHref(collections.url_path)] as [string, string],
              ...visible(collections.children).map((c): [string, string] => [c.name, categoryHref(c.url_path)]),
            ],
          },
        ]
      : []),
    ...FOOTER_COLUMNS.filter((col) => col.title !== "Collections"),
    { title: "Espace client", links: ACCOUNT_LINKS },
    { title: "Informations légales", links: LEGAL_LINKS.filter(([, href]) => href !== "/plan-du-site") },
  ];

  return (
    <>
      <ListingHeader crumbs={[{ label: "Plan du site" }]} overline="MYCA" title="Plan du site" text={DESCRIPTION} />
      <div className="container-site section-y-sm">
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g, i) => (
            <LinkGroup key={g.title} group={g} id={`plan-${i}`} />
          ))}
        </div>
      </div>
    </>
  );
}
