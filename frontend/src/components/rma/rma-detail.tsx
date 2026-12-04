import Link from "@/components/i18n/link";
import { Fragment } from "react";
import type { RmaScope } from "@/app/actions/rma";
import type { RmaDetail } from "@/lib/rma";
import { ActionButton, MessageForm } from "./rma-forms";
import { RmaIcon } from "./rma-icon";
import { Badge, btnPrimary, btnSecondary, card, CardTitle, formatQty, MessageList, quickOutlineAccent, quickSecondary, Timeline } from "./rma-ui";

const dl = "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5";

/** Détail d'une demande côté client, avec ou sans compte (customer/view.phtml). */
export function CustomerReturnDetail({ rma, scope }: { rma: RmaDetail; scope: Extract<RmaScope, "customer" | "guest"> }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <section className={`${card} min-w-0 p-4`} aria-labelledby="myca-rma-detail">
          <h2 id="myca-rma-detail" className="mb-3 flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg">
            <RmaIcon name="refresh" size={18} className="shrink-0" />
            Demande {rma.increment_id}
            <Badge tone={rma.status.tone} className="ms-auto">{rma.status.label}</Badge>
          </h2>
          <dl className={`${dl} text-[13px] leading-[18px]`}>
            <dt className="text-fg-secondary">N° commande</dt>
            <dd className="text-right font-semibold text-fg">{rma.order_number}</dd>
            <dt className="text-fg-secondary">Date de demande</dt>
            <dd className="text-right font-semibold text-fg">{rma.created_at}</dd>
            <dt className="text-fg-secondary">Type</dt>
            <dd className="text-right font-semibold text-fg">{rma.type.label}</dd>
            <dt className="text-fg-secondary">Motif</dt>
            <dd className="text-right font-semibold text-fg">{rma.reason_label}</dd>
          </dl>
          <ul className="mt-3 flex flex-col divide-y divide-line border-t border-line">
            {rma.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-3 py-2 text-[13px] leading-[18px]">
                <span className="flex min-w-0 flex-col">
                  <span className="font-semibold text-fg">{item.name}</span>
                  {item.exchange_wish && <span className="text-xs leading-4 text-fg-secondary">Souhaité : {item.exchange_wish}</span>}
                </span>
                <span className="whitespace-nowrap text-fg">{formatQty(item.qty)}</span>
              </li>
            ))}
          </ul>
          {rma.comment && <p className="mt-3 text-xs leading-4 break-words whitespace-pre-line text-fg-secondary">{rma.comment}</p>}
        </section>

        <section className={`${card} p-4`} aria-labelledby="myca-rma-tracking">
          <CardTitle id="myca-rma-tracking" icon="trend">Suivi de la demande</CardTitle>
          <Timeline rma={rma} />
        </section>

        <section className={`${card} flex flex-col gap-3 p-4`} aria-labelledby="myca-rma-actions">
          <CardTitle id="myca-rma-actions" icon="zap" className="mb-0">Remboursement et actions</CardTitle>
          <p className="text-[13px] leading-[18px] text-fg">{rma.refund_rule}</p>
          {rma.refunded && (
            <p className="flex justify-between gap-3 rounded-md bg-gold-100 px-3 py-2 text-[13px] leading-[18px]">
              <span className="font-semibold text-fg">Montant remboursé</span>
              <span className="font-bold text-fg">{rma.refunded}</span>
            </p>
          )}
          {rma.actions.map((action) =>
            action === "expedie" ? (
              <ActionButton key={action} scope={scope} id={rma.id} action={action} icon="truck" className={`${btnPrimary} w-full`}>
                J’ai envoyé le colis
              </ActionButton>
            ) : (
              <ActionButton key={action} scope={scope} id={rma.id} action={action} icon="logout" className={`${btnSecondary} w-full`}>
                Annuler la demande
              </ActionButton>
            ),
          )}
        </section>
      </div>

      <section className={`${card} p-4`} aria-labelledby="myca-rma-messages">
        <CardTitle id="myca-rma-messages" icon="mail">Échanges avec le service client</CardTitle>
        <MessageList rma={rma} />
        {rma.is_open && <MessageForm scope={scope} id={rma.id} />}
      </section>
    </div>
  );
}


/** Détail, suivi, résumé et actions rapides de la demande choisie (partner/returns.phtml). */
export function PartnerReturnDetail({ rma }: { rma: RmaDetail }) {
  const caption = "whitespace-nowrap text-fg-secondary";
  const value = "text-right font-semibold text-fg";
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-[minmax(0,374fr)_minmax(0,278fr)_minmax(0,282fr)_minmax(0,278fr)]">
        <section className={`${card} min-w-0 p-4 shadow-card`} aria-labelledby="myca-rma-detail">
          <CardTitle id="myca-rma-detail" icon="refresh" iconClass="text-accent-text">Détail de la demande : {rma.increment_id}</CardTitle>
          <div className="flex gap-4">
            {rma.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={rma.image_url} alt="" className="hidden size-[120px] shrink-0 object-contain sm:block" width={120} height={120} loading="lazy" />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <ul className="flex flex-col gap-1">
                {rma.items.map((item, i) => (
                  <li key={i} className="text-[13px] leading-[18px] font-semibold text-fg">
                    {item.name} <span className="font-normal text-fg-secondary">{formatQty(item.qty)}</span>
                  </li>
                ))}
              </ul>
              <dl className={`${dl} text-xs leading-4`}>
                <dt className={caption}>N° commande</dt>
                <dd className={value}>{rma.order_number}</dd>
                <dt className={caption}>Date de demande</dt>
                <dd className={value}>{rma.created_at}</dd>
                <dt className={caption}>Type</dt>
                <dd className={value}>{rma.type.label}</dd>
                <dt className={caption}>Motif</dt>
                <dd className={value}>{rma.reason_label}</dd>
                <dt className={caption}>Canal vendeur</dt>
                <dd className={value}>{rma.origin_label}</dd>
                <dt className={caption}>Statut</dt>
                <dd className="text-right"><Badge tone={rma.status.tone}>{rma.status.label}</Badge></dd>
              </dl>
            </div>
          </div>
        </section>

        <section className={`${card} p-4 shadow-card`} aria-labelledby="myca-rma-tracking">
          <CardTitle id="myca-rma-tracking" icon="trend" iconClass="text-accent-text">Suivi de la demande</CardTitle>
          <Timeline rma={rma} />
        </section>

        <section className={`${card} flex min-w-0 flex-col gap-3 p-4 shadow-card`} aria-labelledby="myca-rma-summary">
          <CardTitle id="myca-rma-summary" icon="file" iconClass="text-accent-text" className="mb-0">Résumé du traitement</CardTitle>
          <dl className={`${dl} text-xs leading-4`}>
            {rma.items.map((item, i) => (
              <Fragment key={i}>
                <dt className={caption}>Article retourné</dt>
                <dd className={value}>{item.name}</dd>
                {item.exchange_wish && (
                  <>
                    <dt className={caption}>Souhaité</dt>
                    <dd className={value}>{item.exchange_wish}</dd>
                  </>
                )}
                {item.condition_label && (
                  <>
                    <dt className={caption}>Contrôle</dt>
                    <dd className={value}>{item.condition_label}</dd>
                  </>
                )}
              </Fragment>
            ))}
            {rma.partner_refund_label && (
              <>
                <dt className={caption}>Remboursement du client</dt>
                <dd className={value}>{rma.partner_refund_label}</dd>
              </>
            )}
          </dl>
          <p className="mt-auto flex justify-between gap-3 rounded-md bg-gold-100 px-3 py-2 text-[13px] leading-[18px]">
            <span className="font-semibold text-fg">Avoir MYCA</span>
            <span className="font-bold text-fg">{rma.refunded ?? "après contrôle"}</span>
          </p>
        </section>

        <section className={`${card} flex flex-col gap-2.5 p-4 shadow-card`} aria-labelledby="myca-rma-actions">
          <CardTitle id="myca-rma-actions" icon="zap" iconClass="text-accent-text" className="mb-1">Actions rapides</CardTitle>
          <Link href={`/partenaire/commandes?commande=${rma.order_id}`} className={`${quickSecondary}`}>
            <span className="flex items-center gap-2"><RmaIcon name="truck" size={16} className="text-accent-text" />Voir la commande</span>
            <RmaIcon name="chevron-right" size={16} />
          </Link>
          {rma.actions.map((action) =>
            action === "expedie" ? (
              <ActionButton key={action} scope="partner" id={rma.id} action={action} icon="check" iconClass="text-accent-text" chevron className={`${quickSecondary}`}>
                Colis remis au transporteur
              </ActionButton>
            ) : (
              <ActionButton key={action} scope="partner" id={rma.id} action={action} icon="logout" chevron className={`${quickOutlineAccent}`}>
                Annuler la demande
              </ActionButton>
            ),
          )}
          {rma.can_declare_partner_refund && (
            <ActionButton scope="partner" id={rma.id} action="client-rembourse" icon="euro" iconClass="text-accent-text" chevron className={`${quickSecondary}`}>
              J’ai remboursé mon client
            </ActionButton>
          )}
          <a href="#myca-rma-messages" className={`${quickSecondary}`}>
            <span className="flex items-center gap-2"><RmaIcon name="mail" size={16} className="text-accent-text" />Ajouter un message (SAV)</span>
            <RmaIcon name="chevron-right" size={16} />
          </a>
        </section>
      </div>

      <section className={`${card} scroll-mt-4 p-4 shadow-card`} aria-labelledby="myca-rma-messages">
        <CardTitle id="myca-rma-messages" icon="mail" iconClass="text-accent-text">Échanges avec le SAV MYCA</CardTitle>
        <MessageList rma={rma} />
        {rma.is_open && <MessageForm scope="partner" id={rma.id} />}
      </section>
    </>
  );
}

