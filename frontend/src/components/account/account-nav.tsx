"use client";

import Link from "@/components/i18n/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useUi } from "@/components/layout/ui-store";
import { logout } from "@/app/actions/auth";

/** Rubriques de l'espace client, dans l'ordre de la maquette Hyvä (Menu latéral/Client B2C). */
const LINKS: { href: string; label: string; icon: IconName; match?: RegExp }[] = [
  { href: "/customer/account", label: "Tableau de bord", icon: "home", match: /^\/customer\/account\/?$/ },
  { href: "/sales/order/history", label: "Mes commandes", icon: "cart", match: /^\/sales\/order\// },
  { href: "/retours", label: "Mes retours & SAV", icon: "rotate-ccw", match: /^\/retours(\/(demande|voir))?\/?$/ },
  { href: "/devis", label: "Mes devis", icon: "file" },
  { href: "/wishlist", label: "Mes favoris", icon: "heart" },
  { href: "/review/customer", label: "Mes avis & notes", icon: "star" },
  { href: "/passeport/mes", label: "Mes passeports MYCA", icon: "qr" },
  { href: "/customer/account/edit", label: "Mon profil", icon: "user" },
  { href: "/customer/address", label: "Mes adresses", icon: "map-pin" },
  { href: "/stripe/customer/paymentmethods", label: "Mes moyens de paiement", icon: "card" },
  { href: "/fidelite", label: "Mon programme fidélité", icon: "gift" },
  { href: "/newsletter/manage", label: "Mes paramètres", icon: "settings" },
];

export function AccountNav({ loyalty = true }: { loyalty?: boolean }) {
  const { pathname } = useUi();
  const [open, setOpen] = useState(false);
  const isCurrent = (l: (typeof LINKS)[number]) =>
    l.match ? l.match.test(pathname) : pathname === l.href || pathname.startsWith(`${l.href}/`);

  return (
    <nav aria-label="Mon Espace Client" className="flex flex-col rounded-lg bg-sidebar p-3 text-white lg:self-start lg:py-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="account-links"
        className="flex min-h-11 w-full items-center gap-2.5 px-2 text-left lg:pointer-events-none"
      >
        <Icon name="user" size={26} className="shrink-0" />
        <span className="flex-1 text-[15px] leading-5 font-semibold">Mon Espace Client</span>
        <Icon name="chevron-down" size={18} className={`shrink-0 transition-transform lg:hidden ${open ? "rotate-180" : ""}`} />
      </button>
      <ul id="account-links" className={`mt-3 flex-col gap-0.5 lg:flex ${open ? "flex" : "hidden"}`}>
        {LINKS.filter((l) => loyalty || l.href !== "/fidelite").map((l) => {
          const current = isCurrent(l);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center gap-2.5 rounded-md px-3 py-2 text-[13px] leading-[18px] lg:min-h-9 ${
                  current ? "bg-nav-active font-semibold text-on-nav-active" : "text-white hover:bg-white/10"
                }`}
              >
                <Icon name={l.icon} size={18} className="shrink-0" />
                <span className="truncate">{l.label}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <form action={logout}>
            <button type="submit" className="flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] leading-[18px] text-white hover:bg-white/10 lg:min-h-9">
              <Icon name="logout" size={18} className="shrink-0" />
              Déconnexion
            </button>
          </form>
        </li>
      </ul>
      <div className="mt-auto hidden flex-col items-center gap-0.5 pt-10 text-gold-400 lg:flex" aria-hidden="true">
        <Icon name="crown" size={30} />
        <span className="font-logo text-[26px] leading-[30px] font-bold">MYCA®</span>
        <span className="text-[8px] leading-[10px] font-semibold tracking-[0.28em]">L’ÉLÉGANCE SPORTIVE</span>
      </div>
    </nav>
  );
}
