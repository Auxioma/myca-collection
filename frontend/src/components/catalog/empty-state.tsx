import Link from "@/components/i18n/link";

/** État vide des listes (aucun résultat, filtres trop restrictifs). */
export function EmptyState({
  title,
  text,
  action,
  children,
}: {
  title: string;
  text?: string;
  action?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center border-y border-line px-6 py-16 text-center md:py-24">
      <span className="font-logo text-5xl leading-none text-navy-900/15" aria-hidden="true">M</span>
      <p className="type-display-m mt-5 max-w-lg text-fg">{title}</p>
      {text && <p className="type-body mt-3 max-w-md text-fg-secondary">{text}</p>}
      {action && (
        <Link href={action.href} className="btn btn-outline mt-8">
          {action.label}
        </Link>
      )}
      {children}
    </div>
  );
}
