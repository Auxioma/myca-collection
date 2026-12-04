import Link from "@/components/i18n/link";
import {
  attr,
  attrValues,
  categoryHref,
  getOptionLabels,
  type Product,
} from "@/lib/catalog";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { ProductGrid } from "@/components/catalog/product-card";
import { SectionHeading } from "@/components/home/sections";
import { Icon } from "@/components/icon";
import { REASSURANCE } from "@/lib/site";
import type { Dictionary } from "@/lib/i18n/dictionaries/fr";
import { getI18n } from "@/lib/i18n/server";
import { getWishlistStatus } from "@/lib/wishlist";
import { Gallery } from "./gallery";
import { Purchase } from "./purchase";
import { Tabs, type Tab } from "./tabs";

/** Consignes d'entretien : mêmes codes que Myca\Catalog\Model\Source\CareInstruction (libellés : product.care). */
type CareCode = keyof Dictionary["product"]["care"];
const isCare = (code: string, d: Dictionary): code is CareCode => code in d.product.care;

/** Caractéristiques affichées (libellés : product.specs). */
const SPECS = ["myca_composition", "myca_grammage", "myca_touch", "myca_breathability", "myca_elasticity", "myca_finishes"] as const;

/* Réassurance (textes de lib/site.ts) ; le passeport a sa propre mention juste en dessous. */
const PERKS = REASSURANCE.filter((r) => r.icon !== "badge-check");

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

function MaterialsPanel({ product, d }: { product: Product; d: Dictionary }) {
  const fabric = attr(product, "myca_fabric");
  const fabricText = attr(product, "myca_fabric_description");
  const specs = SPECS.map((code) => [d.product.specs[code], attr(product, code)] as const).filter(([, v]) => v);
  const care = attrValues(product, "myca_care").filter((c): c is CareCode => isCare(c, d));
  const tips = attr(product, "myca_care_tips").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const legacy = attr(product, "myca_materials");

  if (!fabric && !specs.length && !care.length) {
    return <div className="prose-myca" dangerouslySetInnerHTML={{ __html: legacy }} />;
  }

  return (
    <div className="flex flex-col gap-7">
      <section>
        <h3 className="type-overline text-fg-muted">{d.product.materialsTitle}</h3>
        {fabric && <p className="mt-3 font-display text-lg leading-6">{fabric}</p>}
        {fabricText && <p className="type-body mt-2 text-fg-secondary">{fabricText}</p>}
        {specs.length > 0 && (
          <dl className="mt-4 border-t border-line">
            {specs.map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm">
                <dt className="text-fg-muted">{label}</dt>
                <dd className="text-end font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      {(care.length > 0 || tips.length > 0) && (
        <section>
          <h3 className="type-overline text-fg-muted">{d.product.careTitle}</h3>
          {care.length > 0 && (
            <ul className="mt-3 grid gap-2.5">
              {care.map((code) => (
                <li key={code} className="flex items-center gap-3 text-sm text-fg-secondary">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/svg/care-${code}.svg`} alt="" width={28} height={28} className="size-7 shrink-0" />
                  {d.product.care[code]}
                </li>
              ))}
            </ul>
          )}
          {tips.length > 0 && (
            <div className="mt-5 border-s-2 border-gold-500 bg-gold-100/50 px-4 py-3.5">
              <h4 className="text-sm font-semibold">{d.product.tipsTitle}</h4>
              <ul className="mt-1.5 list-disc ps-5 text-sm leading-6 text-fg-secondary">
                {tips.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export async function ProductView({ product }: { product: Product }) {
  const [collections, { d, price, date, tn }] = await Promise.all([getOptionLabels("myca_collection"), getI18n()]);
  const p = d.product;
  const collection = product.myca_collection ? collections[String(product.myca_collection)] : undefined;
  const { final_price, regular_price } = product.price_range.minimum_price;
  const onSale = final_price.value < regular_price.value;
  const discount = onSale && regular_price.value > 0 ? Math.round((1 - final_price.value / regular_price.value) * 100) : 0;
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
      label: p.tabs.description,
      content: (
        <div>
          <h2 className="font-display text-xl leading-7">
            {collection ? p.descriptionTitle.replace("{name}", product.name).replace("{collection}", collection) : product.name}
          </h2>
          <div className="prose-myca mt-3" dangerouslySetInnerHTML={{ __html: product.description?.html ?? "" }} />
        </div>
      ),
    },
    {
      id: "passport",
      label: p.tabs.passport,
      content: (
        <div className="type-body text-fg-secondary">
          <p>{p.passportText}</p>
          <Link href="/passeport-du-vetement" className="btn-link mt-3 text-fg">
            <span>{p.passportCta}</span> <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      ),
    },
    ...(hasMaterials ? [{ id: "materials", label: p.tabs.materials, content: <MaterialsPanel product={product} d={d} /> }] : []),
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

  const related = product.related_products ?? [];

  return (
    <div className="container-site pb-16 lg:pb-24">
      <Breadcrumbs items={crumbs} />

      {/* Deux colonnes collantes (lg) : la plus courte reste à l'écran pendant que l'autre défile. */}
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] xl:gap-20">
        <div className="lg:sticky lg:top-[4.5rem] lg:self-start">
          <Gallery images={images} name={product.name} />
        </div>

        <div className="flex flex-col lg:sticky lg:top-[4.5rem] lg:self-start lg:pt-2">
          {collection && <p className="type-overline text-accent-text">{p.collection.replace("{name}", collection)}</p>}
          <h1 className="type-display-m mt-3">{product.name}</h1>
          {tagline && <p className="type-body mt-2 text-fg-secondary">{tagline}</p>}
          <p className="mt-2 text-xs tracking-wide text-fg-muted">{p.ref.replace("{sku}", product.sku)}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2" role="group" aria-label={d.common.price}>
            <span className={`text-2xl font-semibold tabular-nums ${onSale ? "text-accent-text" : "text-fg"}`}>{price(final_price)}</span>
            {onSale && (
              <>
                <s className="text-base text-fg-muted tabular-nums">
                  <span className="sr-only">{d.common.originalPrice} </span>
                  {price(regular_price)}
                </s>
                {discount > 0 && (
                  <span className="bg-red-600 px-1.5 py-1 text-[11px] leading-none font-semibold tracking-[0.12em] text-white">
                    {"\u2212"}{discount}{"\u202F"}%
                  </span>
                )}
              </>
            )}
          </div>
          {product.review_count > 0 && (
            <a href="#avis" className="mt-3 flex items-center gap-2 text-sm">
              <Stars value={product.rating_summary} />
              <span className="underline underline-offset-4">{tn(p.reviews, product.review_count)}</span>
            </a>
          )}
          {product.short_description?.html && (
            <div className="type-body mt-5 text-fg-secondary [&_p]:mb-0" dangerouslySetInnerHTML={{ __html: product.short_description.html }} />
          )}

          <div className="mt-7 border-t border-line pt-7">
            <Purchase
              sku={product.sku}
              inStock={product.stock_status === "IN_STOCK"}
              options={product.configurable_options}
              variants={product.variants}
              name={product.name}
              image={images[0]?.url ?? product.small_image?.url}
              price={price(final_price)}
              regularPrice={onSale ? price(regular_price) : undefined}
              wishlist={getWishlistStatus(product.sku)}
            />
          </div>

          <ul className="mt-7 grid gap-3" aria-label={d.common.ourCommitments}>
            {PERKS.map(({ icon, key }) => (
              <li key={key} className="flex items-center gap-3 text-[13px] leading-5">
                <Icon name={icon} size={18} className="shrink-0 text-navy-900" />
                <span>
                  <span className="font-semibold">{d.reassurance[key].title}</span>
                  <span className="text-fg-muted"> · {d.reassurance[key].text}</span>
                </span>
              </li>
            ))}
          </ul>

          <Link
            href="/passeport-du-vetement"
            className="group mt-6 flex items-center gap-4 border border-gold-500/60 bg-gold-100/40 px-4 py-3.5 transition-colors duration-200 hover:border-gold-700"
          >
            <Icon name="badge-check" size={24} className="shrink-0 text-gold-700" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-base leading-5 text-navy-900">{p.passportCard}</span>
              <span className="block text-xs text-fg-secondary">{p.passportCardText}</span>
            </span>
            <Icon name="arrow-right" size={16} className="shrink-0 text-gold-700 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>

          <section className="mt-9" aria-label={p.info}>
            <Tabs tabs={tabs} />
          </section>
        </div>
      </div>

      <section id="avis" className="section-y-sm mt-12 scroll-mt-24 border-t border-line lg:mt-20" aria-labelledby="avis-title">
        <p className="type-overline mb-3 text-accent-text">{p.reviewsOverline}</p>
        <h2 id="avis-title" className="type-display-l">{p.reviewsTitle}</h2>
        {product.reviews.items.length === 0 ? (
          <p className="type-body mt-4 text-fg-secondary">{p.noReviews}</p>
        ) : (
          <ul className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {product.reviews.items.map((r) => (
              <li key={`${r.nickname}-${r.created_at}`} className="border-t border-line pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{r.summary}</p>
                  <Stars value={r.average_rating} />
                </div>
                <p className="mt-1 text-xs text-fg-muted">
                  {r.nickname} · {date(r.created_at, { day: "2-digit", month: "2-digit", year: "numeric" })}
                </p>
                <p className="mt-3 text-sm leading-6 text-fg-secondary">{r.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {related.length > 0 && (
        <section className="border-t border-line pt-12 lg:pt-16" aria-labelledby="related-title">
          <SectionHeading id="related-title" overline={p.relatedOverline} title={p.relatedTitle} />
          <ProductGrid products={related.slice(0, 4)} collections={collections} />
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
