import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Suspense } from "react";
import { formatOrderDate, getOrders } from "@/lib/account";
import { formatPrice } from "@/lib/catalog";
import { AccountBanner, AccountSkeleton, EmptyState, StatusBadge } from "@/components/account/account-ui";
import { Icon } from "@/components/icon";

export const metadata: Metadata = { title: "Mes commandes", robots: { index: false } };

async function Orders({ searchParams }: PageProps<"/[lang]/sales/order/history">) {
  const sp = await searchParams;
  const page = Math.max(1, Number(Array.isArray(sp.p) ? sp.p[0] : sp.p) || 1);
  const orders = await getOrders(page);

  if (!orders.total_count) {
    return <EmptyState icon="box" title="Vous n’avez pas encore passé de commande." cta={["Découvrir les collections", "/collections"]} />;
  }
  return (
    <>
      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
        <table className="w-full text-sm">
          <caption className="sr-only">Liste de vos commandes</caption>
          <thead className="hidden bg-surface-subtle text-left text-xs text-fg-secondary md:table-header-group">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Commande</th>
              <th scope="col" className="px-4 py-3 font-semibold">Date</th>
              <th scope="col" className="px-4 py-3 font-semibold">Articles</th>
              <th scope="col" className="px-4 py-3 font-semibold">Total</th>
              <th scope="col" className="px-4 py-3 font-semibold">Statut</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">Détail</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.items.map((o) => {
              const qty = o.items.reduce((n, i) => n + i.quantity_ordered, 0);
              return (
                <tr key={o.number} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 p-4 md:table-row md:p-0">
                  <td className="font-semibold md:px-4 md:py-3">n° {o.number}</td>
                  <td className="text-fg-secondary md:px-4 md:py-3 md:text-fg">{formatOrderDate(o.order_date)}</td>
                  <td className="text-fg-secondary md:px-4 md:py-3">{qty} article{qty > 1 ? "s" : ""}</td>
                  <td className="text-end font-semibold md:px-4 md:py-3 md:text-start">{formatPrice(o.total.grand_total)}</td>
                  <td className="md:px-4 md:py-3"><StatusBadge status={o.status} /></td>
                  <td className="text-end md:px-4 md:py-3">
                    <Link href={`/sales/order/view/${o.number}`} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-text hover:underline md:min-h-0">
                      Voir <span className="sr-only">la commande {o.number}</span>
                      <Icon name="chevron-right" size={16} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {orders.page_info.total_pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex justify-center gap-1.5">
          {Array.from({ length: orders.page_info.total_pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={p > 1 ? `/sales/order/history?p=${p}` : "/sales/order/history"}
              aria-current={p === page ? "page" : undefined}
              className="inline-flex size-10 items-center justify-center rounded-md border border-line text-sm font-semibold hover:border-fg aria-[current=page]:bg-fg aria-[current=page]:text-white"
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

export default function OrderHistoryPage(props: PageProps<"/[lang]/sales/order/history">) {
  return (
    <>
      <AccountBanner title="Mes commandes" subtitle="Suivez vos commandes et retrouvez leur détail." />
      <Suspense fallback={<AccountSkeleton />}>
        <Orders {...props} />
      </Suspense>
    </>
  );
}
