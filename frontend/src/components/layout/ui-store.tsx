"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { stripLocale } from "@/lib/i18n/locales";

/** État d'interface partagé entre l'en-tête, la barre mobile et le menu latéral. */
type UiState = {
  /**
   * Chemin courant sans préfixe de langue (/en/polos → /polos), connu après hydratation (lu dans <PathnameSync> sous
   * Suspense) : les comparaisons de chemins (page active…) sont les mêmes dans toutes les langues.
   */
  pathname: string;
  setPathname: (p: string) => void;
  menuOpen: boolean;
  searchOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  toggleSearch: () => void;
};

const UiContext = createContext<UiState | null>(null);

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const toggleSearch = useCallback(() => setSearchOpen((o) => !o), []);
  const value = useMemo(
    () => ({ pathname, setPathname, menuOpen, searchOpen, setMenuOpen, setSearchOpen, toggleSearch }),
    [pathname, menuOpen, searchOpen, toggleSearch],
  );
  return <UiContext value={value}>{children}</UiContext>;
}

export function useUi(): UiState {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi doit être utilisé dans <UiProvider>");
  return ctx;
}

/** Suit la navigation : met à jour le chemin et ferme menu et recherche. À placer sous <Suspense>. */
export function PathnameSync() {
  const current = usePathname();
  const { setPathname, setMenuOpen, setSearchOpen } = useUi();
  useEffect(() => {
    setPathname(stripLocale(current));
    setMenuOpen(false);
    setSearchOpen(false);
  }, [current, setPathname, setMenuOpen, setSearchOpen]);
  return null;
}
