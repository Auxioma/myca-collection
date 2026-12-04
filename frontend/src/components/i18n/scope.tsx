import { LocaleProvider } from "@/lib/i18n/client";
import { pickNamespaces, type Namespace } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";

/**
 * Ajoute des espaces de noms du dictionnaire aux composants client d'une page ou d'un espace (fusionnés avec ceux
 * de la racine) : <I18nScope namespaces={["home"]}>…</I18nScope>. Server Component.
 */
export async function I18nScope({ namespaces, children }: { namespaces: readonly Namespace[]; children: React.ReactNode }) {
  const { lang, d } = await getI18n();
  return (
    <LocaleProvider lang={lang} dict={pickNamespaces(d, namespaces)}>
      {children}
    </LocaleProvider>
  );
}
