"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/icon";
import { useUi } from "./ui-store";

const btn =
  "size-11 shrink-0 items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-white lg:size-8";

/** Actions de l'en-tête : recherche (Ctrl/⌘ K), compte, favoris, panier. */
export function HeaderActions({ cartBadge }: { cartBadge?: React.ReactNode }) {
  const { searchOpen, toggleSearch } = useUi();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSearch]);

  return (
    <div className="ms-auto flex items-center lg:gap-1">
      <button
        type="button"
        onClick={toggleSearch}
        aria-label="Rechercher"
        aria-expanded={searchOpen}
        className={`${btn} hidden sm:inline-flex`}
      >
        <Icon name="search" />
      </button>
      <Link href="/customer/account" aria-label="Mon compte" className={`${btn} hidden lg:inline-flex`}>
        <Icon name="user" />
      </Link>
      <Link href="/wishlist" aria-label="Mes favoris" className={`${btn} hidden md:inline-flex`}>
        <Icon name="heart" />
      </Link>
      <Link href="/checkout/cart" aria-label="Panier" className={`${btn} relative inline-flex`}>
        <Icon name="cart" />
        {cartBadge}
      </Link>
    </div>
  );
}
