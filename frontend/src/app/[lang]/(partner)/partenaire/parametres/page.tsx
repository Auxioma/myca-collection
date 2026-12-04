import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { PartnerBanner } from "@/components/partner/partner-ui";
import { PIcon } from "@/components/partner/core/icons";
import { NotificationsForm } from "@/components/partner/core/notifications-form";
import { Badge, btnSecondary, card, fieldLabel, Initials, Notice, PageSkeleton, Panel } from "@/components/partner/core/ui";
import { getSettings } from "@/lib/partner-core";

export const metadata: Metadata = { title: "Paramètres – Espace Partenaire B2B", robots: { index: false } };

const SECURITY = [
  ["key", "Modifier mon mot de passe", "/customer/account/edit"],
  ["user", "Modifier mes informations de connexion", "/customer/account/edit"],
] as const;

const row = "flex min-h-11 w-full items-center gap-2.5 py-2 text-left text-[13px] leading-[18px] text-fg hover:text-accent-text";

async function Settings() {
  const s = await getSettings();
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 xl:grid-cols-3">
        <section className={`${card} flex flex-col gap-3`} aria-labelledby="partner-settings-general">
          <h2 id="partner-settings-general" className="flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg">
            <PIcon name="settings" className="text-accent-text" />Paramètres généraux
          </h2>
          <dl className="flex flex-col gap-3 text-[13px] leading-[18px]">
            {s.general.map((g) => (
              <div key={g.label}>
                <dt className={fieldLabel}>{g.label}</dt>
                <dd className="rounded-md border border-line bg-surface-subtle px-3 py-2 text-fg">{g.value}</dd>
              </div>
            ))}
          </dl>
          <Link href="/partenaire/profil" className={`${btnSecondary} self-start`}>
            <PIcon name="edit" size={16} />Modifier le profil boutique
          </Link>
        </section>

        <Panel id="partner-settings-security" icon="lock" title="Sécurité & accès">
          <ul className="flex flex-col">
            {SECURITY.map(([icon, label, url]) => (
              <li key={label} className="border-b border-line">
                <Link href={url} className={row}>
                  <PIcon name={icon} className="shrink-0 text-accent-text" />
                  <span className="flex-1">{label}</span>
                  <PIcon name="chevron-right" size={16} className="shrink-0 text-fg-secondary" />
                </Link>
              </li>
            ))}
            <li>
              <form action={logout}>
                <button type="submit" className={row}>
                  <PIcon name="logout" className="shrink-0 text-accent-text" />
                  <span className="flex-1">Me déconnecter</span>
                  <PIcon name="chevron-right" size={16} className="shrink-0 text-fg-secondary" />
                </button>
              </form>
            </li>
          </ul>
        </Panel>

        <NotificationsForm notifications={s.notifications} />
      </div>

      <Panel id="partner-settings-team" icon="users" title="Équipe & accès">
        <ul className="grid gap-2 md:grid-cols-2 2xl:grid-cols-3">
          {s.users.map((u) => (
            <li key={u.email} className="flex flex-wrap items-center gap-3 rounded-md border border-line p-3">
              <Initials text={u.initials} size="size-9" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[13px] leading-[18px] font-semibold text-fg">
                  {u.name}
                  {u.is_current && <span className="font-normal text-fg-muted"> (vous)</span>}
                </span>
                <span className="truncate text-xs leading-4 text-fg-secondary">{u.email}</span>
              </span>
              <span className="flex gap-1.5">
                <Badge badge={u.role} />
                <Badge badge={u.status} />
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-4 text-fg-muted">Pour ajouter ou retirer un utilisateur, contactez le Service Partenaire.</p>
      </Panel>

      <Notice>
        Les prix conseillés ne sont jamais imposés à la boutique. Toute modification sensible du compte passe par le Service Partenaire.
      </Notice>
    </div>
  );
}

/** M26 — Paramètres de mon espace (settings.phtml + Parametres/Save). */
export default function PartnerSettingsPage() {
  return (
    <>
      <PartnerBanner kicker="PARAMÈTRES" title="Paramètres de mon espace" subtitle="Personnalisez vos notifications et gérez l’accès de votre équipe." />
      <Suspense fallback={<PageSkeleton />}>
        <Settings />
      </Suspense>
    </>
  );
}
