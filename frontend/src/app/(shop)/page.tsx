import Link from "next/link";
import { getCategoriesByUrlKeys, getOptionLabels, getSelection } from "@/lib/catalog";
import { PRODUCT_TYPE_KEYS, REASSURANCE } from "@/lib/site";
import { Icon, type IconName } from "@/components/icon";
import { HeroCarousel, type HeroSlide } from "@/components/home/hero-carousel";
import { CategoryMosaic, CollectionCards, SectionHeading } from "@/components/home/sections";
import { ProductCarousel } from "@/components/home/product-carousel";
import { Reveal } from "@/components/home/reveal";
import { ProductCard } from "@/components/catalog/product-card";
import { NewsletterForm } from "@/components/layout/newsletter-form";

/*
 * Accueil. Textes repris de la page CMS « home » du thème Hyvä (étape 1 de la migration) ;
 * produits et catégories lus en direct dans Magento.
 */

const SLIDES: HeroSlide[] = [
  {
    overline: "Nouvelle collection 2027",
    title: "L’élégance sportive,",
    titleEm: "inspirée de nos voyages",
    text: "Polos, tee-shirts et casquettes en maille premium. Des capsules inspirées de l’Espagne, de l’Angleterre, de la Grèce et de la France.",
    primary: ["Découvrir la collection España", "/collections/espana-hidalgo"],
    secondary: ["MYCA Signature", "/myca-signature"],
    image: "/media/wysiwyg/myca/accueil-banniere.webp",
    alt: "Polo MYCA blanc à écusson España porté devant la Plaza de España",
  },
  {
    overline: "Ligne MYCA Signature",
    title: "Les iconiques MYCA,",
    titleEm: "réédités pour durer",
    text: "Nos modèles phares, sélectionnés et réédités dans la ligne MYCA Signature : coupe ajustée, finitions brodées.",
    primary: ["Découvrir MYCA Signature", "/myca-signature"],
    secondary: ["Toutes les collections", "/collections"],
    image: "/media/wysiwyg/myca/accueil-signature-portrait.webp",
    alt: "Polo blanc MYCA brodé de la couronne",
  },
  {
    overline: "Passeport du vêtement",
    title: "Chaque pièce MYCA,",
    titleEm: "authentique et traçable",
    text: "Scannez le QR code de l’étiquette : modèle, lot de fabrication et certificat d’authenticité, en quelques secondes.",
    primary: ["Découvrir le passeport", "/passeport-du-vetement"],
    secondary: ["Nos engagements", "/nos-engagements"],
    image: "/media/wysiwyg/myca/accueil-histoire.webp",
    alt: "Polo MYCA de la collection España porté",
  },
];

const STORY_POINTS: [IconName, string][] = [
  ["badge-check", "Matières sélectionnées et finitions soignées"],
  ["layers", "Passeport du vêtement par QR code"],
  ["check", "Contrôle qualité avant chaque expédition"],
];

export default async function HomePage() {
  const [types, collections, bestSellers, news, collectionLabels] = await Promise.all([
    getCategoriesByUrlKeys(PRODUCT_TYPE_KEYS),
    getCategoriesByUrlKeys(["espana-hidalgo", "england-westminster", "grece-poseidon"]),
    getSelection("BEST_SELLERS"),
    getSelection("NEW"),
    getOptionLabels("myca_collection"),
  ]);

  return (
    <div className="flex flex-col">
      {/* 1. Bannière bord à bord, puis réassurance en ligne fine. */}
      <HeroCarousel slides={SLIDES} />

      <div className="border-b border-line">
        <ul
          className="container-site grid grid-cols-2 gap-x-4 gap-y-5 py-6 md:py-7 lg:flex lg:items-center lg:gap-0 lg:divide-x lg:divide-line"
          aria-label="Nos engagements"
        >
          {REASSURANCE.map((r) => (
            <li key={r.title} className="flex items-center gap-3 lg:flex-1 lg:justify-center lg:px-6">
              <Icon name={r.icon} size={22} className="shrink-0 text-gold-700" />
              <span className="flex min-w-0 flex-col">
                <span className="text-[13px] leading-5 font-semibold">{r.title}</span>
                <span className="text-xs leading-4 text-fg-muted">{r.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* 2. Catégories. */}
      <Reveal className="container-site section-y">
        <section aria-labelledby="home-categories">
          <SectionHeading id="home-categories" overline="La boutique" title="Acheter par catégorie" />
          <CategoryMosaic categories={types} />
        </section>
      </Reveal>

      {/* 3. Collections. */}
      <Reveal className="container-site pb-[clamp(3.5rem,2.2rem+4.5vw,7rem)]">
        <section aria-labelledby="home-collections">
          <SectionHeading
            id="home-collections"
            overline="Les capsules"
            title="Nos collections"
            subtitle="Chaque capsule raconte un pays. Les modèles phares rejoignent ensuite la ligne MYCA Signature."
            link={["Toutes les collections", "/collections"]}
          />
          <CollectionCards collections={collections} />
        </section>
      </Reveal>

      {/* 4a. Best-sellers. */}
      {bestSellers.length > 0 && (
        <div className="bg-surface-subtle">
          <Reveal className="container-site section-y">
            <ProductCarousel label="Best-sellers" heading={<SectionHeading bare overline="Les plus portés" title="Best-sellers" link={["Voir tout", "/polos"]} />}>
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
              alt="Polo MYCA blanc à écusson España porté"
              loading="lazy"
              className="media-cover absolute inset-0 object-[50%_20%]"
            />
          </div>
          <div className="flex flex-col justify-center gap-6 md:py-10">
            <p className="type-overline text-accent-text">Notre histoire</p>
            <h2 id="home-story" className="type-display-l">
              Une marque française née du voyage
            </h2>
            <p className="type-body max-w-[520px] text-fg-secondary md:text-base">
              MYCA crée des vêtements sportswear au style raffiné, pensés pour durer. Chaque pièce est contrôlée, tracée et
              accompagnée de son passeport d’authenticité.
            </p>
            <ul className="flex max-w-[520px] flex-col border-t border-line">
              {STORY_POINTS.map(([icon, label]) => (
                <li key={label} className="flex items-center gap-4 border-b border-line py-4 text-sm font-medium">
                  <Icon name={icon} size={20} className="shrink-0 text-gold-700" />
                  {label}
                </li>
              ))}
            </ul>
            <Link href="/notre-histoire" className="btn btn-primary mt-2 w-fit">
              Découvrir notre histoire
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </section>
      </Reveal>

      {/* 4b. Nouveautés. */}
      {news.length > 0 && (
        <div className="bg-surface-subtle">
          <Reveal className="container-site section-y">
            <ProductCarousel label="Nouveautés" heading={<SectionHeading bare overline="Tout juste arrivés" title="Nouveautés" link={["Voir tout", "/polos"]} />}>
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
              alt="Polo MYCA Signature porté"
              loading="lazy"
              className="media-cover media-zoom absolute inset-0 object-[50%_20%]"
            />
            <span
              className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_20_40/0.95)_0%,rgb(10_20_40/0.75)_42%,rgb(10_20_40/0)_75%)]"
              aria-hidden="true"
            />
            <span className="relative mt-auto flex flex-col gap-4 p-6 md:p-10">
              <span className="type-overline text-gold-400">— Collection MYCA</span>
              <span className="type-display-l">MYCA Signature</span>
              <span className="type-body max-w-[380px] text-white/90">Nos modèles iconiques, sélectionnés et réédités par MYCA.</span>
              <span className="btn btn-light mt-1 w-fit">
                Découvrir la ligne <Icon name="arrow-right" size={16} />
              </span>
              <span className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[11px] font-semibold tracking-[0.14em] text-white/80 uppercase">
                <span>Qualité premium</span>
                <span>Style intemporel</span>
                <span>L’élégance sportive</span>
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
                alt="Boutique partenaire MYCA"
                loading="lazy"
                width={112}
                height={112}
                className="size-24 rounded-full object-cover ring-4 ring-white md:size-28"
              />
              <span className="mt-auto flex flex-col gap-4">
                <span className="type-overline text-gold-700">— Boutique MYCA</span>
                <span className="type-display-l">Vous êtes une boutique ?</span>
                <span className="type-body max-w-[380px] text-fg-secondary">
                  Vendez MYCA en dropshipping ou en achat de stock, au tarif partenaire.
                </span>
                <span className="btn btn-primary mt-1 w-fit">
                  Devenir partenaire <Icon name="arrow-right" size={16} />
                </span>
              </span>
            </span>
          </Link>
        </div>
      </Reveal>

      {/* 7. Newsletter : bandeau pleine largeur. */}
      <section className="relative overflow-hidden bg-navy-950 text-white" aria-labelledby="home-newsletter">
        <span className="absolute -bottom-40 -left-40 size-[28rem] rounded-full border border-white/5" aria-hidden="true" />
        <span className="absolute -top-32 right-[-6rem] size-[22rem] rounded-full border border-gold-400/10" aria-hidden="true" />
        <div className="container-site section-y-sm relative grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)] md:items-center md:gap-16">
          <div className="flex flex-col gap-4">
            <p className="type-overline text-gold-400">Newsletter</p>
            <h2 className="type-display-l" id="home-newsletter">
              Rejoignez le cercle MYCA
            </h2>
            <p className="type-body max-w-[460px] text-white/80">
              Soyez les premiers informés de nos nouveautés, offres exclusives et événements.
            </p>
          </div>
          <div>
            <NewsletterForm labelledBy="home-newsletter" />
            <p className="text-[11px] leading-4 text-white/60">
              En vous inscrivant, vous acceptez de recevoir la newsletter MYCA (consentement distinct, révocable).{" "}
              <Link href="/confidentialite" className="underline underline-offset-2 hover:text-white">
                Voir la politique de confidentialité
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <p className="container-site py-5 text-xs leading-5 text-fg-muted">
        *Point relais offert dès 100 € TTC de produits éligibles après remise, uniquement vers les destinations européennes desservies.
      </p>
    </div>
  );
}
