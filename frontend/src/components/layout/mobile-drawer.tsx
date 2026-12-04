"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CategoryNode } from "@/lib/catalog";
import { Icon, type IconName } from "@/components/icon";
import { useUi } from "./ui-store";

const href = (urlPath: string) => `/${urlPath}`;

const SHORTCUTS: [IconName, string, string][] = [
  ["user", "Mon compte", "/customer/account"],
  ["truck", "Suivi de commande", "/sales/guest/form"],
  ["rotate-ccw", "Retours & échanges", "/retours-echanges"],
  ["badge-check", "Aide & services", "/aide"],
  ["send", "Nous contacter", "/contact"],
];

/** Menu latéral mobile et tablette (< 1024 px) : catégories en accordéon, raccourcis, mention livraison. */
export function MobileDrawer({ items }: { items: CategoryNode[] }) {
  const { menuOpen, setMenuOpen } = useUi();
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (menuOpen && !d.open) d.showModal();
    if (!menuOpen && d.open) d.close();
  }, [menuOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        aria-label="Ouvrir le menu"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-white lg:hidden"
      >
        <Icon name="menu" size={24} />
      </button>

      <dialog
        ref={dialog}
        onClose={() => setMenuOpen(false)}
        onClick={(e) => e.target === dialog.current && setMenuOpen(false)}
        aria-label="Menu principal"
        className="m-0 h-dvh max-h-dvh w-[88vw] max-w-sm flex-col bg-surface p-0 text-fg backdrop:bg-navy-950/60 open:flex"
      >
        <div className="flex items-center justify-between bg-shell px-4 py-3 text-white">
          <Link href="/" className="flex flex-col leading-none" aria-label="MYCA, retour à l’accueil">
            <span className="font-logo text-2xl font-bold">MYCA®</span>
            <span className="mt-1 text-[8px] font-semibold tracking-[0.3em] text-white/70 uppercase">L’élégance sportive</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
            className="inline-flex size-11 items-center justify-center rounded-md hover:bg-white/10"
          >
            <Icon name="x" size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <nav aria-label="Catégories">
            <ul className="divide-y divide-line">
              <li>
                <Link href="/" className="flex min-h-13 items-center px-4 text-base font-semibold">
                  Accueil
                </Link>
              </li>
              {items.map((item) => {
                const children = (item.children ?? []).filter((c) => c.include_in_menu);
                const isOpen = expanded === item.uid;
                if (!children.length) {
                  return (
                    <li key={item.uid}>
                      <Link href={href(item.url_path)} className="flex min-h-13 items-center px-4 text-base font-semibold">
                        {item.name}
                      </Link>
                    </li>
                  );
                }
                return (
                  <li key={item.uid}>
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : item.uid)}
                      aria-expanded={isOpen}
                      className="flex min-h-13 w-full items-center justify-between px-4 text-start text-base font-semibold"
                    >
                      {item.name}
                      <Icon name="chevron-down" size={18} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <ul className="bg-surface-subtle pb-2">
                        <li>
                          <Link href={href(item.url_path)} className="flex min-h-11 items-center px-4 ps-7 text-[15px] font-medium underline">
                            Tout voir : {item.name}
                          </Link>
                        </li>
                        {children.map((c) => (
                          <li key={c.uid}>
                            <Link href={href(c.url_path)} className="flex min-h-11 items-center gap-3 px-4 ps-7 text-[15px]">
                              {c.image && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={c.image} alt="" width={36} height={36} className="size-9 rounded-md object-cover" loading="lazy" />
                              )}
                              {c.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t-8 border-surface-page px-4 py-4">
            <p className="mb-2 text-xs font-semibold tracking-wider text-fg-muted uppercase">Mon espace</p>
            <ul className="grid grid-cols-1 gap-1">
              {SHORTCUTS.map(([icon, label, path]) => (
                <li key={path}>
                  <Link href={path} className="flex min-h-11 items-center gap-3 rounded-md px-2 text-[15px] hover:bg-surface-subtle">
                    <Icon name={icon} size={20} className="text-fg-secondary" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="border-t border-line bg-surface-subtle px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-xs text-fg-secondary">
          Point relais offert dès 100 € TTC d’achats éligibles
        </p>
      </dialog>
    </>
  );
}
