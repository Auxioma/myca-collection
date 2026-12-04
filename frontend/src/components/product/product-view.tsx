import Link from "next/link";
import {
  attr,
  attrValues,
  categoryHref,
  formatPrice,
  getOptionLabels,
  type Product,
} from "@/lib/catalog";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { ProductGrid } from "@/components/catalog/product-card";
import { Icon, type IconName } from "@/components/icon";
import { Gallery } from "./gallery";
import { Purchase } from "./purchase";
import { Tabs, type Tab } from "./tabs";

/** Consignes d'entretien : mêmes codes et libellés que Myca\Catalog\Model\Source\CareInstruction. */
const CARE: Record<string, string> = {
  "wash-30-delicate": "Lavage en machine à 30 °C (programme délicat)",
  "wash-30": "Lavage en machine à 30 °C",
  "wash-40": "Lavage en machine à 40 °C",
  "hand-wash": "Lavage à la main",
  "no-bleach": "Ne pas utiliser de javel",
  "no-tumble-dry": "Ne pas passer au sèche-linge",
  "iron-low": "Repassage à basse température (max. 110 °C), sur l’envers",
  "iron-medium": "Repassage à température moyenne (max. 150 °C)",
  "no-iron": "Ne pas repasser",
  "no-dry-clean": "Ne pas nettoyer à sec",
  "dry-clean": "Nettoyage à sec professionnel",
  "line-dry": "Séchage à l’air libre, sur cintre",
  "flat-dry": "Séchage à plat",
};

const SPECS: [string, string][] = [
  ["myca_composition", "Composition"],
  ["myca_grammage", "Grammage"],
  ["myca_touch", "Toucher"],
  ["myca_breathability", "Respirabilité"],
  ["myca_elasticity", "Élasticité"],
  ["myca_finishes", "Finitions"],
];

const PERKS: [IconName, string, string][] = [
  ["truck", "Point relais offert", "dès 100 € TTC*"],
  ["rotate-ccw", "Rétractation", "14 jours"],
  ["lock", "Paiement", "sécurisé"],
  ["badge-check", "Qualité", "premium"],
];

function Stars({ value }: { value: number }) {
  const full = Math.round(value / 20);
  return (
    <span className="flex text-gold-500" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < full ? "" : "text-line-strong"}>★</span>
      ))}
    </span>
  );
}

function MaterialsPanel({ product }: { product: Product }) {
  const fabric = attr(product, "myca_fabric");
  const fabricText = attr(product, "myca_fabric_description");
  const specs = SPECS.map(([code, label]) => [label, attr(product, code)] as const).filter(([, v]) => v);
  const care = attrValues(product, "myca_care").filter((c) => CARE[c]);
  const tips = attr(product, "myca_care_tips").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const legacy = attr(product, "myca_materials");

  if (!fabric && !specs.length && !care.length) {
    return <div className="prose-myca max-w-2xl" dangerouslySetInnerHTML={{ __html: legacy }} />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-lg border border-line p-5">
        <h3 className="text-lg font-semibold">Matières & qualité</h3>
        {fabric && <p className="mt-3 font-semibold">{fabric}</p>}
        {fabricText && <p className="mt-1.5 text-sm leading-6 text-fg-secondary">{fabricText}</p>}
        {specs.length > 0 && (
          <dl className="mt-4 grid grid-cols-2 gap-3">
            {specs.map(([label, value]) => (
              <div key={label} className="rounded-md bg-surface-subtle p-3">
                <dt className="text-xs text-fg-muted">{label}</dt>
                <dd className="text-sm font-semibold">{value.replace(" %", " %")}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      <section className="rounded-lg border border-line p-5">
        <h3 className="text-lg font-semibold">Entretien – conseils de lavage</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {care.map((code) => (
            <li key={code} className="flex items-center gap-3 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/svg/care-${code}.svg`} alt="" width={32} height={32} className="size-8 shrink-0" />
              {CARE[code]}
            </li>
          ))}
        </ul>
        {tips.length > 0 && (
          <div className="mt-4 rounded-md bg-gold-100 p-4">
            <h4 className="text-sm font-semibold">Nos conseils MYCA</h4>
            <ul className="mt-1.5 list-disc ps-5 text-sm leading-6 text-fg-secondary">
              {tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

export async function ProductView({ product }: { product: Product }) {
  const collections = await getOptionLabels("myca_collection");
  const collection = product.myca_collection ? collections[String(product.myca_collection)] : undefined;
  const { final_price, regular_price } = product.price_range.minimum_price;
  const onSale = final_price.value < regular_price.value;
  const tagline = attr(product, "myca_tagline");

  const category = [...product.categories].sort((a, b) => (b.breadcrumbs?.length ?? 0) - (a.breadcrumbs?.length ?? 0))[0];
  const crumbs = [
    ...(category?.breadcrumbs ?? []).map((b) => ({ label: b.category_name, href: categoryHref(b.category_url_path) })),
    ...(category ? [{ label: category.name, href: categoryHref(category.url_path) }] : []),
    { label: product.name },
  ];

  const images = product.media_gallery
    .filter((m) => !m.disabled)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  const hasMaterials = Boolean(attr(product, "myca_materials") || attr(product, "myca_fabric") || attrValues(product, "myca_care").length);

  const tabs: Tab[] = [
    {
      id: "description",
      label: "Description",
      content: (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div>
            <h2 className="text-xl font-semibold">
              {collection ? `Le ${product.name} – Collection ${collection}` : product.name}
            </h2>
            <div className="prose-myca mt-2" dangerouslySetInnerHTML={{ __html: product.description?.html ?? "" }} />
          </div>
          <Link href="/passeport-du-vetement" className="group flex items-center gap-4 self-start rounded-lg border-2 border-gold-500 bg-gold-100/40 p-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-gold-700 text-white">
              <Icon name="badge-check" size={26} />
            </span>
            <span className="flex-1">
              <span className="block font-display text-lg leading-6 font-semibold text-navy-900">Passeport du vêtement</span>
              <span className="block text-sm text-fg-secondary">& certificat d’authenticité</span>
            </span>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold-700 text-white">
              <Icon name="chevron-right" size={16} />
            </span>
          </Link>
        </div>
      ),
    },
    {
      id: "passport",
      label: "Passeport & certificat",
      content: (
        <div className="max-w-2xl text-[15px] leading-6 text-fg-secondary">
          <p>
            Chaque pièce MYCA est accompagnée d’un passeport numérique, consultable par QR code : origine, contrôles qualité et
            certificat d’authenticité.
          </p>
          <Link href="/passeport-du-vetement" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-text hover:underline">
            Découvrir le passeport du vêtement <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      ),
    },
    ...(hasMaterials ? [{ id: "materials", label: "Matières & entretien", content: <MaterialsPanel product={product} /> }] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    image: images.map((i) => i.url),
    brand: { "@type": "Brand", name: "MYCA" },
    offers: {
      "@type": "Offer",
      priceCurrency: final_price.currency,
      price: final_price.value,
      availability: product.stock_status === "IN_STOCK" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="container-site pb-28 lg:pb-14">
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <Gallery images={images} name={product.name} />

        <div className="flex flex-col gap-4">
          {collection && (
            <p className="w-fit rounded-md bg-brand-red px-3 py-1 text-sm font-semibold text-white">Collection {collection}</p>
          )}
          <div>
            <h1 className="text-[30px] leading-9 font-semibold md:text-[36px] md:leading-[1.15]">{product.name}</h1>
            {tagline && <p className="mt-1 text-[15px] text-fg-secondary">{tagline}</p>}
          </div>
          <div className="flex items-baseline gap-3" role="group" aria-label="Prix">
            <span className="text-[30px] font-bold text-navy-900 tabular-nums">{formatPrice(final_price)}</span>
            {onSale && <s className="text-lg text-fg-muted">{formatPrice(regular_price)}</s>}
          </div>
          {product.review_count > 0 && (
            <a href="#avis" className="flex items-center gap-2 text-sm">
              <Stars value={product.rating_summary} />
              <span className="underline">{product.review_count} avis</span>
            </a>
          )}
          {product.short_description?.html && (
            <div className="border-b border-line pb-4 text-[15px] leading-6 text-fg-secondary" dangerouslySetInnerHTML={{ __html: product.short_description.html }} />
          )}

          <Purchase
            sku={product.sku}
            inStock={product.stock_status === "IN_STOCK"}
            options={product.configurable_options}
            variants={product.variants}
          />

          <ul className="grid grid-cols-4 divide-x divide-line rounded-lg border border-line bg-surface-subtle py-3" aria-label="Nos engagements">
            {PERKS.map(([icon, title, text]) => (
              <li key={title} className="flex flex-col items-center gap-1 px-1 text-center">
                <Icon name={icon} size={22} className="text-gold-700" />
                <span className="text-xs font-semibold">{title}</span>
                <span className="text-[11px] text-fg-muted">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mt-10" aria-label="Informations produit">
        <Tabs tabs={tabs} />
      </section>

      <section id="avis" className="mt-10 scroll-mt-20">
        <h2 className="text-[26px] leading-8 font-semibold">Avis clients</h2>
        {product.reviews.items.length === 0 ? (
          <p className="mt-2 text-sm text-fg-secondary">Aucun avis pour le moment.</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {product.reviews.items.map((r) => (
              <li key={`${r.nickname}-${r.created_at}`} className="rounded-lg border border-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{r.summary}</p>
                  <Stars value={r.average_rating} />
                </div>
                <p className="mt-1 text-xs text-fg-muted">
                  {r.nickname} · {new Date(r.created_at.replace(" ", "T")).toLocaleDateString("fr-FR")}
                </p>
                <p className="mt-2 text-sm leading-6 text-fg-secondary">{r.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {(product.related_products?.length ?? 0) > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-[26px] leading-8 font-semibold">Vous aimerez aussi</h2>
          <ProductGrid products={product.related_products!.slice(0, 4)} collections={collections} />
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
