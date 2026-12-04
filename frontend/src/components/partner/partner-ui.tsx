import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { getPartnerSpace } from "@/lib/partner";

/** En-tête du menu partenaire : logo de la boutique (ou icône), nom, badge « Partenaire MYCA ». */
export async function PartnerNavHeader() {
  const p = await getPartnerSpace();
  return <PartnerIdentity name={p.company_name} logo={p.logo_url} />;
}

export function PartnerIdentity({ name, logo }: { name: string; logo?: string | null }) {
  return (
    <>
      <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-pill border-2 border-gold-500 bg-white text-navy-900 lg:size-14">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="size-full object-cover" width={56} height={56} />
        ) : (
          <Icon name="store" size={24} />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <span className="text-sm font-semibold">{name}</span>
        <span className="rounded-pill bg-gold-500 px-2.5 py-[3px] text-xs font-semibold text-navy-950">Partenaire MYCA</span>
      </span>
    </>
  );
}

/** Bandeau des pages partenaire (Figma « Bandeau/Partenaire B2B »). */
export function PartnerBanner({ kicker = "Espace Partenaire B2B", title, subtitle }: { kicker?: string; title: string; subtitle?: string }) {
  return (
    <section className="mb-4 flex items-stretch gap-4 overflow-hidden rounded-lg bg-hero text-white md:min-h-[132px] md:pe-5">
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 p-5 md:py-4 md:ps-8 md:pe-0">
        <p className="text-xs font-semibold tracking-[0.18em] text-gold-400 uppercase">{kicker}</p>
        <h1 className="font-display text-[28px] leading-9 font-semibold md:text-[34px] md:leading-10">{title}</h1>
        {subtitle && <p className="text-[15px] text-white/90">{subtitle}</p>}
      </div>
      <div className="relative hidden w-[300px] shrink-0 overflow-hidden lg:block 2xl:w-[520px]" aria-hidden="true">
        {/* eslint-disable @next/next/no-img-element */}
        <img src="/images/espace-partenaire-bandeau.webp" alt="" className="absolute inset-0 size-full object-cover" width={520} height={132} />
        <span className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-hero to-transparent" />
        <img src="/images/bandeau-b2b-trait-plein.svg" alt="" className="absolute top-0 right-0 h-full w-[50px]" width={50} height={132} />
        <img src="/images/bandeau-b2b-trait-oblique.svg" alt="" className="absolute top-0 right-[14px] h-full w-[66px]" width={66} height={132} />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <div className="hidden h-[118px] w-[150px] shrink-0 flex-col items-center justify-center gap-0.5 self-center rounded-pill border-2 border-gold-500 xl:flex" aria-hidden="true">
        <Icon name="crown" size={18} className="text-gold-400" />
        <span className="font-logo text-2xl leading-[26px] font-bold">MYCA®</span>
        <span className="text-[9px] leading-[11px] font-semibold tracking-[0.2em] text-gold-400">COLLECTIONS</span>
        <span className="text-[9px] leading-[11px] font-semibold tracking-[0.2em] text-gold-400">SPORTSWEAR</span>
      </div>
    </section>
  );
}

export type Kpi = {
  icon: string;
  label: string;
  value: string;
  detail?: string | null;
  url?: string | null;
  variation?: number | null;
};

const COLUMNS: Record<number, string> = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-3 2xl:grid-cols-6",
  7: "lg:grid-cols-4 2xl:grid-cols-7",
};

/** Indicateurs (partials/kpis.phtml) : icône, libellé, valeur, détail, variation vs période précédente. */
export function Kpis({ kpis }: { kpis: Kpi[] }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 ${COLUMNS[kpis.length] ?? "lg:grid-cols-4"}`} aria-label="Indicateurs">
      {kpis.map((k) => {
        const body = (
          <>
            <Icon name={k.icon as IconName} size={28} className="hidden shrink-0 text-icon-kpi sm:block" />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <span className="text-xs font-semibold text-fg-secondary">{k.label}</span>
              <span className="max-w-full truncate text-lg leading-6 font-bold sm:text-[22px] sm:leading-7">{k.value}</span>
              {k.detail && <span className="text-xs text-fg-muted">{k.detail}</span>}
              {k.variation != null && (
                <span className={`rounded-pill px-2 py-0.5 text-xs font-semibold ${k.variation >= 0 ? "bg-success-bg text-success" : "bg-danger-bg text-danger"}`}>
                  {`${k.variation >= 0 ? "+" : ""}${Math.trunc(k.variation)} %`}
                  <span className="sr-only"> par rapport à la période précédente</span>
                </span>
              )}
            </span>
            {k.url && <Icon name="chevron-right" size={16} className="shrink-0 text-fg-secondary" />}
          </>
        );
        const cls = "flex h-full items-center gap-3 rounded-lg border border-line bg-white p-3.5 shadow-card";
        return (
          <li key={k.label}>
            {k.url ? (
              <Link href={k.url} className={`${cls} hover:border-line-strong`}>{body}</Link>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
