import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { getCategoriesByUrlKeys, getOptionLabels, getSelection } from "@/lib/catalog";
import { PRODUCT_TYPE_KEYS, REASSURANCE } from "@/lib/site";
import { alternatesFor, getI18n, ogDefaults } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n/locales";
import { I18nScope } from "@/components/i18n/scope";
import { Icon, type IconName } from "@/components/icon";
import { HeroCarousel, type HeroSlide } from "@/components/home/hero-carousel";
import { CategoryMosaic, CollectionCards, SectionHeading } from "@/components/home/sections";
import { ProductCarousel } from "@/components/home/product-carousel";
import { Reveal } from "@/components/home/reveal";
import { ProductCard } from "@/components/catalog/product-card";

/*
 * Accueil. Textes repris de la page CMS « home » du thème Hyvä (étape 1 de la migration), traduits dans les
 * dictionnaires (home.*) ; produits et catégories lus en direct dans Magento, dans la vue de la langue.
 */

/** Liens et visuels des diapositives (textes : home.slides, dans le même ordre). */
const SLIDE_MEDIA = [
  { primary: "/collections/espana-hidalgo", secondary: "/myca-signature", image: "/media/wysiwyg/myca/accueil-banniere.webp" },
  { primary: "/myca-signature", secondary: "/collections", image: "/media/wysiwyg/myca/accueil-signature-portrait.webp" },
  { primary: "/passeport-du-vetement", secondary: "/nos-engagements", image: "/media/wysiwyg/myca/accueil-histoire.webp" },
];

// Titre et description par défaut du layout racine ; adresse canonique, variantes de langue et visuel de partage.
export async function generateMetadata(): Promise<Metadata> {
  const { lang, d } = await getI18n();
  return {
    alternates: alternatesFor(lang, "/"),
    openGraph: {
      ...ogDefaults(lang),
      title: d.meta.siteTitle,
      description: d.meta.siteDescription,
      url: localePath(lang, "/"),
      images: [{ url: "/media/wysiwyg/myca/accueil-banniere.webp", alt: d.home.slides[0].alt }],
    },
  };
}

const STORY_ICONS: IconName[] = ["badge-check", "layers", "check"];

export default async function HomePage() {
  const { d } = await getI18n();
  const h = d.home;
  const slides: HeroSlide[] = h.slides.map((text, i) => ({
    ...text,
    primary: [text.primary, SLIDE_MEDIA[i].primary],
    secondary: [text.secondary, SLIDE_MEDIA[i].secondary],
    image: SLIDE_MEDIA[i].image,
  }));
  const [types, collections, bestSellers, news, collectionLabels] = await Promise.all([
    getCategoriesByUrlKeys(PRODUCT_TYPE_KEYS),
    getCategoriesByUrlKeys(["espana-hidalgo", "england-westminster", "grece-poseidon"]),
    getSelection("BEST_SELLERS"),
    getSelection("NEW", 8),
    getOptionLabels("myca_collection"),
  ]);

  return (
    <I18nScope namespaces={["home"]}>
    <div className="flex flex-col">
      {/* 1. Bannière bord à bord, puis réassurance en ligne fine. */}
      <HeroCarousel slides={slides} />

      <div className="border-b border-line">
        <ul
          className="container-site grid grid-cols-2 gap-x-4 gap-y-5 py-6 md:py-7 lg:flex lg:items-center lg:gap-0 lg:divide-x lg:divide-line"
          aria-label={d.common.ourCommitments}
        >
          {REASSURANCE.map((r) => (
            <li key={r.key} className="flex items-center gap-3 lg:flex-1 lg:justify-center lg:px-6">
              <Icon name={r.icon} size={22} className="shrink-0 text-gold-700" />
              <span className="flex min-w-0 flex-col">
                <span className="text-[13px] leading-5 font-semibold">{d.reassurance[r.key].title}</span>
                <span className="text-xs leading-4 text-fg-muted">{d.reassurance[r.key].text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* 2. Catégories. */}
      <Reveal className="container-site section-y">
        <section aria-labelledby="home-categories">
          <SectionHeading id="home-categories" overline={h.shopOverline} title={h.shopTitle} />
          <CategoryMosaic categories={types} />
        </section>
      </Reveal>

      {/* 3. Collections. */}
      <Reveal className="container-site pb-[clamp(3.5rem,2.2rem+4.5vw,7rem)]">
        <section aria-labelledby="home-collections">
          <SectionHeading
            id="home-collections"
            overline={h.collectionsOverline}
            title={h.collectionsTitle}
            subtitle={h.collectionsText}
            link={[h.allCollections, "/collections"]}
          />
          <CollectionCards collections={collections} />
        </section>
      </Reveal>

      {/* 4a. Best-sellers. */}
      {bestSellers.length > 0 && (
        <div className="bg-surface-subtle">
          <Reveal className="container-site section-y">
            <ProductCarousel label={h.bestTitle} heading={<SectionHeading bare overline={h.bestOverline} title={h.bestTitle} link={[d.common.seeAll, "/polos"]} />}>
              {bestSellers.map((p) => (
                <ProductCard key={p.uid} product={p} collections={collectionLabels} />
              ))}
            </ProductCarousel>
          </Reveal>
        </div>
      )}

      {/* 5. Notre histoire : bloc éditorial scindé. */}
      <Reveal className="container-site section-y">
        <section className="grid items-stretch gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 xl:gap-20" aria-labelledby="home-story">
          <div className="media-frame aspect-portrait md:aspect-auto md:min-h-[560px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/wysiwyg/myca/accueil-histoire.webp"
              alt={h.storyAlt}
              loading="lazy"
              className="media-cover absolute inset-0 object-[50%_20%]"
            />
          </div>
          <div className="flex flex-col justify-center gap-6 md:py-10">
            <p className="type-overline text-accent-text">{h.storyOverline}</p>
            <h2 id="home-story" className="type-display-l">
              {h.storyTitle}
            </h2>
            <p className="type-body max-w-[520px] text-fg-secondary md:text-base">{h.storyText}</p>
            <ul className="flex max-w-[520px] flex-col border-t border-line">
              {h.storyPoints.map((label, i) => (
                <li key={label} className="flex items-center gap-4 border-b border-line py-4 text-sm font-medium">
                  <Icon name={STORY_ICONS[i] ?? "check"} size={20} className="shrink-0 text-gold-700" />
                  {label}
                </li>
              ))}
            </ul>
            <Link href="/notre-histoire" className="btn btn-primary mt-2 w-fit">
              {h.storyCta}
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </section>
      </Reveal>

      {/* 4b. Nouveautés. */}
      {news.length > 0 && (
        <div className="bg-surface-subtle">
          <Reveal className="container-site section-y">
            <ProductCarousel label={h.newTitle} heading={<SectionHeading bare overline={h.newOverline} title={h.newTitle} link={[d.common.seeAll, "/polos"]} />}>
              {news.map((p) => (
                <ProductCard key={p.uid} product={p} collections={collectionLabels} />
              ))}
            </ProductCarousel>
          </Reveal>
        </div>
      )}

      {/* 6. MYCA Signature et Boutique partenaire : deux grandes bannières. */}
      <Reveal className="container-site section-y">
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <Link href="/myca-signature" className="group relative flex min-h-[460px] overflow-hidden bg-hero text-white md:min-h-[560px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/wysiwyg/myca/accueil-signature.webp"
              alt={h.signatureAlt}
              loading="lazy"
              className="media-cover media-zoom absolute inset-0 object-[50%_20%]"
            />
            <span
              className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_20_40/0.95)_0%,rgb(10_20_40/0.75)_42%,rgb(10_20_40/0)_75%)]"
              aria-hidden="true"
            />
            <span className="relative mt-auto flex flex-col gap-4 p-6 md:p-10">
              <span className="type-overline text-gold-400">{h.signatureOverline}</span>
              <span className="type-display-l">MYCA Signature</span>
              <span className="type-body max-w-[380px] text-white/90">{h.signatureText}</span>
              <span className="btn btn-light mt-1 w-fit">
                {h.signatureCta} <Icon name="arrow-right" size={16} />
              </span>
              <span className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[11px] font-semibold tracking-[0.14em] text-white/80 uppercase">
                {h.signatureTags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </span>
            </span>
          </Link>

          {/* Visuel boutique en très petite définition (148 px) : présenté en médaillon sur aplat de marque. */}
          <Link
            href="/devenir-partenaire"
            className="group relative flex min-h-[460px] overflow-hidden bg-gold-100 text-fg md:min-h-[560px]"
          >
            <span className="absolute -top-24 -right-24 size-80 rounded-full border border-gold-500/30" aria-hidden="true" />
            <span className="absolute -top-8 -right-8 size-48 rounded-full border border-gold-500/25" aria-hidden="true" />
            <span className="relative flex w-full flex-col gap-4 p-6 md:p-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/wysiwyg/myca/accueil-boutique.webp"
                alt={h.partnerAlt}
                loading="lazy"
                width={112}
                height={112}
                className="size-24 rounded-full object-cover ring-4 ring-white md:size-28"
              />
              <span className="mt-auto flex flex-col gap-4">
                <span className="type-overline text-gold-700">{h.partnerOverline}</span>
                <span className="type-display-l">{h.partnerTitle}</span>
                <span className="type-body max-w-[380px] text-fg-secondary">{h.partnerText}</span>
                <span className="btn btn-primary mt-1 w-fit">
                  {h.partnerCta} <Icon name="arrow-right" size={16} />
                </span>
              </span>
            </span>
          </Link>
        </div>
      </Reveal>

      <p className="container-site py-5 text-xs leading-5 text-fg-muted">
        {h.relayNote}
      </p>
    </div>
    </I18nScope>
  );
}
