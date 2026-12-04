import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { productHref } from "@/lib/catalog";
import type { PassportRow, PublicPassport } from "@/lib/passport";
import { ExtraIcon, type ExtraIconName } from "./extra-icons";

/**
 * Page publique du passeport du vêtement (Myca_Passport::passport.phtml) : en-tête, onglets produit, carte passeport,
 * certificat d'authenticité et atouts. Contenu identique pour tous les visiteurs (mis en cache) ; les zones propres
 * à la requête (alerte de consultations, étiquette remplacée, bouton d'ajout) arrivent par les props `slots`.
 */

const ROW_ICONS: Record<string, IconName | ExtraIconName> = {
  model: "star", variant: "tag", collection: "globe", model_reference: "qr", cut: "shirt",
  material: "layers", grammage: "chart", manufactured_on: "calendar", origin: "map-pin", serial: "key",
};

const EXTRA = new Set<string>(["tag", "globe", "calendar", "key", "feather", "shield-check", "award", "info", "alert", "refresh"]);

function AnyIcon({ name, size, className }: { name: IconName | ExtraIconName; size: number; className?: string }) {
  return EXTRA.has(name) ? <ExtraIcon name={name as ExtraIconName} size={size} className={className} /> : <Icon name={name as IconName} size={size} className={className} />;
}

const STATUS_STYLES: Record<PassportRow["status"], string> = {
  certified: "text-success",
  declared: "text-fg-secondary",
  pending: "text-warning",
};

const TILES: [IconName | ExtraIconName, string, string][] = [
  ["crown", "Création originale", "MYCA®"],
  ["award", "Qualité", "premium"],
  ["layers", "Finitions", "soignées"],
  ["feather", "Confort", "& liberté"],
  ["shield-check", "Traçabilité", "garantie"],
];

const tab = "-mb-px inline-flex min-h-11 items-center border-b-2 px-1 text-sm leading-5 font-semibold whitespace-nowrap";

export function PassportView({
  passport: p,
  notices,
  claim,
}: {
  passport: PublicPassport;
  /** Alertes propres à la requête (consultations inhabituelles, étiquette remplacée). */
  notices?: React.ReactNode;
  /** Bouton « Ajouter à mes passeports » ou lien de connexion. */
  claim?: React.ReactNode;
}) {
  const productUrl = p.product_url_key ? productHref(p.product_url_key) : null;
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 pb-6">
      <nav aria-label="Fil d’Ariane">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-5 text-fg-secondary">
          <li className="flex items-center gap-2">
            <Link href="/" className="inline-flex items-center gap-1.5 hover:text-fg hover:underline">
              <Icon name="home" size={16} />
              Accueil
            </Link>
          </li>
          {productUrl && (
            <li className="flex items-center gap-2">
              <Icon name="chevron-right" size={14} className="text-fg-muted" />
              <Link href={productUrl} className="inline-flex items-center gap-1.5 hover:text-fg hover:underline">{p.model_name}</Link>
            </li>
          )}
          <li className="flex items-center gap-2 text-fg" aria-current="page">
            <Icon name="chevron-right" size={14} className="text-fg-muted" />
            Passeport &amp; certificat
          </li>
        </ol>
      </nav>

      <header className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <div className="flex items-center gap-4 sm:gap-6">
          {p.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image_url} alt="" width={148} height={148} className="size-24 shrink-0 rounded-xl border-2 border-brand-red bg-surface-subtle object-contain p-1 shadow-card sm:size-[148px]" />
          )}
          <div className="flex min-w-0 flex-col items-start gap-2">
            {p.collection && <span className="rounded-md bg-brand-red px-3 py-1 text-sm leading-5 font-semibold text-white">Collection {p.collection}</span>}
            <h1 className="font-display text-[28px] leading-tight font-semibold text-navy-900 sm:text-[40px]">{p.model_name}</h1>
            <p className="text-sm leading-5 text-fg-secondary sm:text-lg sm:leading-7">Passeport du vêtement &amp; certificat d’authenticité</p>
          </div>
        </div>
        {p.collection && (
          <div className="relative hidden h-[148px] flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-navy-900 text-white md:flex" aria-hidden="true">
            <span className="absolute inset-y-0 left-6 w-2 -skew-x-[18deg] bg-brand-red" />
            <span className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,var(--color-flag-blue)_33.3%,#fff_33.3%_66.6%,var(--color-brand-red)_66.6%)]" />
            <span className="font-logo text-2xl tracking-wide">MYCA<sup className="text-xs">®</sup></span>
            <span className="font-display text-[34px] leading-none font-semibold italic">{p.collection}</span>
            <span className="text-[10px] font-semibold tracking-[0.35em] uppercase opacity-80">L’élégance sportive</span>
          </div>
        )}
      </header>

      {productUrl && (
        <nav className="flex gap-6 overflow-x-auto overflow-y-hidden border-b border-line" aria-label="Informations du produit">
          <Link href={productUrl} className={`${tab} border-transparent text-fg-secondary hover:text-fg`}>Description</Link>
          <span className={`${tab} border-accent text-accent-text`} aria-current="page">Passeport &amp; certificat</span>
          {p.has_materials && (
            <Link href={`${productUrl}#materials`} className={`${tab} border-transparent text-fg-secondary hover:text-fg`}>Matières &amp; entretien</Link>
          )}
        </nav>
      )}

      {!p.active && (
        <p className="flex gap-2 rounded-md bg-danger-bg p-3 text-[13px] leading-[18px] text-danger" role="alert">
          <ExtraIcon name="alert" size={18} className="mt-0.5 shrink-0" />
          <span>
            <strong>Ce passeport a été révoqué le {p.revoked_at_label}.</strong>{" "}
            Motif : {p.revoked_reason}. Il ne garantit plus l’authenticité de ce vêtement ; contactez MYCA en cas de doute.
          </span>
        </p>
      )}
      {notices}

      <div className={`grid gap-5 ${p.certificate ? "lg:grid-cols-[minmax(0,575fr)_minmax(0,500fr)]" : ""}`}>
        <section className="overflow-hidden rounded-xl border border-line-strong bg-surface shadow-card" aria-labelledby="myca-passport-title">
          <div className="flex items-center gap-4 bg-navy-900 px-5 py-4 text-white">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-md border-2 border-gold-400 text-gold-400 sm:size-14">
              <ExtraIcon name="globe" size={28} />
            </span>
            <h2 id="myca-passport-title" className="grow font-sans text-lg leading-6 font-bold tracking-wide uppercase sm:text-2xl sm:leading-7">
              Passeport<br />du vêtement
            </h2>
            <span className="hidden font-logo text-3xl sm:block" aria-hidden="true">MYCA<sup className="text-xs">®</sup></span>
          </div>
          <div className="grid gap-5 p-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:p-5">
            {p.image_url && (
              <div className="flex items-center justify-center self-start rounded-lg border border-line bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image_url} alt={p.model_name} className="size-[180px] object-contain" width={180} height={180} loading="lazy" />
              </div>
            )}
            <dl className="flex flex-col divide-y divide-line text-sm leading-5">
              {p.rows.map((row) => (
                <div key={row.key} className="grid grid-cols-[minmax(0,128px)_minmax(0,1fr)] gap-x-4 py-2 sm:grid-cols-[minmax(0,175px)_minmax(0,1fr)]">
                  <dt className="flex items-center gap-2.5 font-semibold text-navy-900">
                    <AnyIcon name={ROW_ICONS[row.key] ?? "check"} size={18} className="shrink-0 text-navy-900" />
                    {row.label}
                  </dt>
                  <dd className="relative flex flex-col [overflow-wrap:anywhere] before:absolute before:-ms-3 before:text-fg-secondary before:content-[':']">
                    {row.value !== null && <span className="font-medium text-fg">{row.value}</span>}
                    <span className={`text-xs leading-4 ${STATUS_STYLES[row.status] ?? "text-warning"}`}>{row.status_label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mx-4 mb-4 flex flex-col gap-4 rounded-lg bg-surface-subtle p-4 sm:mx-5 sm:mb-5 sm:flex-row sm:items-center">
            <div
              className="size-[120px] shrink-0 rounded-md bg-white p-1.5 text-fg [&_svg]:size-full"
              role="img"
              aria-label="QR code de ce passeport"
              // SVG produit par Magento (bibliothèque endroid/qr-code) à partir de l'identifiant validé : contenu de confiance.
              dangerouslySetInnerHTML={{ __html: p.qr_svg }}
            />
            <Icon name="qr" size={40} className="hidden shrink-0 text-brand-red sm:block" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <p className="text-lg leading-6 font-bold text-navy-900">Scannez le QR code</p>
              <p className="text-[13px] leading-[18px] text-fg-secondary">Il pointe vers cette fiche sécurisée (lot, matière, origine, certificat) pour vérifier l’authenticité de votre vêtement.</p>
              <p className="text-xs leading-4 [overflow-wrap:anywhere] text-fg-secondary">N° de passeport : {p.number}</p>
              {p.active && claim}
            </div>
          </div>
        </section>

        {p.certificate && (
          <section
            className="relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-gold-500 p-6 text-center outline outline-1 -outline-offset-[10px] outline-gold-500 sm:p-8"
            style={{ background: "radial-gradient(circle at 50% 30%, #fffdf7, #f8f0dc)" }}
            aria-labelledby="myca-certificate-title"
          >
            <Icon name="crown" size={48} className="text-gold-500" />
            <p className="font-logo text-[40px] leading-none text-navy-900" aria-hidden="true">MYCA<sup className="text-base">®</sup></p>
            <h2 id="myca-certificate-title" className="font-display text-[26px] leading-tight font-semibold tracking-wide text-navy-900 uppercase sm:text-[30px]">
              Certificat d’authenticité
            </h2>
            <p className="max-w-[380px] text-base leading-6 text-navy-900">Ce vêtement est une création originale MYCA®, conçue selon nos standards de qualité, de style et d’exigence.</p>
            <p
              className="my-2 px-12 py-2 text-lg leading-6 font-semibold text-navy-900"
              style={{ background: "linear-gradient(180deg, #f3d27a, #d4a537)", clipPath: "polygon(0 0, 100% 0, calc(100% - 14px) 50%, 100% 100%, 0 100%, 14px 50%)" }}
            >
              Collection {p.collection}
            </p>
            <div className="flex w-full items-end justify-between gap-4">
              <dl className="flex min-w-0 flex-col gap-1 text-left text-sm leading-5 text-navy-900">
                <div><dt className="inline font-bold">Modèle&nbsp;:</dt> <dd className="inline">{p.model_name}</dd></div>
                <div><dt className="inline font-bold">N° d’authenticité&nbsp;:</dt> <dd className="inline break-all">{p.number}</dd></div>
                <div className="mt-4 w-48 max-w-full border-t border-navy-900/40 pt-1 text-xs text-fg-secondary">La Direction MYCA®</div>
              </dl>
              <span
                className="relative flex size-24 shrink-0 flex-col items-center justify-center rounded-full font-logo text-navy-900 sm:size-28"
                style={{ background: "radial-gradient(circle at 35% 30%, #fbe7a6, #d4a537 60%, #a87a1c)", boxShadow: "0 0 0 3px #f3d27a, 0 0 0 5px #a87a1c, 0 4px 10px rgb(0 0 0 / 0.15)" }}
                aria-hidden="true"
              >
                <span className="text-lg leading-5 font-bold">MYCA<sup className="text-[8px]">®</sup></span>
                <span className="text-[10px] font-semibold tracking-[0.15em] uppercase">Original</span>
              </span>
            </div>
            <p className="mt-3 text-xs leading-4 text-fg-secondary">Vérifiable à tout moment à l’adresse de ce QR code ; une image du certificat ne suffit pas à prouver l’authenticité.</p>
          </section>
        )}
      </div>

      <p className="flex gap-2 rounded-md bg-warning-bg p-3 text-xs leading-4 text-warning">
        <ExtraIcon name="alert" size={16} className="mt-px shrink-0" />
        <span>Le certificat d’authenticité MYCA ne remplace pas une certification réglementaire (étiquetage textile, sécurité des produits).</span>
      </p>

      <ul className="grid grid-cols-2 gap-y-4 rounded-xl border border-line bg-surface p-4 shadow-card sm:grid-cols-3 lg:grid-cols-5 lg:py-5">
        {TILES.map(([icon, title, subtitle], i) => (
          <li key={title} className={`flex items-center justify-center gap-3 px-3 ${i > 0 ? "lg:border-s lg:border-line" : ""}`}>
            <AnyIcon name={icon} size={32} className="shrink-0 text-gold-700" />
            <span className="text-sm leading-5 font-semibold text-navy-900">{title}<br />{subtitle}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
