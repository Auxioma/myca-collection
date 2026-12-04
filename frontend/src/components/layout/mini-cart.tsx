"use client";

import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { createPortal } from "react-dom";
import { getMiniCart, removeCartItem, updateCartItem, type MiniCart } from "@/app/actions/cart";
import { Icon } from "@/components/icon";
import { Rich } from "@/components/i18n/rich";
import { useI18n } from "@/lib/i18n/client";
import { useUi } from "./ui-store";

const OPEN_DELAY = 120;
const CLOSE_DELAY = 280;
const noopSubscribe = () => () => {};

/**
 * Icône panier de l'en-tête. Avec une souris, passer sur l'icône ouvre le panier dans un panneau à droite et le
 * clic mène à la page panier. Sur écran tactile (pas de survol), toucher l'icône ouvre le panneau, en plein écran
 * sur mobile. Sur la page panier elle-même, l'icône reste un simple lien.
 */
export function CartLink({ className, badge }: { className: string; badge?: React.ReactNode }) {
  // Chemin courant fourni par PathnameSync (usePathname hors Suspense bloquerait le prérendu de l’en-tête).
  const { pathname } = useUi();
  const router = useRouter();
  const { d, price } = useI18n();
  const [open, setOpen] = useState(false);
  const [cart, setCart] = useState<MiniCart | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, startLoading] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  // Vrai seulement côté navigateur (le panneau est rendu dans un portail sur document.body).
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const [touchOpened, setTouchOpened] = useState(false);

  // Fermeture quand on change de page.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const load = useCallback(() => {
    startLoading(async () => {
      try {
        setCart(await getMiniCart());
      } catch {
        setError(d.miniCart.loadError);
      }
    });
  }, [d]);

  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Écran tactile : le toucher de l'icône ouvre le panneau au lieu de changer de page.
  const onClick = (e: React.MouseEvent) => {
    if (canHover() || pathname === "/checkout/cart") return;
    e.preventDefault();
    clear();
    setError(null);
    setTouchOpened(true);
    setOpen(true);
    load();
  };

  const show = () => {
    // Pas de panneau sur la page panier elle-même, ni sans survol (tactile).
    if (!canHover() || pathname === "/checkout/cart") return;
    clear();
    timer.current = setTimeout(() => {
      setError(null);
      setOpen(true);
      load();
    }, OPEN_DELAY);
  };

  const hide = () => {
    clear();
    timer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  const close = useCallback(() => {
    clear();
    setOpen(false);
  }, [clear]);

  // Ouverture au toucher : focus dans le panneau, page figée ; à la fermeture, focus rendu à l'icône.
  useEffect(() => {
    if (!open || !touchOpened) return;
    closeBtn.current?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const btn = trigger.current;
    return () => {
      document.documentElement.style.overflow = prev;
      setTouchOpened(false);
      btn?.focus();
    };
  }, [open, touchOpened]);

  useEffect(() => clear, [clear]);

  // Fermeture à la touche Échap.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const mutate = async (uid: string, quantity: number) => {
    setBusy(uid);
    setError(null);
    const r = quantity > 0 ? await updateCartItem(uid, quantity) : await removeCartItem(uid);
    if (!r.ok) setError(r.error ?? d.miniCart.updateError);
    setCart(await getMiniCart().catch(() => cart));
    setBusy(null);
    router.refresh(); // badge de l'en-tête
  };

  return (
    <>
      <Link
        href="/checkout/cart"
        ref={trigger}
        aria-label={d.header.cart}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={className}
        onClick={onClick}
        onMouseEnter={show}
        onMouseLeave={hide}
      >
        <Icon name="cart" />
        {badge}
      </Link>

      {mounted &&
        createPortal(
          <div className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
            <div
              className={`absolute inset-0 bg-navy-950/40 transition-opacity duration-260 ease-premium ${open ? "opacity-100" : "opacity-0"}`}
              onClick={close}
              onMouseEnter={hide}
            />
            <aside
              role="dialog"
              aria-label={d.miniCart.title}
              aria-modal={touchOpened || undefined}
              inert={!open}
              onMouseEnter={clear}
              onMouseLeave={hide}
              className={`absolute inset-y-0 right-0 flex w-full flex-col sm:max-w-[420px] pb-[env(safe-area-inset-bottom)] bg-surface shadow-2xl transition-transform duration-260 ease-premium motion-reduce:transition-none ${open ? "translate-x-0" : "translate-x-full"}`}
            >
              <header className="flex items-center justify-between border-b border-line px-6 py-4">
                <p className="type-nav text-fg">
                  {d.miniCart.title}{cart && cart.quantity > 0 ? ` (${cart.quantity})` : ""}
                </p>
                <button
                  ref={closeBtn}
                  type="button"
                  onClick={close}
                  aria-label={d.miniCart.close}
                  className="-me-3 inline-flex size-11 items-center justify-center text-fg hover:text-navy-700"
                >
                  <Icon name="x" />
                </button>
              </header>

              {error && (
                <p role="alert" className="mx-6 mt-4 bg-red-50 px-3 py-2 text-[13px] text-red-800">
                  {error}
                </p>
              )}

              {!cart ? (
                <div className="flex-1 space-y-5 px-6 py-6" aria-busy="true">
                  {[0, 1].map((i) => (
                    <div key={i} className="flex gap-4">
                      <div className="h-24 w-20 shrink-0 animate-pulse bg-gray-100" />
                      <div className="flex-1 space-y-2 pt-1">
                        <div className="h-3 w-3/4 animate-pulse bg-gray-100" />
                        <div className="h-3 w-1/3 animate-pulse bg-gray-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : cart.lines.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                  <Icon name="cart" size={32} className="text-fg-muted" />
                  <p className="font-display text-2xl text-fg">{d.miniCart.empty}</p>
                  <Link href="/collections" onClick={close} className="btn btn-primary">
                    {d.miniCart.discover}
                  </Link>
                </div>
              ) : (
                <>
                  {cart.freeRelay && (
                    <div className="border-b border-line px-6 py-4">
                      <p className="text-[13px] text-fg">
                        <Rich
                          text={
                            cart.freeRelay.reached
                              ? d.miniCart.relayReached
                              : d.miniCart.relayRemaining.replace("{amount}", price({ value: cart.freeRelay.remaining, currency: "EUR" }))
                          }
                        />
                      </p>
                      <div className="mt-2 h-1 bg-gray-100" aria-hidden="true">
                        <div className="h-full bg-accent transition-[width] duration-600" style={{ width: `${Math.min(100, cart.freeRelay.percent)}%` }} />
                      </div>
                    </div>
                  )}

                  <ul className={`flex-1 divide-y divide-line overflow-y-auto px-6 ${loading ? "opacity-70" : ""}`}>
                    {cart.lines.map((l) => (
                      <li key={l.uid} className={`flex gap-4 py-5 ${busy === l.uid ? "opacity-50" : ""}`}>
                        <div className="h-24 w-20 shrink-0 bg-gray-100">
                          {l.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={l.image} alt="" className="size-full object-contain mix-blend-multiply" loading="lazy" />
                          )}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            {l.href ? (
                              <Link href={l.href} onClick={close} className="text-[14px] font-medium text-fg hover:underline">
                                {l.name}
                              </Link>
                            ) : (
                              <span className="text-[14px] font-medium text-fg">{l.name}</span>
                            )}
                            <span className="shrink-0 text-[14px] font-medium text-fg">{price(l.rowTotal)}</span>
                          </div>
                          {l.options && <p className="mt-1 text-[12px] text-fg-muted">{l.options}</p>}
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center border border-line">
                              <button
                                type="button"
                                disabled={busy !== null}
                                onClick={() => mutate(l.uid, l.quantity - 1)}
                                aria-label={d.miniCart.decrease.replace("{name}", l.name)}
                                className="inline-flex size-9 items-center justify-center text-fg hover:bg-gray-50 disabled:opacity-40"
                              >
                                −
                              </button>
                              <span className="w-8 text-center text-[13px]" aria-live="polite">
                                {l.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={busy !== null}
                                onClick={() => mutate(l.uid, l.quantity + 1)}
                                aria-label={d.miniCart.increase.replace("{name}", l.name)}
                                className="inline-flex size-9 items-center justify-center text-fg hover:bg-gray-50 disabled:opacity-40"
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              disabled={busy !== null}
                              onClick={() => mutate(l.uid, 0)}
                              className="link-underline text-[12px] text-fg-muted hover:text-fg disabled:opacity-40"
                            >
                              {d.miniCart.remove}
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <footer className="border-t border-line px-6 py-5">
                    {cart.subtotal && (
                      <p className="flex items-baseline justify-between">
                        <span className="type-nav text-fg">{d.miniCart.subtotal}</span>
                        <span className="text-lg font-semibold text-fg">{price(cart.subtotal)}</span>
                      </p>
                    )}
                    <p className="mt-1 text-[12px] text-fg-muted">{d.miniCart.shippingNote}</p>
                    <div className="mt-4 grid gap-2">
                      <Link href="/checkout" onClick={close} className="btn btn-accent w-full">
                        {d.miniCart.checkout}
                      </Link>
                      <Link href="/checkout/cart" onClick={close} className="btn btn-outline w-full">
                        {d.miniCart.viewCart}
                      </Link>
                    </div>
                  </footer>
                </>
              )}
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
