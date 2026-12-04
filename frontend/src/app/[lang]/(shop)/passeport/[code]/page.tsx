import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { headers } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { getToken } from "@/lib/auth";
import {
  getPublicPassport,
  PASSPORT_TOKEN,
  recordPassportScan,
} from "@/lib/passport";
import { claimFromPassportPage } from "@/app/actions/passport";
import { Icon } from "@/components/icon";
import { PassportView } from "@/components/passport/passport-view";
import { btnSecondary } from "@/components/quote/myca-ui";

/**
 * M50 — page publique d'un passeport, adresse imprimée dans le QR code : /passeport/IDENTIFIANT (routeur
 * Myca\Passport\Controller\Router). Données du passeport en cache ; consultation comptée à chaque affichage.
 */
export const metadata: Metadata = {
  title: "Passeport du vêtement",
  robots: { index: false, follow: false },
};

/** Compte la consultation (IP du visiteur transmise à Magento) et affiche l'alerte de consultations inhabituelles. */
async function ScanNotice({
  token,
  active,
}: {
  token: string;
  active: boolean;
}) {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip");
  const scan = await recordPassportScan(token, ip ?? null);
  if (!active || !scan?.suspicious) return null;
  return (
    <p
      className="flex gap-2 rounded-md bg-warning-bg p-3 text-[13px] leading-[18px] text-warning"
      role="status"
    >
      <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
      <span>
        Ce passeport a été consulté par un nombre inhabituel de personnes ces
        dernières 24 heures. Si vous doutez de l’origine de votre vêtement,
        contactez MYCA avec son numéro.
      </span>
    </p>
  );
}

async function ReplacedNotice({
  searchParams,
}: {
  searchParams: PageProps<"/[lang]/passeport/[code]">["searchParams"];
}) {
  if (!(await searchParams).remplace) return null;
  return (
    <p
      className="flex gap-2 rounded-md bg-info-bg p-3 text-[13px] leading-[18px] text-info"
      role="status"
    >
      <Icon name="info" size={18} className="mt-0.5 shrink-0" />
      <span>
        L’étiquette scannée a été remplacée : voici le passeport à jour de ce
        vêtement.
      </span>
    </p>
  );
}

async function Claim({ token }: { token: string }) {
  if (!(await getToken())) {
    return (
      <Link
        href={`/customer/account/login?next=${encodeURIComponent(`/passeport/${token}`)}`}
        className="text-xs leading-4 font-semibold text-fg underline"
      >
        Connectez-vous pour l’enregistrer dans votre espace client
      </Link>
    );
  }
  return (
    <form action={claimFromPassportPage}>
      <input type="hidden" name="code" value={token} />
      <button type="submit" className={btnSecondary}>
        <Icon name="user-plus" size={16} />
        Ajouter à mes passeports
      </button>
    </form>
  );
}

/**
 * Page rendue à chaque requête, sans coque statique : `params` est lu avant tout envoi pour qu'un passeport
 * introuvable réponde un vrai 404 et un passeport remplacé une vraie redirection 308 (QR codes imprimés).
 * Les données du passeport restent en cache ("use cache" dans getPublicPassport).
 */
export const instant = false;

export default async function PassportPage({
  params,
  searchParams,
}: PageProps<"/[lang]/passeport/[code]">) {
  const { code } = await params;
  if (!PASSPORT_TOKEN.test(code)) notFound();
  const passport = await getPublicPassport(code);
  if (!passport) notFound();
  // Passeport remplacé : l'ancien QR code reste valable et mène au nouveau.
  if (passport.replaced_by_token)
    permanentRedirect(`/passeport/${passport.replaced_by_token}?remplace=1`);

  return (
    <div className="container-site py-4 md:py-6">
      <PassportView
        passport={passport}
        notices={
          <>
            <Suspense fallback={null}>
              <ScanNotice token={passport.token} active={passport.active} />
            </Suspense>
            <Suspense fallback={null}>
              <ReplacedNotice searchParams={searchParams} />
            </Suspense>
          </>
        }
        claim={
          <Suspense fallback={null}>
            <Claim token={passport.token} />
          </Suspense>
        }
      />
    </div>
  );
}
