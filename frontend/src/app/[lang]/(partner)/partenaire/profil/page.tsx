import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PageSkeleton } from "@/components/partner/core/ui";
import { ProfileForm } from "@/components/partner/core/profile-form";
import { getProfile } from "@/lib/partner-core";

export const metadata: Metadata = { title: "Mon profil boutique – Espace Partenaire B2B", robots: { index: false } };

async function Profile() {
  return <ProfileForm profile={await getProfile()} />;
}

/** M25 — Mon profil boutique (profile.phtml + Profil/Save). */
export default function PartnerProfilePage() {
  return (
    <>
      <PartnerBanner
        kicker="MON PROFIL BOUTIQUE"
        title="Mon profil boutique MYCA"
        subtitle="Gérez les informations de votre boutique, vos coordonnées et vos préférences."
      />
      <Suspense fallback={<PageSkeleton />}>
        <Profile />
      </Suspense>
    </>
  );
}
