import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { orderStatusTone } from "@/lib/account";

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
        <h1 className="font-display text-[26px] leading-8 font-semibold md:text-[30px] md:leading-9">{title}</h1>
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
    <section className={`rounded-lg border border-line bg-white p-4 shadow-card md:p-5 ${className}`}>
      {title && (
        <h2 className="mb-3 flex items-center gap-2 text-[15px] leading-5 font-semibold">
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
