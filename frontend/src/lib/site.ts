import type { Dictionary } from "./i18n/dictionaries/fr";

/**
 * Liens fixes du site public, repris du pied de page et du menu Hyvä. Les libellés sont dans les dictionnaires
 * (footer.columns, footer.links, footer.legal) ; les chemins sont sans préfixe de langue (le composant Link l'ajoute).
 */
type FooterLinkKey = keyof Dictionary["footer"]["links"];

export const FOOTER_COLUMNS: { key: keyof Dictionary["footer"]["columns"]; links: [FooterLinkKey, string][] }[] = [
  {
    key: "collections",
    links: [
      ["espana", "/collections/espana-hidalgo"],
      ["england", "/collections/england-westminster"],
      ["greece", "/collections/grece-poseidon"],
      ["france", "/collections/france-lys"],
      ["signature", "/myca-signature"],
    ],
  },
  {
    key: "brand",
    links: [
      ["story", "/notre-histoire"],
      ["commitments", "/nos-engagements"],
      ["quality", "/qualite-matieres"],
      ["passport", "/passeport-du-vetement"],
    ],
  },
  {
    key: "help",
    links: [
      ["help", "/aide"],
      ["contact", "/contact"],
      ["delivery", "/livraison"],
      ["returns", "/retours-echanges"],
      ["faq", "/faq"],
      ["tracking", "/sales/guest/form"],
      ["partner", "/devenir-partenaire"],
    ],
  },
];

export const LEGAL_LINKS: [keyof Dictionary["footer"]["legal"], string][] = [
  ["notice", "/mentions-legales"],
  ["terms", "/cgv"],
  ["termsOfUse", "/cgu"],
  ["privacy", "/confidentialite"],
  ["cookies", "/cookies"],
  ["sitemap", "/plan-du-site"],
];

/** Engagements (textes : dictionnaire reassurance.*). */
export const REASSURANCE = [
  { icon: "truck", key: "relay" },
  { icon: "rotate-ccw", key: "withdrawal" },
  { icon: "lock", key: "payment" },
  { icon: "badge-check", key: "passport" },
] as const;

/** Types de produits mis en avant dans le méga-menu et sur l'accueil. */
export const PRODUCT_TYPE_KEYS = ["polos", "tee-shirts", "sweats", "casquettes"];

/** Bandeau de réassurance sous l'en-tête (textes : dictionnaire reassurance.*). */
export const HEADER_REASSURANCE = [
  { icon: "truck", key: "headerRelay" },
  { icon: "rotate-ccw", key: "headerReturns" },
  { icon: "lock", key: "headerPayment" },
] as const;

/**
 * Titre de page sans la marque finale (« Livraison | MYCA » → « Livraison ») : les meta titles Magento la portent
 * déjà, et le gabarit du layout racine (« %s | MYCA ») l'ajoute.
 */
export function pageTitle(title: string | null | undefined): string | undefined {
  const t = title?.replace(/\s*[|\-–—·]\s*MYCA(?:\s+Collection)?\s*$/i, "").trim();
  return t || undefined;
}

/** Texte brut court pour une meta description (HTML Magento retiré, 160 caractères au plus). */
export function plainExcerpt(html: string | null | undefined, max = 160): string | undefined {
  const text = html
    ?.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&rsquo;|&#8217;/g, "’")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return undefined;
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/*
 * Champs Open Graph communs : ogDefaults(lang) dans lib/i18n/server.ts (les openGraph des pages remplacent celui du
 * layout racine au lieu de le compléter).
 */
