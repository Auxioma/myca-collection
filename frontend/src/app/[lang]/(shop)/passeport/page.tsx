import { permanentRedirect, redirect } from "next/navigation";
import { normalizePassportToken } from "@/lib/passport";
import { lhref } from "@/lib/i18n/server";

/**
 * /passeport sans identifiant : présentation du passeport (page CMS « passeport-du-vetement »), comme le
 * contrôleur Magento passeport/index (l'adresse « passeport » est réservée aux QR codes).
 * /passeport?token=NUMÉRO : formulaire « Vérifier un passeport » de la page CMS (équivalent de
 * passeport/view/index de Magento), redirigé vers la page publique du passeport.
 */
export const instant = false;

export default async function PassportIndex({ searchParams }: PageProps<"/[lang]/passeport">) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? normalizePassportToken(token) : "";
  if (value) redirect(await lhref(`/passeport/${encodeURIComponent(value)}`));
  permanentRedirect("/passeport-du-vetement");
}
