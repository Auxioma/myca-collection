import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { customerGql } from "./auth";
import { gql } from "./magento";

/**
 * Passeports du vêtement (Myca_Passport).
 * - Page publique : données du passeport sans rien de personnel → mises en cache (quelques minutes, une révocation
 *   doit apparaître vite). Le comptage des consultations est fait à part, à chaque affichage (recordPassportScan).
 * - « Mes passeports MYCA » : données du client, jamais en cache.
 */

export type PassportRow = { key: string; label: string; value: string | null; status: "certified" | "declared" | "pending"; status_label: string };

export type PublicPassport = {
  token: string;
  number: string;
  active: boolean;
  revoked_at_label: string | null;
  revoked_reason: string | null;
  replaced_by_token: string | null;
  model_name: string;
  collection: string | null;
  product_url_key: string | null;
  image_url: string | null;
  has_materials: boolean;
  rows: PassportRow[];
  certificate: boolean;
  qr_svg: string;
};

export type OwnedPassport = {
  id: number;
  token: string;
  title: string;
  lot_label: string;
  active: boolean;
  status_label: string;
  image_url: string | null;
};

/** Identifiant de QR code accepté par le routeur Magento (/passeport/IDENTIFIANT). */
export const PASSPORT_TOKEN = /^[0-9A-Za-z]{16,32}$/;

/**
 * Numéro saisi à la main (« MYCA-XXXX-XXXX-… », adresse du QR code collée…) ramené à l'identifiant du QR code,
 * comme Myca\Passport\Model\PassportToken::normalize (I et L lus 1, O lu 0).
 */
export function normalizePassportToken(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/^.*\/PASSEPORT\//, "")
    .replace(/^MYCA-?/, "")
    .replace(/[- ]/g, "")
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0");
}

export async function getPublicPassport(token: string): Promise<PublicPassport | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("passport", `passport-${token}`);
  const data = await gql<{ mycaPassport: PublicPassport | null }>(
    `query ($token: String!) {
      mycaPassport(token: $token) {
        token number active revoked_at_label revoked_reason replaced_by_token model_name collection
        product_url_key image_url has_materials certificate qr_svg
        rows { key label value status status_label }
      }
    }`,
    { variables: { token } },
  );
  return data.mycaPassport;
}

const ENDPOINT = `${process.env.MAGENTO_INTERNAL_URL ?? "http://localhost:8088"}/graphql`;

/**
 * Compte une consultation (empreinte anonyme de l'IP du visiteur, transmise dans X-Forwarded-For, que Magento
 * lit via RemoteAddress) et renvoie l'alerte « consultations inhabituelles ». Jamais en cache. Échec silencieux.
 */
export async function recordPassportScan(token: string, visitorIp: string | null): Promise<{ suspicious: boolean } | null> {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Store: "default",
        ...(visitorIp ? { "X-Forwarded-For": visitorIp } : {}),
      },
      body: JSON.stringify({
        query: `mutation ($token: String!) { mycaRecordPassportScan(token: $token) { suspicious } }`,
        variables: { token },
      }),
    });
    const json = (await res.json()) as { data?: { mycaRecordPassportScan: { suspicious: boolean } | null } };
    return json.data?.mycaRecordPassportScan ?? null;
  } catch {
    return null;
  }
}

export async function getMyPassports(): Promise<OwnedPassport[]> {
  const data = await customerGql<{ mycaMyPassports: OwnedPassport[] }>(
    `{ mycaMyPassports { id token title lot_label active status_label image_url } }`,
    undefined,
    "/passeport/mes",
  );
  return data.mycaMyPassports;
}

export const CLAIM_MUTATION = `mutation ($code: String!) { mycaClaimPassport(code: $code) { success message token } }`;
export const RELEASE_MUTATION = `mutation ($id: Int!) { mycaReleasePassport(id: $id) { success message } }`;
