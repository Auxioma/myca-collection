import Link from "@/components/i18n/link";
import { getI18n } from "@/lib/i18n/server";

export type Crumb = { label: string; href?: string };

/** Fil d'Ariane (avec données structurées BreadcrumbList, adresses dans la langue de la page). */
export async function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  const { d, href } = await getI18n();
  const all: Crumb[] = [{ label: d.common.home, href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: href(c.href) } : {}),
    })),
  };

  return (
    <nav aria-label={d.common.breadcrumb} className={`py-4 text-xs leading-5 text-fg-muted ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {all.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-line-strong">/</span>}
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="transition-colors duration-200 hover:text-fg">{c.label}</Link>
            ) : (
              <span aria-current={i === all.length - 1 ? "page" : undefined} className="truncate text-fg-secondary">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}
