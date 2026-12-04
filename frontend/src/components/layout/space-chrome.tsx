import Link from "@/components/i18n/link";
import { cacheLife } from "next/cache";
import { Icon } from "@/components/icon";
import { logout } from "@/app/actions/auth";

/** Pièces communes aux en-têtes et pieds de page des espaces client et partenaire (thème Hyvä). */

export const spaceMenuItem = "block w-full px-4 py-2.5 text-left text-sm leading-5 hover:bg-surface-subtle";

export function SpaceMenuLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className={spaceMenuItem}>{children}</Link>
    </li>
  );
}

export function SpaceMenuLogout() {
  return (
    <li>
      <form action={logout}>
        <button type="submit" className={spaceMenuItem}>Se déconnecter</button>
      </form>
    </li>
  );
}

export function SpaceDivider({ className = "md:block" }: { className?: string }) {
  return <span className={`hidden h-7 w-px shrink-0 bg-white ${className}`} aria-hidden="true" />;
}

export function SpaceHelpLink({ className = "ms-auto md:size-8" }: { className?: string }) {
  return (
    <Link href="/contact" className={`inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-white/10 ${className}`} aria-label="Aide et contact">
      <Icon name="help" size={22} />
    </Link>
  );
}

export function Tricolore() {
  return (
    <div className="flex shrink-0" aria-hidden="true">
      <span className="h-2.5 w-10 bg-flag-blue" />
      <span className="h-2.5 w-10 bg-white" />
      <span className="h-2.5 w-10 bg-brand-red" />
    </div>
  );
}

/** Liens légaux séparés par « | », comme les pieds de page Hyvä des espaces. */
export function LegalList({ links }: { links: [string, string][] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] leading-[18px]">
      {links.flatMap(([label, href], i) => [
        i > 0 && <li key={`${href}-sep`} className="text-xs" aria-hidden="true">|</li>,
        <li key={href}>
          <Link href={href} className="block py-2 hover:underline lg:py-0">{label}</Link>
        </li>,
      ])}
    </ul>
  );
}

/** Année du copyright : mise en cache (une date lue au rendu empêcherait le prérendu de la coque). */
export async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
