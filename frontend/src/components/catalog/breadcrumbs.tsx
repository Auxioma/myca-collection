import Link from "next/link";

export type Crumb = { label: string; href?: string };

/** Fil d'Ariane (avec données structurées BreadcrumbList). */
export function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  const all: Crumb[] = [{ label: "Accueil", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: c.href } : {}),
    })),
  };

  return (
    <nav aria-label="Fil d’Ariane" className={`py-4 text-xs leading-5 text-fg-muted ${className}`}>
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
