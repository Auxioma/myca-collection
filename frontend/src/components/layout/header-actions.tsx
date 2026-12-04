"use client";

import Link from "@/components/i18n/link";
import { useEffect } from "react";
import { Icon } from "@/components/icon";
import { LanguageMenu } from "@/components/i18n/language-switcher";
import { useDict } from "@/lib/i18n/client";
import { CartLink } from "./mini-cart";
import { useUi } from "./ui-store";

const iconBtn =
  "relative size-11 shrink-0 items-center justify-center text-fg transition-colors duration-150 hover:text-navy-700 focus-visible:outline-navy-900";

/**
 * Bouton de recherche de l'en-tête. variant « field » : faux champ « Rechercher » (≥ 1024 px, à gauche du logo) ;
 * « icon » : simple loupe (barre mobile et en-tête compact).
 */
export function SearchButton({ variant = "icon", className = "" }: { variant?: "icon" | "field"; className?: string }) {
  const { searchOpen, toggleSearch } = useUi();
  const d = useDict();
  if (variant === "field") {
    return (
      <button
        type="button"
        onClick={toggleSearch}
        aria-label={d.header.search}
        aria-expanded={searchOpen}
        className={`group h-11 w-full max-w-64 items-center gap-3 border-b border-line-strong text-start text-fg-muted transition-colors duration-150 hover:border-fg hover:text-fg focus-visible:outline-navy-900 ${className}`}
      >
        <Icon name="search" size={20} className="shrink-0 text-fg" />
        <span className="flex-1 truncate text-[13px] tracking-wide" aria-hidden="true">{d.header.search}</span>
        <kbd className="hidden font-sans text-[11px] text-fg-muted xl:inline" aria-hidden="true">Ctrl K</kbd>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={toggleSearch}
      aria-label={d.header.search}
      aria-expanded={searchOpen}
      className={`${iconBtn} inline-flex ${className}`}
    >
      <Icon name="search" />
    </button>
  );
}

/**
 * Actions de l'en-tête : compte, favoris, panier (et la loupe en variante compacte).
 * Le raccourci Ctrl/⌘ K n'est écouté que par l'instance principale (shortcut).
 */
export function HeaderActions({
  cartBadge,
  withSearch = false,
  shortcut = false,
  className = "",
}: {
  cartBadge?: React.ReactNode;
  withSearch?: boolean;
  shortcut?: boolean;
  className?: string;
}) {
  const { toggleSearch } = useUi();
  const d = useDict();

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSearch, shortcut]);

  return (
    <div className={`flex items-center justify-end ${className}`}>
      {withSearch && <SearchButton />}
      <LanguageMenu className="hidden lg:block" />
      <Link href="/customer/account" aria-label={d.header.account} className={`${iconBtn} hidden lg:inline-flex`}>
        <Icon name="user" />
      </Link>
      <Link href="/wishlist" aria-label={d.header.wishlist} className={`${iconBtn} hidden md:inline-flex`}>
        <Icon name="heart" />
      </Link>
      <CartLink className={`${iconBtn} inline-flex`} badge={cartBadge} />
    </div>
  );
}
