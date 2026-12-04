"use client";

import Link from "@/components/i18n/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useUi } from "@/components/layout/ui-store";

/** Rubriques de l'espace partenaire (Myca\Partner\ViewModel\PartnerSpace::NAVIGATION), même ordre et mêmes URL. */
export const PARTNER_LINKS: { href: string; label: string; icon: IconName; exact?: boolean }[] = [
  { href: "/partenaire", label: "Tableau de bord", icon: "home", exact: true },
  { href: "/partenaire/commander", label: "Passer une commande", icon: "cart" },
  { href: "/collections", label: "Catalogue MYCA", icon: "shirt" },
  { href: "/partenaire/commandes", label: "Mes commandes", icon: "layers" },
  { href: "/partenaire/livraisons", label: "Suivi des livraisons", icon: "truck" },
  { href: "/partenaire/marges", label: "Mes marges & ventes", icon: "chart" },
  { href: "/partenaire/factures", label: "Mes factures", icon: "file" },
  { href: "/partenaire/retours", label: "Retours & SAV", icon: "rotate-ccw" },
  { href: "/partenaire/clients", label: "Mes clients", icon: "users" },
  { href: "/partenaire/profil", label: "Mon profil boutique", icon: "store" },
  { href: "/partenaire/parametres", label: "Paramètres", icon: "settings" },
];

/** Menu latéral partenaire (Figma « Menu latéral/Partenaire B2B ») : pastille logo, nom de la boutique, rubriques. */
export function PartnerNav({ header }: { header: React.ReactNode }) {
  const { pathname } = useUi();
  const [open, setOpen] = useState(false);
  const current = (l: (typeof PARTNER_LINKS)[number]) =>
    l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`);

  return (
    <nav aria-label="Espace partenaire" className="flex flex-col rounded-lg bg-sidebar p-3 text-white lg:self-start lg:py-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="partner-links"
        className="flex min-h-11 w-full items-center gap-2.5 text-left lg:pointer-events-none"
      >
        {header}
        <Icon name="chevron-down" size={18} className={`shrink-0 transition-transform lg:hidden ${open ? "rotate-180" : ""}`} />
      </button>
      <ul id="partner-links" className={`mt-3 flex-col gap-0.5 lg:flex ${open ? "flex" : "hidden"}`}>
        {PARTNER_LINKS.map((l) => {
          const isCurrent = current(l);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2 text-[13px] leading-[18px] lg:min-h-9 ${
                  isCurrent ? "bg-nav-active text-on-nav-active" : "text-white hover:bg-white/10"
                }`}
              >
                <Icon name={l.icon} size={18} className="shrink-0" />
                <span className="truncate">{l.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto hidden flex-col items-center gap-0.5 pt-10 text-gold-400 lg:flex" aria-hidden="true">
        <Icon name="crown" size={30} />
        <span className="font-logo text-[26px] leading-[30px] font-bold">MYCA®</span>
        <span className="text-[8px] leading-[10px] font-semibold tracking-[0.28em]">L’ÉLÉGANCE SPORTIVE</span>
      </div>
    </nav>
  );
}
