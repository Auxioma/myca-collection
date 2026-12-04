"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CategoryNode } from "@/lib/catalog";
import { Icon, type IconName } from "@/components/icon";
import { Logo } from "./logo";
import { useUi } from "./ui-store";

const href = (urlPath: string) => `/${urlPath}`;

const SHORTCUTS: [IconName, string, string][] = [
  ["user", "Mon compte", "/customer/account"],
  ["truck", "Suivi de commande", "/sales/guest/form"],
  ["rotate-ccw", "Retours & échanges", "/retours-echanges"],
  ["badge-check", "Aide & services", "/aide"],
  ["send", "Nous contacter", "/contact"],
];

const bigEntry =
  "flex min-h-15 w-full items-center justify-between gap-4 text-start font-display text-[26px] leading-8 font-medium text-fg";
const bigLink = `${bigEntry} border-b border-line`;

/**
 * Menu mobile et tablette (< 1024 px), plein écran : grandes entrées de catégories en accordéon (les collections
 * avec leurs visuels Magento, en bandeau défilant), raccourcis « Mon espace », mention livraison.
 * <dialog> modal natif : focus piégé, Échap ferme, le focus revient au bouton d'ouverture.
 */
export function MobileDrawer({ items }: { items: CategoryNode[] }) {
  const { menuOpen, setMenuOpen } = useUi();
  const dialog = useRef<HTMLDialogElement>(null);
  // Les collections sont dépliées d'emblée : leurs visuels donnent le ton dès l'ouverture.
  const [expanded, setExpanded] = useState<string | null>(() => items.find((i) => i.url_path === "collections")?.uid ?? null);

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
        className="inline-flex size-11 shrink-0 items-center justify-center text-fg focus-visible:outline-navy-900 lg:hidden"
      >
        <Icon name="menu" size={24} />
      </button>

      <dialog
        ref={dialog}
        onClose={() => setMenuOpen(false)}
        onClick={(e) => e.target === dialog.current && setMenuOpen(false)}
        aria-label="Menu principal"
        className="myca-drawer m-0 h-dvh max-h-dvh w-full max-w-none flex-col bg-surface p-0 text-fg backdrop:bg-navy-950/60 open:flex"
      >
        <div className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-line px-1 md:px-4">
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
            className="inline-flex size-11 items-center justify-center text-fg focus-visible:outline-navy-900"
          >
            <Icon name="x" size={24} />
          </button>
          <Logo tone="dark" className="origin-center scale-[0.82]" />
          <span aria-hidden="true" />
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <nav aria-label="Catégories" className="px-5 pt-2 pb-8 md:px-8">
            <ul>
              <li>
                <Link href="/" className={bigLink}>
                  Accueil
                </Link>
              </li>
              {items.map((item) => {
                const children = (item.children ?? []).filter((c) => c.include_in_menu);
                const isOpen = expanded === item.uid;
                if (!children.length) {
                  return (
                    <li key={item.uid}>
                      <Link href={href(item.url_path)} className={bigLink}>
                        {item.name}
                      </Link>
                    </li>
                  );
                }
                const illustrated = children.some((c) => c.image);
                return (
                  <li key={item.uid} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : item.uid)}
                      aria-expanded={isOpen}
                      className={bigEntry}
                    >
                      {item.name}
                      <Icon name="chevron-down" size={20} className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <div className="pb-5">
                        {illustrated ? (
                          <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:-mx-8 md:scroll-px-8 md:px-8">
                            {children.map((c) => (
                              <li key={c.uid} className="w-[40vw] max-w-52 shrink-0 snap-start">
                                <Link href={href(c.url_path)} className="flex flex-col gap-2">
                                  <span className="media-frame block aspect-portrait">
                                    {c.image && (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img src={c.image} alt="" width={208} height={260} className="media-cover" loading="lazy" />
                                    )}
                                  </span>
                                  <span className="text-[13px] leading-5 font-semibold">{c.name}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <ul>
                            {children.map((c) => (
                              <li key={c.uid}>
                                <Link href={href(c.url_path)} className="type-nav flex min-h-11 items-center text-fg-secondary">
                                  {c.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                        <Link href={href(item.url_path)} className="btn-link mt-2 text-fg">
                          <span>Tout voir : {item.name}</span>
                          <Icon name="arrow-right" size={16} />
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="bg-surface-subtle px-5 py-6 md:px-8">
            <p className="type-overline mb-2 text-fg-muted">Mon espace</p>
            <ul className="grid grid-cols-1">
              {SHORTCUTS.map(([icon, label, path]) => (
                <li key={path}>
                  <Link href={path} className="flex min-h-11 items-center gap-3 text-[15px] text-fg hover:text-navy-700">
                    <Icon name={icon} size={20} className="text-fg-secondary" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="flex shrink-0 items-center gap-2 bg-shell px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-[11px] leading-4 font-medium tracking-[0.12em] text-white uppercase md:px-8">
          <Icon name="truck" size={14} className="shrink-0 text-gold-400" />
          Point relais offert dès 100 € TTC d’achats éligibles
        </p>
      </dialog>
    </>
  );
}
