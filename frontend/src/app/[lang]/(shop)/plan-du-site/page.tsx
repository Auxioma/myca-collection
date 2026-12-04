import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { categoryHref, getMenu } from "@/lib/catalog";
import { FOOTER_COLUMNS, LEGAL_LINKS } from "@/lib/site";
import { ListingHeader } from "@/components/catalog/listing-header";
import { alternatesFor, getI18n, ogDefaults } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries/fr";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, d } = await getI18n();
  return {
    title: d.sitemap.title,
    description: d.sitemap.description,
    alternates: alternatesFor(lang, "/plan-du-site"),
    openGraph: {
      ...ogDefaults(lang),
      title: d.sitemap.title,
      description: d.sitemap.description,
      url: localePath(lang, "/plan-du-site"),
    },
  };
}

type Group = { title: string; links: [string, string][] };

/** Liens de l'espace client (mêmes intitulés que sa navigation). */
const ACCOUNT_LINKS: [keyof Dictionary["sitemap"]["accountLinks"], string][] = [
  ["login", "/customer/account/login"],
  ["create", "/customer/account/create"],
  ["dashboard", "/customer/account"],
  ["orders", "/sales/order/history"],
  ["wishlist", "/wishlist"],
  ["passports", "/passeport/mes"],
  ["cart", "/checkout/cart"],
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
  const [menu, { d }] = await Promise.all([getMenu(), getI18n()]);
  const visible = (nodes: typeof menu = []) => nodes.filter((c) => c.include_in_menu !== 0);

  const collections = menu.find((c) => c.url_path === "collections");
  const shop = menu.filter((c) => c !== collections);
  const groups: Group[] = [
    { title: d.sitemap.shop, links: shop.map((c) => [c.name, categoryHref(c.url_path)]) },
    ...(collections
      ? [
          {
            title: collections.name,
            links: [
              [d.sitemap.allCollections, categoryHref(collections.url_path)] as [string, string],
              ...visible(collections.children).map((c): [string, string] => [c.name, categoryHref(c.url_path)]),
            ],
          },
        ]
      : []),
    ...FOOTER_COLUMNS.filter((col) => col.key !== "collections").map((col) => ({
      title: d.footer.columns[col.key],
      links: col.links.map(([key, href]): [string, string] => [d.footer.links[key], href]),
    })),
    { title: d.sitemap.account, links: ACCOUNT_LINKS.map(([key, href]): [string, string] => [d.sitemap.accountLinks[key], href]) },
    {
      title: d.sitemap.legal,
      links: LEGAL_LINKS.filter(([, href]) => href !== "/plan-du-site").map(([key, href]): [string, string] => [d.footer.legal[key], href]),
    },
  ];

  return (
    <>
      <ListingHeader crumbs={[{ label: d.sitemap.title }]} overline="MYCA" title={d.sitemap.title} text={d.sitemap.description} />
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
