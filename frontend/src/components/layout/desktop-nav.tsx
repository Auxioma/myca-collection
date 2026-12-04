"use client";

import Link from "@/components/i18n/link";
import { useEffect, useRef, useState } from "react";
import type { CategoryNode } from "@/lib/catalog";
import { Icon } from "@/components/icon";
import { useUi } from "./ui-store";
import { useDict } from "@/lib/i18n/client";

const href = (urlPath: string) => `/${urlPath}`;

/**
 * Rangée de menu desktop (≥ 1024 px), entrées en capitales espacées soulignées en rouge au survol.
 * « Collections » ouvre un méga-menu pleine largeur (types de produits + visuels des collections, images
 * Magento) ; les autres entrées avec enfants, une liste déroulante. L'accueil est servi par le logo.
 * Ouverture au survol avec un court délai de fermeture, et au clic sur le chevron (clavier).
 */
export function DesktopNav({ items, productTypes }: { items: CategoryNode[]; productTypes: CategoryNode[] }) {
  const { pathname } = useUi();
  const d = useDict();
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
    <nav aria-label={d.header.mainMenu} className="hidden h-full lg:block">
      <ul className="flex h-full items-stretch gap-x-8 xl:gap-x-11">
        {items.map((item) => {
          const children = (item.children ?? []).filter((c) => c.include_in_menu);
          const isMega = item.url_path === "collections" && children.length > 0;
          const expanded = open === item.uid;
          const current = isActive(item.url_path);
          return (
            <li
              key={item.uid}
              className={`${isMega ? "static" : "relative"} flex items-center`}
              onMouseEnter={() => children.length && enter(item.uid)}
              onMouseLeave={leave}
            >
              <span
                className={`relative flex h-full items-center gap-1 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-brand-red after:transition-transform after:duration-300 after:ease-premium ${
                  current || expanded ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
                }`}
              >
                <Link
                  href={href(item.url_path)}
                  aria-current={pathname === href(item.url_path) ? "page" : undefined}
                  className="type-nav flex h-full items-center whitespace-nowrap text-fg"
                >
                  {item.name}
                </Link>
                {children.length > 0 && (
                  <button
                    type="button"
                    className="-ms-1 -me-4 flex h-full w-11 items-center justify-center text-fg-secondary hover:text-fg"
                    aria-expanded={expanded}
                    aria-controls={`menu-${item.uid}`}
                    onClick={() => setOpen(expanded ? null : item.uid)}
                  >
                    <Icon name="chevron-down" size={14} className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
                    <span className="sr-only">{d.header.subMenu.replace("{name}", item.name)}</span>
                  </button>
                )}
              </span>

              {expanded && isMega && (
                <div
                  id={`menu-${item.uid}`}
                  className="myca-panel-in absolute inset-x-0 top-full z-20 border-b border-line bg-surface text-fg shadow-[0_32px_48px_-32px_rgb(15_27_53/0.4)]"
                >
                  <div className="mx-auto grid max-w-[1600px] grid-cols-[230px_minmax(0,1fr)] gap-10 px-10 pt-9 pb-11 xl:grid-cols-[270px_minmax(0,1fr)] xl:gap-16">
                    <div className="flex flex-col">
                      <p className="type-overline mb-4 text-fg-muted">{d.header.byProduct}</p>
                      <ul className="flex flex-col">
                        {productTypes.map((type) => (
                          <li key={type.uid}>
                            <Link href={href(type.url_path)} className="group flex items-center gap-4 py-1.5">
                              <span className="media-frame flex size-12 shrink-0 items-center justify-center">
                                {type.image && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={type.image} alt="" width={48} height={48} loading="lazy" className="size-full object-contain mix-blend-multiply" />
                                )}
                              </span>
                              <span className="type-nav text-fg group-hover:text-navy-700">{type.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link href={href(item.url_path)} className="btn-link mt-auto pt-6 text-fg">
                        <span className="whitespace-nowrap">{d.header.allCollections}</span>
                        <Icon name="arrow-right" size={16} />
                      </Link>
                    </div>
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <p className="type-overline text-fg-muted">{d.header.ourCollections}</p>
                        <button
                          type="button"
                          onClick={() => setOpen(null)}
                          className="type-nav -me-2 inline-flex h-11 items-center gap-2 px-2 text-fg-secondary hover:text-fg"
                        >
                          {d.common.close} <Icon name="x" size={16} />
                        </button>
                      </div>
                      <ul
                        className="grid gap-5 xl:gap-6"
                        style={{ gridTemplateColumns: `repeat(${Math.min(children.length, 5)}, minmax(0, 1fr))` }}
                      >
                        {children.map((c) => (
                          <li key={c.uid}>
                            <Link href={href(c.url_path)} className="group flex flex-col gap-3">
                              <span className="media-frame block aspect-portrait">
                                {c.image && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={c.image} alt="" width={240} height={300} loading="lazy" className="media-cover media-zoom" />
                                )}
                              </span>
                              <span className="flex flex-col gap-1">
                                <span className="font-display text-lg leading-6 font-medium group-hover:text-navy-700">{c.name}</span>
                                {c.myca_tagline && (
                                  <span className="type-small line-clamp-2 text-fg-muted">{c.myca_tagline}</span>
                                )}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {expanded && !isMega && (
                <ul
                  id={`menu-${item.uid}`}
                  className="myca-panel-in absolute top-full left-1/2 z-20 min-w-56 -translate-x-1/2 border border-line bg-surface py-3 text-fg shadow-[0_24px_40px_-24px_rgb(15_27_53/0.4)]"
                >
                  {children.map((c) => (
                    <li key={c.uid}>
                      <Link href={href(c.url_path)} className="type-nav flex min-h-11 items-center px-5 text-fg-secondary hover:bg-surface-subtle hover:text-fg">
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
