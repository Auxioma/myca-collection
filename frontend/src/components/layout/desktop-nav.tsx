"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CategoryNode } from "@/lib/catalog";
import { Icon } from "@/components/icon";
import { useUi } from "./ui-store";

const href = (urlPath: string) => `/${urlPath}`;

/**
 * Menu principal desktop (≥ 1024 px). « Collections » ouvre un méga-menu pleine largeur
 * (types de produits + cartes de collections) ; les autres entrées avec enfants, une liste déroulante.
 * Ouverture au survol avec un court délai de fermeture, et au clic sur le chevron (clavier).
 */
export function DesktopNav({ items, productTypes }: { items: CategoryNode[]; productTypes: CategoryNode[] }) {
  const { pathname } = useUi();
  // Le sous-menu ouvert est lié à la page où il a été ouvert : il se ferme seul à la navigation.
  const [openState, setOpenState] = useState<{ uid: string; path: string } | null>(null);
  const open = openState?.path === pathname ? openState.uid : null;
  const setOpen = (uid: string | null) => setOpenState(uid ? { uid, path: pathname } : null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenState(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const enter = (uid: string) => {
    clearTimeout(closeTimer.current);
    if (window.matchMedia("(hover: hover)").matches) setOpen(uid);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpenState(null), 180);
  };

  const isActive = (urlPath: string) => pathname.startsWith(`/${urlPath}`);

  return (
    <nav aria-label="Menu principal" className="hidden lg:block">
      <ul className="flex flex-wrap items-center gap-x-7">
        <li>
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className="block border-b-2 border-transparent py-1 text-[13px] leading-[18px] font-semibold text-white hover:border-accent aria-[current=page]:border-accent"
          >
            Accueil
          </Link>
        </li>
        {items.map((item) => {
          const children = (item.children ?? []).filter((c) => c.include_in_menu);
          const isMega = item.url_path === "collections" && children.length > 0;
          const expanded = open === item.uid;
          return (
            <li
              key={item.uid}
              className={`${isMega ? "static" : "relative"} border-b-2 ${
                isActive(item.url_path) || expanded ? "border-accent" : "border-transparent"
              } hover:border-accent`}
              onMouseEnter={() => children.length && enter(item.uid)}
              onMouseLeave={leave}
            >
              <span className="flex items-center gap-1 text-[13px] leading-[18px] font-semibold text-white">
                <Link href={href(item.url_path)} className="block py-1">
                  {item.name}
                </Link>
                {children.length > 0 && (
                  <button
                    type="button"
                    className="rounded-sm focus-visible:outline-white"
                    aria-expanded={expanded}
                    aria-controls={`menu-${item.uid}`}
                    onClick={() => setOpen(expanded ? null : item.uid)}
                  >
                    <Icon name="chevron-down" size={14} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
                    <span className="sr-only">Afficher le sous-menu {item.name}</span>
                  </button>
                )}
              </span>

              {expanded && isMega && (
                <div
                  id={`menu-${item.uid}`}
                  className="absolute inset-x-0 top-full z-20 border-t border-line bg-surface text-fg shadow-[0_18px_40px_-12px_rgb(15_27_53/0.25)]"
                >
                  <div className="mx-auto max-w-[1320px] px-10 pt-6 pb-9">
                    <div className="mb-6 flex items-center justify-between">
                      <Link
                        href={href(item.url_path)}
                        className="text-[15px] leading-5 font-semibold underline decoration-1 underline-offset-4 hover:text-accent-text"
                      >
                        Voir toutes les collections
                      </Link>
                      <button
                        type="button"
                        onClick={() => setOpen(null)}
                        className="inline-flex items-center gap-2 rounded-md bg-surface-subtle px-3 py-2 text-sm font-semibold hover:bg-line"
                      >
                        Fermer <Icon name="x" size={18} />
                      </button>
                    </div>
                    <div className="grid grid-cols-[200px_1fr] gap-8 xl:grid-cols-[240px_1fr] xl:gap-12">
                      <div>
                        <p className="mb-3 text-[15px] leading-5 font-semibold">Par produit</p>
                        <ul className="flex flex-col gap-1">
                          {productTypes.map((type) => (
                            <li key={type.uid}>
                              <Link
                                href={href(type.url_path)}
                                className="group flex items-center gap-3 rounded-lg p-1.5 hover:bg-surface-subtle"
                              >
                                <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-subtle">
                                  {type.image && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={type.image} alt="" width={56} height={56} loading="lazy" className="size-full object-contain mix-blend-multiply" />
                                  )}
                                </span>
                                <span className="text-sm leading-5 font-medium group-hover:underline">{type.name}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="mb-3 text-[15px] leading-5 font-semibold">Nos collections</p>
                        <ul className="grid grid-cols-6 gap-3 xl:gap-4">
                          {children.map((c) => (
                            <li key={c.uid}>
                              <Link href={href(c.url_path)} className="group flex flex-col gap-2">
                                <span className="block aspect-[4/5] overflow-hidden rounded-lg bg-surface-subtle">
                                  {c.image && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={c.image} alt="" width={200} height={250} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
                                  )}
                                </span>
                                <span className="text-sm leading-5 font-semibold group-hover:underline">{c.name}</span>
                                {c.myca_tagline && (
                                  <span className="hidden text-xs leading-4 text-fg-muted xl:line-clamp-2">{c.myca_tagline}</span>
                                )}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {expanded && !isMega && (
                <ul
                  id={`menu-${item.uid}`}
                  className="absolute top-full left-1/2 z-20 mt-2 min-w-48 -translate-x-1/2 rounded-md border border-line bg-surface py-2 text-fg shadow-card"
                >
                  {children.map((c) => (
                    <li key={c.uid}>
                      <Link href={href(c.url_path)} className="block px-4 py-2 text-sm hover:bg-surface-subtle">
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
  );
}
