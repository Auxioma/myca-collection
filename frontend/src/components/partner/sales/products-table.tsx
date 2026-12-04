import type { MarginProduct } from "@/lib/partner-sales";
import { badge, badgeTone, bodyS, captionStrong } from "./ui";

/** Marges par modèle (products-table.phtml) : tableau en desktop, cartes en mobile. */
export function ProductsTable({ products }: { products: MarginProduct[] }) {
  if (!products.length) {
    return <p className={`${bodyS} text-fg-secondary`}>Aucune vente déclarée sur la période. Renseignez vos prix de vente pour voir vos marges.</p>;
  }
  const th = "px-2.5 py-2 text-right whitespace-nowrap";
  return (
    <div className="relative md:overflow-x-auto">
      <table className={`w-full ${bodyS}`}>
        <thead className="hidden md:table-header-group">
          <tr className={`bg-surface-subtle text-left ${captionStrong} text-fg-secondary`}>
            <th scope="col" className="px-2.5 py-2">#</th>
            <th scope="col" className="px-2.5 py-2">Produit (modèle)</th>
            <th scope="col" className={th}>Qté</th>
            <th scope="col" className={th}>Vente moy. HT</th>
            <th scope="col" className={th}>Coût MYCA moy. HT</th>
            <th scope="col" className={th}>Marge</th>
            <th scope="col" className={th}>Taux</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.rank} className="grid grid-cols-[auto_1fr_auto] gap-x-3 gap-y-1 border-b border-line py-3 md:table-row md:py-0">
              <td className="text-fg-secondary md:px-2.5 md:py-3">{p.rank}</td>
              <td className="font-semibold text-fg md:px-2.5 md:py-3">{p.name}</td>
              <td className="whitespace-nowrap text-fg md:px-2.5 md:py-3 md:text-right">{p.qty}</td>
              <td className="col-span-3 text-fg-secondary md:px-2.5 md:py-3 md:text-right md:text-fg">
                <span className="md:hidden">Vente </span>{p.unit_sale}
              </td>
              <td className="col-span-3 text-fg-secondary md:px-2.5 md:py-3 md:text-right md:text-fg">
                <span className="md:hidden">Coût MYCA </span>{p.unit_cost}
              </td>
              <td className="col-span-2 font-semibold whitespace-nowrap text-fg md:px-2.5 md:py-3 md:text-right">{p.margin}</td>
              <td className="md:px-2.5 md:py-3 md:text-right">
                <span className={`${badge} ${p.rate_positive ? badgeTone.success : badgeTone.danger}`}>{p.rate}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
