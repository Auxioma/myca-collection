import { permanentRedirect } from "next/navigation";

/**
 * /passeport sans identifiant : présentation du passeport (page CMS « passeport-du-vetement »), comme le
 * contrôleur Magento passeport/index (l'adresse « passeport » est réservée aux QR codes).
 */
export const instant = false;

export default function PassportIndex() {
  permanentRedirect("/passeport-du-vetement");
}
