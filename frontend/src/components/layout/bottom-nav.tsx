"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { useUi } from "./ui-store";

const item =
  "relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px] leading-3 font-semibold tracking-[0.04em] text-fg-muted uppercase transition-colors duration-150 hover:text-fg before:absolute before:inset-x-4 before:top-0 before:h-0.5 before:scale-x-0 before:bg-accent before:transition-transform before:duration-200 aria-[current=page]:text-fg aria-[current=page]:before:scale-x-100";

/**
 * Barre de navigation inférieure (< 1024 px), façon application : Accueil, Catégories (menu latéral),
 * Recherche, Favoris, Compte. Le panier reste dans l'en-tête.
 */
export function BottomNav() {
  const { pathname } = useUi();
  const { setMenuOpen, setSearchOpen } = useUi();
  const isAccount = pathname.startsWith("/customer") || pathname.startsWith("/sales/order");

  return (
    <nav
      aria-label="Navigation principale"
      className="myca-bottom-nav fixed inset-x-0 bottom-0 z-40 flex h-[var(--myca-bottom-nav-h)] border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-20px_rgb(15_27_53/0.5)] backdrop-blur-md lg:hidden"
    >
      <Link href="/" className={item} aria-current={pathname === "/" ? "page" : undefined}>
        <Icon name="home" />
        Accueil
      </Link>
      <button type="button" className={item} onClick={() => setMenuOpen(true)} aria-haspopup="dialog">
        <Icon name="layers" />
        Catégories
      </button>
      <button
        type="button"
        className={item}
        onClick={() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
          setSearchOpen(true);
        }}
      >
        <Icon name="search" />
        Recherche
      </button>
      <Link href="/wishlist" className={item} aria-current={pathname.startsWith("/wishlist") ? "page" : undefined}>
        <Icon name="heart" />
        Favoris
      </Link>
      <Link href="/customer/account" className={item} aria-current={isAccount ? "page" : undefined}>
        <Icon name="user" />
        Compte
      </Link>
    </nav>
  );
}
