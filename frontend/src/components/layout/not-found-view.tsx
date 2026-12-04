import Link from "@/components/i18n/link";
import { getI18n } from "@/lib/i18n/server";

/** Contenu de la page 404 du site public (bandeau gris, surtitre, titre Fraunces, deux actions). */
export async function NotFoundView() {
  const { d } = await getI18n();
  return (
    <section className="relative overflow-hidden bg-surface-subtle">
      <span
        className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 font-display text-[11rem] leading-none font-medium text-navy-900/[0.04] select-none md:text-[18rem]"
        aria-hidden="true"
      >
        404
      </span>
      <div className="container-site relative flex flex-col items-center py-20 text-center md:py-32">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex" aria-hidden="true">
            <span className="h-0.5 w-4 bg-flag-blue" />
            <span className="h-0.5 w-4 bg-gray-300" />
            <span className="h-0.5 w-4 bg-brand-red" />
          </span>
          <p className="type-overline text-accent-text">{d.notFound.overline}</p>
        </div>
        <h1 className="type-display-l max-w-[18ch] text-fg">{d.notFound.title}</h1>
        <p className="type-body mt-4 max-w-md text-fg-secondary">
          {d.notFound.text}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            {d.notFound.home}
          </Link>
          <Link href="/collections" className="btn btn-outline">
            {d.notFound.collections}
          </Link>
        </div>
      </div>
    </section>
  );
}
