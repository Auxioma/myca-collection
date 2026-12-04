import Link from "next/link";
import { Icon } from "@/components/icon";

export type Crumb = { label: string; href?: string };

/** Fil d'Ariane (avec données structurées BreadcrumbList). */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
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
    <nav aria-label="Fil d’Ariane" className="py-3 text-[13px] text-fg-secondary">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" aria-label="Accueil" className="inline-flex items-center hover:text-fg">
            <Icon name="home" size={15} />
          </Link>
        </li>
        {all.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
            <Icon name="chevron-right" size={13} className="text-fg-muted" />
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="hover:text-fg hover:underline">{c.label}</Link>
            ) : (
              <span aria-current={i === all.length - 1 ? "page" : undefined} className="font-medium text-fg">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}
