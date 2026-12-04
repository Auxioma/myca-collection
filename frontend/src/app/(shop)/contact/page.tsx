import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getToken } from "@/lib/auth";
import { gql } from "@/lib/magento";
import { ListingHeader } from "@/components/catalog/listing-header";
import { ContactForm } from "@/components/contact/contact-form";
import { Icon, type IconName } from "@/components/icon";

/** Page Contact (même contenu que la page Hyvä /contact ; envoi par la mutation Magento contactUs). */
export const metadata: Metadata = {
  title: "Nous contacter",
  description: "Une question sur une commande, un produit ou un retour ? L’équipe MYCA vous répond.",
  alternates: { canonical: "/contact" },
};

const HELP: [IconName, string, string, string][] = [
  ["help", "Questions fréquentes", "Les réponses aux questions courantes", "/faq"],
  ["box", "Suivre ma commande", "Avec ou sans compte", "/sales/guest/form"],
  ["refresh", "Retours & échanges", "Faire une demande en ligne", "/retours-echanges"],
  ["truck", "Livraison", "Modes, délais et destinations", "/livraison"],
];

/** Client connecté : nom et e-mail pré-remplis (comme sur Hyvä). Jamais d'erreur : sinon formulaire vide. */
async function PrefilledForm() {
  const token = await getToken();
  let defaults: { name?: string; email?: string } | undefined;
  if (token) {
    try {
      const data = await gql<{ customer: { firstname: string; lastname: string; email: string } }>(
        `{ customer { firstname lastname email } }`,
        { token, strict: true },
      );
      defaults = { name: `${data.customer.firstname} ${data.customer.lastname}`.trim(), email: data.customer.email };
    } catch {
      defaults = undefined;
    }
  }
  return <ContactForm defaults={defaults} />;
}

export default function ContactPage() {
  return (
    <>
      <ListingHeader
        crumbs={[{ label: "Aide & services", href: "/aide" }, { label: "Contact" }]}
        overline="Service client"
        title="Nous contacter"
        text="Une question sur une commande, un produit ou un retour ? L’équipe MYCA vous répond."
      />

      <div className="container-site section-y-sm grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <Suspense fallback={<ContactForm />}>
          <PrefilledForm />
        </Suspense>

        <aside className="flex flex-col gap-8 lg:pt-2">
          <section aria-labelledby="contact-help">
            <h2 id="contact-help" className="type-overline text-accent-text">Avant de nous écrire</h2>
            <p className="type-small mt-2 text-fg-secondary">Votre réponse est peut-être déjà ici :</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {HELP.map(([icon, title, text, href]) => (
                <li key={href}>
                  <Link href={href} className="group flex min-h-16 items-center gap-4 py-3">
                    <Icon name={icon} size={20} className="shrink-0 text-gold-700" />
                    <span className="min-w-0 grow">
                      <strong className="block text-[14px] font-semibold text-fg">{title}</strong>
                      <span className="block text-[13px] text-fg-muted">{text}</span>
                    </span>
                    <Icon name="chevron-right" size={16} className="shrink-0 text-fg-muted transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex items-start gap-4 bg-navy-950 p-6 text-white">
            <Icon name="store" size={24} className="shrink-0 text-gold-400" />
            <p className="text-[14px]">
              <strong className="block font-display text-lg font-medium">Vous êtes une boutique ?</strong>
              <Link href="/devenir-partenaire" className="link-underline mt-1 inline-block text-gold-400">
                Devenir partenaire MYCA
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
