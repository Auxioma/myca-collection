"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Icon, type IconName } from "@/components/icon";
import {
  setBillingAddress,
  setCheckoutEmail,
  setShippingAddress,
  setShippingMethod,
  completeOrder,
  type CheckoutResult,
} from "@/app/actions/checkout";
import { restoreCart } from "@/app/actions/cart";
import type { Address, Country } from "@/lib/account";
import { formatPrice } from "./format";
import type { Cart, CartAddress, SavedCard } from "@/lib/checkout";
import { itemImage, itemOptions } from "@/components/cart/cart-items";
import { AddressFields, AddressText, readAddress } from "./address-form";
import { StripePayment, type PaymentOutcome } from "./payment";
import { Alert, btnPrimary, btnSecondary, card, cardTitle, CheckoutSteps, field, label, RelayProgress, Reassurance, Totals } from "./ui";

type Customer = { firstname: string; lastname: string; email: string; addresses: Address[] };
type Step = "identification" | "shipping" | "payment";

type Props = {
  initialCart: Cart;
  /** Message affiché à l'arrivée (paiement précédent non abouti). */
  initialNotice?: string | null;
  countries: Country[];
  stripe: { apiKey: string; locale: string } | null;
  customer: Customer | null;
  savedCards: SavedCard[];
};

const methodKey = (m: { carrier_code: string; method_code: string }) => `${m.carrier_code}__${m.method_code}`;

function initialStep(cart: Cart, customer: Customer | null): Step {
  if (!customer && !cart.email) return "identification";
  const ship = cart.shipping_addresses[0];
  if (cart.is_virtual || (ship && ship.selected_shipping_method)) return "payment";
  return "shipping";
}

/** Carte d'étape : titre numéroté, contenu actif ou résumé avec « Modifier ». */
function StepCard({
  index,
  icon,
  title,
  active,
  done,
  onEdit,
  summary,
  children,
}: {
  index: number;
  icon: IconName;
  title: string;
  active: boolean;
  done: boolean;
  onEdit?: () => void;
  summary?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasActive = useRef(active);
  useEffect(() => {
    // L'étape qui s'ouvre reçoit le focus (annoncée aux lecteurs d'écran).
    if (active && !wasActive.current) headingRef.current?.focus();
    wasActive.current = active;
  }, [active]);
  return (
    <section className={`${card} p-4 md:p-5 ${active ? "" : "bg-surface"}`} aria-labelledby={`step-${index}`}>
      <div className="flex items-center gap-3">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-pill ${
            done || active ? "bg-accent text-on-accent" : "border border-line-strong bg-surface-subtle text-fg"
          }`}
          aria-hidden="true"
        >
          {done && !active ? <Icon name="check" size={16} /> : <Icon name={icon} size={16} />}
        </span>
        <h2 id={`step-${index}`} ref={headingRef} tabIndex={-1} className={`${cardTitle} flex-1 outline-none`}>
          <span className="sr-only">Étape {index} : </span>
          {title}
        </h2>
        {done && !active && onEdit && (
          <button type="button" onClick={onEdit} className="inline-flex min-h-11 items-center gap-1 px-2 text-xs leading-4 font-semibold text-accent-text hover:underline">
            <Icon name="edit" size={14} />
            Modifier<span className="sr-only"> : {title}</span>
          </button>
        )}
      </div>
      {active ? <div className="mt-4">{children}</div> : done && summary ? <div className="mt-3 ps-11">{summary}</div> : null}
    </section>
  );
}

export function CheckoutApp({ initialCart, initialNotice = null, countries, stripe, customer, savedCards }: Props) {
  const router = useRouter();
  const [cart, setCart] = useState(initialCart);
  const [step, setStep] = useState<Step>(() => initialStep(initialCart, customer));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(initialNotice);
  const [pending, start] = useTransition();
  const countryName = (code: string) => countries.find((c) => c.id === code)?.name ?? code;

  const ship = cart.shipping_addresses[0];
  const methods = ship?.available_shipping_methods ?? [];
  const selectedMethod = ship?.selected_shipping_method ?? null;
  const [editingAddress, setEditingAddress] = useState(!ship);

  const apply = (r: CheckoutResult, next?: () => void) => {
    if (r.ok) {
      setCart(r.cart);
      setError(null);
      next?.();
    } else {
      setError(r.error);
    }
  };

  /* ---------------------------------------------------------------- Identification */
  const emailId = useId();
  const emailErrorId = useId();
  const submitEmail = (formData: FormData) =>
    start(async () => {
      const r = await setCheckoutEmail(String(formData.get("email") ?? ""));
      apply(r, () => setStep(cart.is_virtual ? "payment" : "shipping"));
    });

  /* ---------------------------------------------------------------- Livraison */
  const defaultAddress = customer?.addresses.find((a) => a.default_shipping) ?? customer?.addresses[0];
  const [addressChoice, setAddressChoice] = useState<string>(defaultAddress ? String(defaultAddress.id) : "new");

  const submitAddress = (formData: FormData) =>
    start(async () => {
      const r =
        addressChoice !== "new"
          ? await setShippingAddress({ customerAddressId: Number(addressChoice) })
          : await setShippingAddress({ address: readAddress(formData) });
      apply(r, () => {
        setEditingAddress(false);
        // Un seul mode disponible et aucun choisi : il est retenu d'office.
        const address = r.ok ? r.cart.shipping_addresses[0] : undefined;
        const available = address?.available_shipping_methods.filter((m) => m.available) ?? [];
        if (available.length === 1 && !address?.selected_shipping_method) chooseMethod(methodKey(available[0]));
      });
    });

  const chooseMethod = (key: string) => {
    const [carrier, method] = key.split("__");
    start(async () => apply(await setShippingMethod(carrier, method)));
  };

  /* ---------------------------------------------------------------- Paiement */
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const billingFormRef = useRef<HTMLDivElement>(null);

  /** Adresse de facturation posée sur le panier juste avant le paiement. */
  async function prepareBilling(): Promise<CartAddress | null> {
    let r: CheckoutResult;
    if (cart.is_virtual || !sameAsShipping) {
      const fd = new FormData();
      billingFormRef.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select").forEach((el) => {
        if (el.name) fd.set(el.name, el.type === "checkbox" ? ((el as HTMLInputElement).checked ? "on" : "") : el.value);
      });
      r = await setBillingAddress({ address: readAddress(fd, "billing_") });
    } else {
      r = await setBillingAddress({ sameAsShipping: true });
    }
    if (!r.ok) {
      setError(r.error);
      return null;
    }
    setCart(r.cart);
    setError(null);
    return r.cart.billing_address;
  }

  async function onOutcome(outcome: PaymentOutcome) {
    if (outcome.status === "success") {
      // Pose le cookie de confirmation, oublie le panier et redirige vers la page de confirmation.
      await completeOrder(outcome.orderNumber, outcome.email);
      return;
    }
    if (outcome.status === "expired") {
      setError(outcome.message);
      return;
    }
    // Paiement non abouti après la création de la commande (3-D Secure refusé ou abandonné) : la commande reste
    // en attente de paiement ; on recrée un panier identique pour permettre un nouvel essai.
    setNotice(null);
    const restored = await restoreCart(
      cart.items.map((i) => ({
        sku: i.product.sku,
        quantity: i.quantity,
        selected_options: (i.configurable_options ?? []).map((o) => o.configurable_product_option_value_uid),
      })),
      customer ? null : cart.email,
    );
    // Nouveau panier : la page est rechargée (nouvelle clé), le message passe par l'URL.
    router.replace(restored.ok ? `/checkout?paiement=echec&commande=${outcome.orderNumber}` : "/checkout/cart");
  }

  const stepIndicator = step === "identification" ? "identification" : step === "shipping" ? "shipping" : "payment";
  const emailDone = Boolean(customer || cart.email);
  const shippingDone = cart.is_virtual || Boolean(selectedMethod);
  const addressDefaults = ship
    ? { ...ship, country_code: ship.country.code }
    : { firstname: customer?.firstname, lastname: customer?.lastname };

  return (
    <>
      <CheckoutSteps current={stepIndicator} />
      <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-4 py-4 md:py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="flex flex-col gap-3">
          <h1 className="sr-only">Commande</h1>
          {notice && <Alert tone="warning">{notice}</Alert>}
          {error && step !== "payment" && <Alert>{error}</Alert>}

          {/* 1. Identification */}
          <StepCard
            index={1}
            icon="user"
            title="Identification"
            active={step === "identification"}
            done={emailDone}
            onEdit={customer ? undefined : () => setStep("identification")}
            summary={
              <p className="text-[13px] leading-5 text-fg">
                {customer ? (
                  <>Connecté en tant que <strong className="font-semibold">{customer.firstname} {customer.lastname}</strong> ({customer.email})</>
                ) : (
                  cart.email
                )}
              </p>
            }
          >
            <form action={submitEmail} className="flex flex-col gap-3">
              <div>
                <label htmlFor={emailId} className={label}>
                  Adresse e-mail<span className="text-danger"> *</span>
                </label>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  defaultValue={cart.email ?? ""}
                  className={field}
                  aria-describedby={emailErrorId}
                />
                <p id={emailErrorId} className="mt-1 text-xs leading-4 text-fg-secondary">
                  Vous recevrez la confirmation de commande à cette adresse. Vous pourrez créer un compte après la commande.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" disabled={pending} className={btnPrimary}>
                  {pending ? "Enregistrement…" : "Continuer"}
                </button>
                <Link href="/customer/account/login?next=/checkout" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text hover:underline">
                  Déjà client ? Se connecter
                </Link>
              </div>
            </form>
          </StepCard>

          {/* 2. Livraison */}
          {!cart.is_virtual && (
            <StepCard
              index={2}
              icon="truck"
              title="Livraison"
              active={step === "shipping"}
              done={shippingDone && step !== "shipping"}
              onEdit={() => setStep("shipping")}
              summary={
                ship && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 text-xs leading-4 font-semibold text-fg-secondary">Livraison à :</p>
                      <AddressText a={ship} countryName={countryName(ship.country.code)} />
                    </div>
                    {selectedMethod && (
                      <div>
                        <p className="mb-1 text-xs leading-4 font-semibold text-fg-secondary">Mode de livraison :</p>
                        <p className="text-[13px] leading-5">
                          {selectedMethod.carrier_title} – {selectedMethod.method_title} ·{" "}
                          {selectedMethod.amount.value === 0 ? "Offerte" : formatPrice(selectedMethod.amount)}
                        </p>
                      </div>
                    )}
                  </div>
                )
              }
            >
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="mb-3 font-sans text-sm leading-5 font-semibold">Adresse de livraison</h3>
                  {ship && !editingAddress ? (
                    <div className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-line p-3">
                      <AddressText a={ship} countryName={countryName(ship.country.code)} />
                      <button type="button" onClick={() => setEditingAddress(true)} className={btnSecondary}>
                        <Icon name="edit" size={16} />
                        Modifier l’adresse
                      </button>
                    </div>
                  ) : (
                    <form action={submitAddress} className="flex flex-col gap-4">
                      {customer && customer.addresses.length > 0 && (
                        <fieldset>
                          <legend className="sr-only">Choisir une adresse</legend>
                          <div className="grid gap-2 md:grid-cols-2">
                            {customer.addresses.map((a) => (
                              <label key={a.id} className="flex cursor-pointer items-start gap-3 rounded-md border border-line-strong p-3 has-[:checked]:border-accent has-[:checked]:bg-red-50">
                                <input
                                  type="radio"
                                  name="address_choice"
                                  value={a.id}
                                  checked={addressChoice === String(a.id)}
                                  onChange={() => setAddressChoice(String(a.id))}
                                  className="mt-0.5 size-5 shrink-0 accent-accent"
                                />
                                <AddressText a={a} countryName={countryName(a.country_code)} />
                              </label>
                            ))}
                            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line-strong p-3 has-[:checked]:border-accent has-[:checked]:bg-red-50">
                              <input
                                type="radio"
                                name="address_choice"
                                value="new"
                                checked={addressChoice === "new"}
                                onChange={() => setAddressChoice("new")}
                                className="size-5 shrink-0 accent-accent"
                              />
                              <span className="text-sm font-semibold">Nouvelle adresse</span>
                            </label>
                          </div>
                        </fieldset>
                      )}
                      {addressChoice === "new" && (
                        <AddressFields countries={countries} defaults={addressDefaults} section="shipping" saveOption={Boolean(customer)} />
                      )}
                      <div className="flex flex-wrap gap-3">
                        <button type="submit" disabled={pending} className={btnPrimary}>
                          {pending ? "Enregistrement…" : "Livrer à cette adresse"}
                        </button>
                        {ship && (
                          <button type="button" onClick={() => setEditingAddress(false)} className={btnSecondary}>
                            Annuler
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>

                {ship && !editingAddress && (
                  <fieldset aria-busy={pending}>
                    <legend className="mb-3 font-sans text-sm leading-5 font-semibold">Mode de livraison</legend>
                    {methods.length === 0 ? (
                      <Alert tone="warning">Aucun mode de livraison n’est disponible pour cette adresse.</Alert>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {methods.map((m) => (
                          <label
                            key={methodKey(m)}
                            className={`flex min-h-11 items-center gap-3 rounded-md border border-line-strong px-3 py-2.5 has-[:checked]:border-accent has-[:checked]:bg-red-50 ${
                              m.available ? "cursor-pointer" : "opacity-60"
                            }`}
                          >
                            <input
                              type="radio"
                              name="shipping_method"
                              value={methodKey(m)}
                              checked={selectedMethod ? methodKey(selectedMethod) === methodKey(m) : false}
                              disabled={!m.available || pending}
                              onChange={() => chooseMethod(methodKey(m))}
                              className="size-5 shrink-0 accent-accent"
                            />
                            <span className="flex-1 text-sm">
                              <span className="block font-semibold">{m.carrier_title}</span>
                              <span className="block text-xs leading-4 text-fg-secondary">{m.method_title}</span>
                              {m.error_message && <span className="block text-xs text-danger">{m.error_message}</span>}
                            </span>
                            <span className="text-sm font-semibold whitespace-nowrap">
                              {m.price_incl_tax.value === 0 ? "Offerte" : formatPrice(m.price_incl_tax)}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-xs leading-4 text-fg-secondary">
                      Point relais offert dès 100 € TTC après remise, vers les destinations desservies.
                    </p>
                    <button
                      type="button"
                      disabled={!selectedMethod || pending}
                      onClick={() => {
                        setError(null);
                        setStep("payment");
                      }}
                      className={`${btnPrimary} mt-4`}
                    >
                      Continuer vers le paiement
                      <Icon name="arrow-right" size={16} />
                    </button>
                  </fieldset>
                )}
              </div>
            </StepCard>
          )}

          {/* 3. Paiement */}
          <StepCard index={cart.is_virtual ? 2 : 3} icon="card" title="Paiement" active={step === "payment"} done={false}>
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="mb-3 font-sans text-sm leading-5 font-semibold">Adresse de facturation</h3>
                {!cart.is_virtual && (
                  <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
                    <input type="checkbox" checked={sameAsShipping} onChange={(e) => setSameAsShipping(e.target.checked)} className="size-5 shrink-0 accent-accent" />
                    Mon adresse de facturation est identique à mon adresse de livraison
                  </label>
                )}
                {(cart.is_virtual || !sameAsShipping) && (
                  <div ref={billingFormRef} className="mt-3">
                    <AddressFields
                      countries={countries}
                      prefix="billing_"
                      section="billing"
                      defaults={
                        cart.billing_address
                          ? { ...cart.billing_address, country_code: cart.billing_address.country.code }
                          : { firstname: customer?.firstname ?? ship?.firstname, lastname: customer?.lastname ?? ship?.lastname }
                      }
                    />
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-sans text-sm leading-5 font-semibold">Carte bancaire</h3>
                {error && step === "payment" && <div className="mb-3"><Alert>{error}</Alert></div>}
                {stripe ? (
                  <StripePayment
                    stripeKey={stripe.apiKey}
                    cart={cart}
                    savedCards={savedCards}
                    canSave={Boolean(customer)}
                    prepare={prepareBilling}
                    onOutcome={onOutcome}
                  />
                ) : (
                  <Alert>Le paiement par carte est momentanément indisponible. Réessayez plus tard ou contactez le service client.</Alert>
                )}
              </div>
            </div>
          </StepCard>
        </div>

        <OrderSummary cart={cart} />
      </div>
    </>
  );
}

/** Récapitulatif de commande (colonne de droite ; sous les étapes en mobile). */
function OrderSummary({ cart }: { cart: Cart }) {
  const n = cart.total_quantity;
  return (
    <aside className="flex flex-col gap-3 lg:sticky lg:top-4" aria-label="Récapitulatif de la commande">
      <section className={`${card} p-4`}>
        <div className="mb-2 flex items-center gap-2">
          <h2 className={`${cardTitle} flex-1`}>
            <Icon name="file" size={18} className="text-gold-700" />
            Récapitulatif
          </h2>
          <Link href="/checkout/cart" className="inline-flex min-h-11 items-center text-xs leading-4 font-semibold text-accent-text hover:underline">
            Modifier le panier
          </Link>
        </div>
        <details className="group mb-2 border-b border-line pb-2" open>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[13px] font-semibold [&::-webkit-details-marker]:hidden">
            <span className="flex-1">{n} article{n > 1 ? "s" : ""} dans le panier</span>
            <Icon name="chevron-down" size={16} className="transition-transform group-open:rotate-180" />
          </summary>
          <ul className="flex flex-col gap-3 py-2">
            {cart.items.map((item) => {
              const img = itemImage(item);
              const opts = itemOptions(item);
              return (
                <li key={item.uid} className="flex gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-subtle">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img && <img src={img} alt="" width={48} height={48} className="max-h-full max-w-full object-contain" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-[18px] font-semibold">{item.product.name}</p>
                    {opts && <p className="text-xs leading-4 text-fg-secondary">{opts}</p>}
                    <p className="text-xs leading-4 text-fg-secondary">Qté {item.quantity}</p>
                  </div>
                  <p className="text-[13px] font-semibold whitespace-nowrap">{formatPrice(item.prices.row_total_including_tax)}</p>
                </li>
              );
            })}
          </ul>
        </details>
        <Totals cart={cart} />
        {cart.myca_free_relay && !cart.is_virtual && <RelayProgress relay={cart.myca_free_relay} />}
        {cart.applied_coupons?.[0] && (
          <p className="mt-3 inline-flex items-center gap-1 rounded-pill bg-success-bg px-2.5 py-[3px] text-xs leading-4 font-semibold text-success">
            <Icon name="tag" size={14} />
            Code appliqué : {cart.applied_coupons[0].code}
          </p>
        )}
      </section>
      <Reassurance />
    </aside>
  );
}
