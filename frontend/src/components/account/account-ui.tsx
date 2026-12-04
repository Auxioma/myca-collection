import Link from "@/components/i18n/link";
import { Icon, type IconName } from "@/components/icon";
import { formatIsoDate, orderStatusTone, type AccountOrderStep } from "@/lib/account";

/** Bandeau des pages de l'espace client (Figma « Bandeau/Client B2C »). */
export function AccountBanner({ title = "Mon Espace Client", subtitle }: { title?: string; subtitle?: string }) {
  return (
    <section className="mb-4 flex items-center gap-6 overflow-hidden rounded-lg bg-hero text-white md:h-[150px] md:pe-7">
      <div className="relative hidden h-full w-[440px] shrink-0 md:block" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/espace-client-bandeau.webp" alt="" className="size-full object-cover" width={440} height={150} />
        <span className="absolute inset-y-0 right-0 w-[140px] bg-gradient-to-r from-transparent to-hero" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5 md:p-0">
        <h1 className="font-display text-xl leading-7 font-semibold md:text-2xl md:leading-[30px]">{title}</h1>
        {subtitle && <p className="text-[15px] text-white/90">{subtitle}</p>}
      </div>
      <div className="hidden shrink-0 flex-col items-center lg:flex" aria-hidden="true">
        <Icon name="crown" size={30} className="text-gold-400" />
        <span className="font-logo text-[28px] leading-8 font-bold">MYCA®</span>
        <span className="text-[8px] leading-[10px] font-semibold tracking-[0.28em]">L’ÉLÉGANCE SPORTIVE</span>
        <span className="mt-1 flex">
          <span className="h-[3px] w-6 bg-flag-blue" />
          <span className="h-[3px] w-6 bg-white" />
          <span className="h-[3px] w-6 bg-brand-red" />
        </span>
      </div>
    </section>
  );
}

export function Card({ title, icon, aside, children, className = "" }: {
  title?: React.ReactNode;
  icon?: IconName;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-line bg-surface p-4 ${className}`}>
      {title && (
        <h2 className="mb-3 flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg">
          {icon && <Icon name={icon} size={18} />}
          {title}
          {aside && <span className="ms-auto">{aside}</span>}
        </h2>
      )}
      {children}
    </section>
  );
}

const TONES = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
  info: "bg-info-bg text-info",
  neutral: "bg-neutral-bg text-neutral",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold ${TONES[orderStatusTone(status)]}`}>
      {status}
    </span>
  );
}

/** Badge d'un statut déjà qualifié par Magento (OrderProgress : libellé + teinte). */
export function ToneBadge({ label, tone }: { label: string; tone: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold ${TONES[tone as keyof typeof TONES] ?? TONES.neutral}`}>
      {label}
    </span>
  );
}

const STEP_ICONS: Record<string, IconName> = { validated: "check", preparation: "check", shipped: "truck", delivered: "home" };

/**
 * Suivi d'une commande en 4 étapes (Hyvä Magento_Sales::order/myca-tracking.phtml) : pastille validée en vert,
 * à venir en gris, dates réelles uniquement.
 */
export function OrderSteps({ number, steps }: { number: string; steps: AccountOrderStep[] }) {
  return (
    <ol className="flex items-start" aria-label={`Suivi de la commande ${number}`}>
      {steps.map((step, i) => {
        const done = step.state === "done";
        return [
          i > 0 && (
            <li key={`${step.code}-line`} className="w-3 shrink-0 pt-4 sm:w-6" aria-hidden="true">
              <span className={`block h-[3px] rounded-[2px] ${done ? "bg-green-600" : "bg-gray-300"}`} />
            </li>
          ),
          <li key={step.code} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
            <span
              className={`flex size-8 items-center justify-center rounded-pill ${
                done ? "bg-green-600 text-white" : "border border-line-strong bg-surface-subtle text-fg-secondary"
              }`}
            >
              <Icon name={done ? "check" : (STEP_ICONS[step.code] ?? "check")} size={16} />
            </span>
            <span className="text-[11px] leading-[14px] font-semibold text-fg sm:text-xs sm:leading-4">{step.label}</span>
            <span className="text-xs leading-4 text-fg-muted">
              {step.date ? (
                formatIsoDate(step.date)
              ) : (
                <>
                  <span className="sr-only">{done ? "terminée" : "à venir"}</span>—
                </>
              )}
            </span>
          </li>,
        ];
      })}
    </ol>
  );
}

export function EmptyState({ icon, title, text, cta }: { icon: IconName; title: string; text?: string; cta?: [string, string] }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
      <Icon name={icon} size={28} className="text-fg-muted" />
      <p className="font-semibold">{title}</p>
      {text && <p className="max-w-md text-sm text-fg-secondary">{text}</p>}
      {cta && (
        <Link href={cta[1]} className="mt-2 inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-sm font-semibold text-on-accent">
          {cta[0]}
        </Link>
      )}
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="h-24 animate-pulse rounded-lg bg-surface-subtle" />
      <div className="h-64 animate-pulse rounded-lg bg-surface-subtle" />
    </div>
  );
}
