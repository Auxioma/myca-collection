import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getToken } from "@/lib/auth";
import { gql } from "@/lib/magento";
import { ListingHeader } from "@/components/catalog/listing-header";
import { ContactForm } from "@/components/contact/contact-form";
import { Icon, type IconName } from "@/components/icon";
import { I18nScope } from "@/components/i18n/scope";
import { alternatesFor, getI18n } from "@/lib/i18n/server";
import type { Dictionary } from "@/lib/i18n/dictionaries/fr";

/** Page Contact (même contenu que la page Hyvä /contact ; envoi par la mutation Magento contactUs). */
export async function generateMetadata(): Promise<Metadata> {
  const { lang, d } = await getI18n();
  return {
    title: d.contact.metaTitle,
    description: d.contact.metaDescription,
    alternates: alternatesFor(lang, "/contact"),
  };
}

const HELP: [IconName, keyof Dictionary["contact"]["help"], string][] = [
  ["help", "faq", "/faq"],
  ["box", "tracking", "/sales/guest/form"],
  ["refresh", "returns", "/retours-echanges"],
  ["truck", "delivery", "/livraison"],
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

export default async function ContactPage() {
  const { d } = await getI18n();
  const c = d.contact;
  return (
    <I18nScope namespaces={["contact"]}>
      <ListingHeader
        crumbs={[{ label: c.crumbHelp, href: "/aide" }, { label: c.crumb }]}
        overline={c.overline}
        title={c.title}
        text={c.metaDescription}
      />

      <div className="container-site section-y-sm grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <Suspense fallback={<ContactForm />}>
          <PrefilledForm />
        </Suspense>

        <aside className="flex flex-col gap-8 lg:pt-2">
          <section aria-labelledby="contact-help">
            <h2 id="contact-help" className="type-overline text-accent-text">{c.before}</h2>
            <p className="type-small mt-2 text-fg-secondary">{c.beforeText}</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {HELP.map(([icon, key, href]) => (
                <li key={href}>
                  <Link href={href} className="group flex min-h-16 items-center gap-4 py-3">
                    <Icon name={icon} size={20} className="shrink-0 text-gold-700" />
                    <span className="min-w-0 grow">
                      <strong className="block text-[14px] font-semibold text-fg">{c.help[key].title}</strong>
                      <span className="block text-[13px] text-fg-muted">{c.help[key].text}</span>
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
              <strong className="block font-display text-lg font-medium">{c.shopTitle}</strong>
              <Link href="/devenir-partenaire" className="link-underline mt-1 inline-block text-gold-400">
                {c.shopLink}
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </I18nScope>
  );
}
