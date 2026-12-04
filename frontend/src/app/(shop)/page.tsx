import Link from "next/link";
import { getCategoriesByUrlKeys, getOptionLabels, getSelection } from "@/lib/catalog";
import { PRODUCT_TYPE_KEYS, REASSURANCE } from "@/lib/site";
import { Icon, type IconName } from "@/components/icon";
import { HeroCarousel, type HeroSlide } from "@/components/home/hero-carousel";
import { CategoryCards, CollectionCards, SectionHeading } from "@/components/home/sections";
import { ProductGrid } from "@/components/catalog/product-card";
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
    <div className="container-site flex flex-col gap-10 py-4 md:gap-14 md:py-5">
      <div className="flex flex-col gap-3 md:gap-4">
        <HeroCarousel slides={SLIDES} />

        <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3" aria-label="Nos engagements">
          {REASSURANCE.map((r) => (
            <li key={r.title} className="flex flex-col items-center gap-1 rounded-lg border border-line px-3 py-4 text-center">
              <Icon name={r.icon} className="text-gold-700" />
              <span className="text-[13px] font-semibold">{r.title}</span>
              <span className="text-xs text-fg-muted">{r.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <section>
        <SectionHeading title="Acheter par catégorie" />
        <CategoryCards categories={types} />
      </section>

      <section>
        <SectionHeading
          title="Nos collections"
          subtitle="Chaque capsule raconte un pays. Les modèles phares rejoignent ensuite la ligne MYCA Signature."
          link={["Toutes les collections", "/collections"]}
        />
        <CollectionCards collections={collections} />
      </section>

      {bestSellers.length > 0 && (
        <section>
          <SectionHeading title="Best-sellers" link={["Voir tout", "/polos"]} />
          <ProductGrid products={bestSellers} collections={collectionLabels} />
        </section>
      )}

      <section className="grid overflow-hidden rounded-xl md:grid-cols-2 md:gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/wysiwyg/myca/accueil-histoire.webp"
          alt="Polo MYCA blanc à écusson España porté"
          loading="lazy"
          className="aspect-[4/3] w-full self-center rounded-t-xl object-cover md:rounded-xl"
        />
        <div className="flex flex-col gap-4 rounded-b-xl bg-surface-subtle p-6 md:justify-center md:rounded-xl md:p-10">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent-text uppercase">Notre histoire</p>
          <h2 className="text-[28px] leading-9 font-semibold md:text-[34px] md:leading-10">Une marque française née du voyage</h2>
          <p className="text-[15px] leading-6 text-fg-secondary">
            MYCA crée des vêtements sportswear au style raffiné, pensés pour durer. Chaque pièce est contrôlée, tracée et
            accompagnée de son passeport d’authenticité.
          </p>
          <ul className="flex flex-col divide-y divide-line">
            {STORY_POINTS.map(([icon, label]) => (
              <li key={label} className="flex items-center gap-2.5 py-2 text-sm font-semibold">
                <Icon name={icon} size={18} className="text-gold-700" />
                {label}
              </li>
            ))}
          </ul>
          <Link href="/notre-histoire" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-navy-900 px-5 text-sm font-semibold text-white hover:bg-navy-800">
            <Icon name="arrow-right" size={16} />
            Découvrir notre histoire
          </Link>
        </div>
      </section>

      {news.length > 0 && (
        <section>
          <SectionHeading title="Nouveautés" link={["Voir tout", "/polos"]} />
          <ProductGrid products={news} collections={collectionLabels} />
        </section>
      )}

      <section className="grid gap-3 md:grid-cols-2 md:gap-4">
        <Link href="/myca-signature" className="group relative flex min-h-[340px] overflow-hidden rounded-xl bg-hero text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/wysiwyg/myca/accueil-signature.webp" alt="Polo MYCA Signature porté" loading="lazy" className="absolute inset-0 size-full object-cover object-right" />
          <span className="absolute inset-0 bg-gradient-to-r from-hero via-hero/75 to-transparent" aria-hidden="true" />
          <span className="relative flex max-w-[340px] flex-col justify-center gap-3 p-6 md:p-8">
            <span className="text-[11px] font-semibold tracking-[0.18em] text-red-100 uppercase">— Collection MYCA</span>
            <span className="font-display text-[34px] leading-10 font-semibold">MYCA Signature</span>
            <span className="text-[15px] leading-6 text-white/90">Nos modèles iconiques, sélectionnés et réédités par MYCA.</span>
            <span className="inline-flex min-h-11 w-fit items-center gap-2 rounded-pill bg-accent px-5 text-sm font-semibold group-hover:brightness-90">
              Découvrir la ligne <Icon name="arrow-right" size={16} />
            </span>
            <span className="mt-2 flex gap-4 text-[11px] font-semibold text-white/85">
              <span>Qualité premium</span>
              <span>Style intemporel</span>
              <span>L’élégance sportive</span>
            </span>
          </span>
        </Link>
        <Link href="/devenir-partenaire" className="group relative flex min-h-[340px] overflow-hidden rounded-xl bg-surface-subtle">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/wysiwyg/myca/accueil-boutique.webp" alt="Boutique partenaire MYCA" loading="lazy" className="absolute inset-0 size-full object-cover object-right" />
          <span className="absolute inset-0 bg-gradient-to-r from-surface-subtle via-surface-subtle/85 to-transparent" aria-hidden="true" />
          <span className="relative flex max-w-[340px] flex-col justify-center gap-3 p-6 md:p-8">
            <span className="text-[11px] font-semibold tracking-[0.18em] text-fg uppercase">— Boutique MYCA</span>
            <span className="font-display text-[34px] leading-10 font-semibold text-fg">Vous êtes une boutique ?</span>
            <span className="text-[15px] leading-6 text-fg-secondary">Vendez MYCA en dropshipping ou en achat de stock, au tarif partenaire.</span>
            <span className="inline-flex min-h-11 w-fit items-center gap-2 rounded-pill bg-accent px-5 text-sm font-semibold text-on-accent group-hover:brightness-90">
              Devenir partenaire <Icon name="arrow-right" size={16} />
            </span>
          </span>
        </Link>
      </section>

      <section className="flex flex-col gap-4 rounded-xl bg-navy-900 p-6 text-white md:flex-row md:items-center md:gap-8 md:p-8">
        <div className="md:flex-1">
          <h2 className="text-[26px] leading-8 font-semibold" id="home-newsletter">Rejoignez le cercle MYCA</h2>
          <p className="mt-1 text-sm text-white/85">Soyez les premiers informés de nos nouveautés, offres exclusives et événements.</p>
        </div>
        <div className="md:w-[420px]">
          <NewsletterForm labelledBy="home-newsletter" />
          <p className="text-[11px] leading-4 text-white/60">
            En vous inscrivant, vous acceptez de recevoir la newsletter MYCA (consentement distinct, révocable).{" "}
            <Link href="/confidentialite" className="underline">Voir la politique de confidentialité</Link>.
          </p>
        </div>
      </section>

      <p className="-mt-4 rounded-md bg-blue-100 px-3 py-2 text-xs text-blue-700 md:-mt-8">
        *Point relais offert dès 100 € TTC de produits éligibles après remise, uniquement vers les destinations européennes desservies.
      </p>
    </div>
  );
}
