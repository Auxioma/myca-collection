import Link from "@/components/i18n/link";
import { RmaIcon } from "./rma-icon";
import { card, CardTitle, Notice } from "./rma-ui";

/** « Demande impossible pour le moment » (raisons de RmaManagement / OrderEligibility) ou demande introuvable. */
export function RequestUnavailable({ reasons, message, back }: { reasons?: string[]; message?: string; back?: [string, string] }) {
  return (
    <section className={`${card} p-4`} aria-labelledby="myca-rma-blocked" role={message ? "alert" : undefined}>
      <CardTitle id="myca-rma-blocked" icon="alert" iconClass="text-warning">
        {message ? "Demande indisponible" : "Demande impossible pour le moment"}
      </CardTitle>
      {(reasons ?? [message]).map((r) => (
        <p key={r} className="text-[13px] leading-[18px] text-fg">{r}</p>
      ))}
      {back && (
        <Link href={back[0]} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-fg underline">
          <RmaIcon name="chevron-left" size={16} />
          {back[1]}
        </Link>
      )}
    </section>
  );
}

/** Message affiché après l'envoi (même texte que Controller\Demande\Enregistrer). */
export function CreatedNotice({ incrementId, partner = false }: { incrementId: string; partner?: boolean }) {
  return (
    <Notice tone="success" icon="check-circle">
      {partner
        ? `La demande ${incrementId} est enregistrée.`
        : `Votre demande ${incrementId} est enregistrée. Nous l’examinons et vous envoyons les instructions de retour.`}
    </Notice>
  );
}

/** Message après une action (même texte que Controller\Voir\Action / Controller\Retours\Action). */
export function UpdatedNotice({ incrementId, partner = false }: { incrementId: string; partner?: boolean }) {
  return (
    <Notice tone="success" icon="check-circle">
      {partner ? `La demande ${incrementId} est à jour.` : `Votre demande ${incrementId} est à jour.`}
    </Notice>
  );
}
