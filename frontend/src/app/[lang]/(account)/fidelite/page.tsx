import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { getLoyaltyProgram } from "@/lib/loyalty";
import { AccountBanner, AccountSkeleton, EmptyState } from "@/components/account/account-ui";
import { Icon } from "@/components/icon";
import { RewardList } from "@/components/loyalty/reward-list";
import { btnPrimary, card, cardTitle } from "@/components/quote/myca-ui";

export const metadata: Metadata = { title: "Mon programme fidélité", robots: { index: false } };

const caption = "text-xs leading-4";

async function Program({ searchParams }: PageProps<"/[lang]/fidelite">) {
  const sp = await searchParams;
  const showAll = (Array.isArray(sp.historique) ? sp.historique[0] : sp.historique) === "tout";
  const p = await getLoyaltyProgram(showAll);

  // Programme désactivé, ou compte boutique sans points B2B : la page Magento renvoie vers le compte.
  if (!p.available) {
    return (
      <EmptyState
        icon="gift"
        title="Le programme fidélité n’est pas disponible pour votre compte."
        text="Retrouvez vos commandes et vos avantages dans votre espace client."
        cta={["Retour à mon compte", "/customer/account"]}
      />
    );
  }

  const hasRewards = p.rewards.length > 0;
  const earn: { icon: React.ReactNode; title: string; text: string }[] = [
    { icon: <Icon name="cart" size={18} className="mt-0.5 shrink-0 text-fg" />, title: "Vos achats sur la boutique", text: `1 € dépensé (montant éligible, après remise, hors livraison) = ${p.points_per_euro_label}` },
    { icon: <Icon name="clock" size={18} className="mt-0.5 shrink-0 text-fg" />, title: "Quand sont-ils utilisables ?", text: "Vos points restent en attente jusqu’à la fin du délai de retour de votre commande livrée, puis deviennent utilisables." },
    { icon: <Icon name="refresh" size={18} className="mt-0.5 shrink-0 text-fg" />, title: "En cas de retour", text: "Les points des seuls articles remboursés sont retirés." },
  ];
  if (p.expiry_months > 0) {
    earn.push({ icon: <Icon name="alert" size={18} className="mt-0.5 shrink-0 text-fg" />, title: "Validité", text: `Vos points expirent après ${p.expiry_months} mois sans achat.` });
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className={`${card} flex items-center gap-3 p-4 shadow-card`}>
          <Icon name="gift" size={28} className="shrink-0 text-icon-kpi" />
          <span className="flex flex-col">
            <span className={`${caption} font-semibold text-fg-secondary`}>Mes points fidélité</span>
            <span className="text-[22px] leading-7 font-bold text-fg">{p.points_available_label}</span>
            {p.points_pending > 0 && <span className={`${caption} text-fg-muted`}>+ {p.points_pending_label} en attente de validation</span>}
          </span>
        </div>
        <div className={`${card} flex items-center gap-3 p-4 shadow-card`}>
          <Icon name="award" size={28} className="shrink-0 text-icon-kpi" />
          <span className="flex flex-col">
            <span className={`${caption} font-semibold text-fg-secondary`}>Ma prochaine récompense</span>
            {p.next_reward ? (
              <>
                <span className="text-[22px] leading-7 font-bold text-fg">Bon d’achat de {p.next_reward.amount_label}</span>
                <span className={`${caption} text-fg-muted`}>à {p.next_reward.points_label}</span>
              </>
            ) : hasRewards ? (
              <span className="text-lg leading-6 font-bold text-fg">Toutes les récompenses sont à votre portée</span>
            ) : (
              <span className="text-[13px] leading-[18px] text-fg-secondary">Les récompenses seront bientôt annoncées.</span>
            )}
          </span>
        </div>
        {hasRewards && (
          <div className="flex flex-wrap items-start gap-2.5 md:col-span-2 xl:col-span-1">
            <a href="#myca-loyalty-rewards" className={btnPrimary}>
              <Icon name="gift" size={16} />
              Utiliser mes points
            </a>
          </div>
        )}
      </div>

      {hasRewards && (
        <section className={`${card} p-4`} aria-labelledby="myca-loyalty-progress">
          <h2 id="myca-loyalty-progress" className={cardTitle}>
            <Icon name="trend" size={18} />
            Ma progression
          </h2>
          <ol className="flex items-start overflow-x-auto pb-1">
            {p.progress.flatMap((step, i) => {
              const items = [];
              if (i > 0) {
                items.push(
                  <li key={`bar-${i}`} className="min-w-2 flex-1 pt-4" aria-hidden="true">
                    <span className={`block h-[3px] rounded-[2px] ${step.reached ? "bg-green-600" : "bg-gray-300"}`} />
                  </li>,
                );
              }
              items.push(
                <li key={`step-${i}`} className="flex min-w-14 flex-col items-center gap-1 text-center sm:min-w-[72px]">
                  <span className={`flex size-8 items-center justify-center rounded-pill ${step.reached ? "bg-green-600 text-white" : "border border-line-strong bg-surface-subtle text-fg-secondary"}`}>
                    <Icon name={step.amount_label === null ? "star" : "gift"} size={16} />
                  </span>
                  <span className="text-xs leading-4 font-semibold text-fg">{step.points_label}</span>
                  {step.amount_label && <span className={`${caption} text-fg-muted`}>{step.amount_label}</span>}
                  <span className="sr-only">{step.reached ? "atteint" : "à atteindre"}</span>
                </li>,
              );
              return items;
            })}
          </ol>
        </section>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <section className={`${card} p-4`} aria-labelledby="myca-loyalty-earn">
          <h2 id="myca-loyalty-earn" className={cardTitle}>
            <Icon name="info" size={18} />
            Comment gagner des points ?
          </h2>
          <ul className="flex flex-col divide-y divide-line">
            {earn.map((e) => (
              <li key={e.title} className="flex gap-3 py-2.5">
                {e.icon}
                <span className="flex flex-col">
                  <span className="text-[13px] leading-[18px] font-semibold text-fg">{e.title}</span>
                  <span className={`${caption} text-fg-secondary`}>{e.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section id="myca-loyalty-rewards" className={`${card} scroll-mt-4 p-4`} aria-labelledby="myca-loyalty-rewards-title">
          <h2 id="myca-loyalty-rewards-title" className={cardTitle}>
            <Icon name="gift" size={18} />
            Mes récompenses disponibles
          </h2>
          {hasRewards ? <RewardList rewards={p.rewards} /> : <p className="text-[13px] leading-[18px] text-fg-secondary">Les récompenses seront bientôt annoncées.</p>}
          {p.vouchers.length > 0 && (
            <>
              <h3 className="mt-4 mb-2 font-sans text-[13px] leading-[18px] font-semibold text-fg">Mes bons d’achat à utiliser</h3>
              <ul className="flex flex-col gap-2">
                {p.vouchers.map((v) => (
                  <li key={v.code} className="flex items-center justify-between gap-3 rounded-md bg-surface-subtle px-3 py-2 text-[13px] leading-[18px]">
                    <span className="font-mono font-semibold break-all text-fg select-all">{v.code}</span>
                    <span className="font-semibold whitespace-nowrap text-fg">{v.amount_label}</span>
                  </li>
                ))}
              </ul>
              <p className={`mt-2 ${caption} text-fg-secondary`}>Saisissez le code dans votre panier. Un bon s’utilise une fois, sur votre compte uniquement.</p>
            </>
          )}
        </section>

        <section id="myca-loyalty-history" className={`${card} scroll-mt-4 p-4`} aria-labelledby="myca-loyalty-history-title">
          <h2 id="myca-loyalty-history-title" className={cardTitle}>
            <Icon name="clock" size={18} />
            Historique de mes points
            {p.history_has_more && (
              <Link href="/fidelite?historique=tout#myca-loyalty-history" scroll={false} className="ms-auto inline-flex min-h-11 items-center gap-1 text-xs leading-4 font-semibold text-fg md:min-h-0">
                Voir tout
                <Icon name="arrow-right" size={14} />
              </Link>
            )}
          </h2>
          {p.history.length ? (
            <table className="w-full text-[13px] leading-[18px]">
              <thead>
                <tr className="bg-surface-subtle text-left text-xs leading-4 font-semibold text-fg-secondary">
                  <th scope="col" className="px-2.5 py-2">Date</th>
                  <th scope="col" className="px-2.5 py-2">Action</th>
                  <th scope="col" className="px-2.5 py-2 text-right">Points</th>
                </tr>
              </thead>
              <tbody>
                {p.history.map((h, i) => (
                  <tr key={i} className="border-b border-line align-top">
                    <td className="px-2.5 py-2 whitespace-nowrap text-fg">{h.date_label}</td>
                    <td className="px-2.5 py-2 text-fg">
                      {h.label}
                      <span className={`block ${caption} text-fg-secondary`}>{h.reason}</span>
                    </td>
                    <td className={`px-2.5 py-2 text-right font-semibold whitespace-nowrap ${h.negative ? "text-danger" : "text-fg"}`}>
                      {h.points_label}
                      {h.pending && <span className={`block ${caption} font-normal text-fg-muted`}>en attente</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-[13px] leading-[18px] text-fg-secondary">Vos points apparaîtront ici après votre premier achat.</p>
          )}
        </section>
      </div>

      <section className={`${card} p-4`} aria-labelledby="myca-loyalty-summary">
        <h2 id="myca-loyalty-summary" className={cardTitle}>
          <Icon name="chart" size={18} />
          Mon solde en détail
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {p.totals.map((t) => (
            <div key={t.label} className="rounded-md bg-surface-subtle p-3">
              <dt className={`${caption} font-semibold text-fg-secondary`}>{t.label}</dt>
              <dd className={`text-lg leading-6 font-bold ${t.value < 0 ? "text-danger" : "text-fg"}`}>{t.value_label}</dd>
            </div>
          ))}
        </dl>
        {p.points_available < 0 && (
          <p className={`mt-3 ${caption} text-fg-secondary`}>
            Votre solde est négatif : des points déjà utilisés provenaient d’articles retournés. Il sera compensé par vos prochains achats.
          </p>
        )}
      </section>

      <p className="flex gap-2 rounded-md bg-warning-bg p-3 text-xs leading-4 text-warning">
        <Icon name="alert" size={16} className="mt-px shrink-0" />
        <span>Points crédités uniquement sur le montant éligible, retirés au prorata en cas de remboursement, sans double attribution. Le règlement du programme figure dans nos CGV.</span>
      </p>
    </div>
  );
}

export default function LoyaltyPage(props: PageProps<"/[lang]/fidelite">) {
  return (
    <>
      <AccountBanner title="Mon programme fidélité" subtitle="Cumulez des points sur vos achats éligibles et transformez-les en remises sur vos prochaines commandes." />
      <Suspense fallback={<AccountSkeleton />}>
        <Program {...props} />
      </Suspense>
    </>
  );
}
