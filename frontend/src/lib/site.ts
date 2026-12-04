/** Liens fixes du site public, repris du pied de page et du menu Hyvä. */

export const FOOTER_COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: "Collections",
    links: [
      ["España – Hidalgo", "/collections/espana-hidalgo"],
      ["England – Westminster", "/collections/england-westminster"],
      ["Grèce – Poseidon", "/collections/grece-poseidon"],
      ["France – Lys", "/collections/france-lys"],
      ["MYCA Signature", "/myca-signature"],
    ],
  },
  {
    title: "La Marque",
    links: [
      ["Notre histoire", "/notre-histoire"],
      ["Nos engagements", "/nos-engagements"],
      ["Qualité & matières", "/qualite-matieres"],
      ["Passeport du vêtement", "/passeport-du-vetement"],
    ],
  },
  {
    title: "Aide & Services",
    links: [
      ["Aide & services", "/aide"],
      ["Contact / Service client", "/contact"],
      ["Livraison", "/livraison"],
      ["Retours & échanges", "/retours-echanges"],
      ["FAQ", "/faq"],
      ["Suivi de commande", "/sales/guest/form"],
      ["Devenir partenaire", "/devenir-partenaire"],
    ],
  },
];

export const LEGAL_LINKS: [string, string][] = [
  ["Mentions légales", "/mentions-legales"],
  ["Conditions générales de vente", "/cgv"],
  ["CGU", "/cgu"],
  ["Politique de confidentialité", "/confidentialite"],
  ["Cookies", "/cookies"],
  ["Plan du site", "/plan-du-site"],
];

export const SOCIALS = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["youtube", "YouTube"],
  ["linkedin", "LinkedIn"],
  ["tiktok", "TikTok"],
] as const;

export const REASSURANCE = [
  { icon: "truck", title: "Point relais offert", text: "dès 100 € TTC après remise*" },
  { icon: "rotate-ccw", title: "Rétractation", text: "14 jours" },
  { icon: "lock", title: "Paiement sécurisé", text: "Prestataire de paiement agréé" },
  { icon: "badge-check", title: "Passeport", text: "d’authenticité" },
] as const;

/** Types de produits mis en avant dans le méga-menu et sur l'accueil. */
export const PRODUCT_TYPE_KEYS = ["polos", "tee-shirts", "sweats", "casquettes"];

/** Bandeau de réassurance sous l'en-tête. */
export const HEADER_REASSURANCE = [
  { icon: "truck", title: "Point relais offert dès 100 € TTC*", text: "*après remise, destinations desservies" },
  { icon: "rotate-ccw", title: "Retours & échanges", text: "Rétractation 14 jours, conditions en ligne" },
  { icon: "lock", title: "Paiement sécurisé", text: "Prestataire de paiement agréé" },
] as const;
