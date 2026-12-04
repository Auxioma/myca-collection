"use client";

import Link from "@/components/i18n/link";
import { useLang } from "@/lib/i18n/client";
import { localePath } from "@/lib/i18n/locales";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Icon, type IconName } from "@/components/icon";
import {
  badge, badgeTone, bodyS, bodySStrong, btnPrimary, btnSecondary, caption, card, cardTitle, field, fieldLabel,
} from "@/components/partner/sales/ui";
import { addOrderModel, placePartnerOrder, removeOrderModel, saveOrderDelivery, setOrderMode } from "@/app/actions/partner-dropship";
import type { OrderFormData, OrderLine, OrderModel, OrderResult, OrderState, Recipient } from "@/lib/partner-dropship";

/**
 * M17 — Passer une commande (order-form.phtml) : 1. sélection des produits, 2. quantités par taille, 3. livraison,
 * 4. validation et paiement. Récapitulatif recalculé par Magento à chaque action ; les prix des cartes sont
 * indicatifs, seuls ceux du récapitulatif font foi.
 */

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const money = (v: number | null | undefined) => euro.format(v || 0);

const STEPS: [number, IconName, string][] = [
  [1, "check-circle", "Sélection des produits"],
  [2, "layers", "Détails & quantités"],
  [3, "truck", "Livraison (destinataire final)"],
  [4, "card", "Validation & paiement"],
];

const RECIPIENT_FIELDS: [keyof Recipient, string, string, string][] = [
  ["firstname", "Prénom", "given-name", "text"],
  ["lastname", "Nom", "family-name", "text"],
  ["street", "Adresse", "street-address", "text"],
  ["postcode", "Code postal", "postal-code", "text"],
  ["city", "Ville", "address-level2", "text"],
  ["telephone", "Téléphone", "tel", "tel"],
];

const EMPTY_RECIPIENT: Recipient = { firstname: "", lastname: "", street: "", postcode: "", city: "", country_id: "FR", telephone: "" };

const sectionCls = `${card} p-4 shadow-card`;
const titleIcon = (name: IconName) => <Icon name={name} size={18} className="text-accent" />;
const titleExtra = (name: IconName) => <Icon name={name} size={18} className="text-accent" />;

type Message = { type: "success" | "error"; text: string } | null;

export function OrderForm({ data }: { data: OrderFormData }) {
  const lang = useLang();
  const { models, conditions, countries, boutique_address: boutiqueAddress } = data;
  const [state, setState] = useState<OrderState>(data.state);
  const [step, setStep] = useState(1);
  const [filters, setFilters] = useState({ collection: "", category: "", availability: "stock", q: "" });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [colorId, setColorId] = useState<number | null>(null);
  const [quantities, setQuantities] = useState<Record<number, string>>({});
  const [busy, startBusy] = useTransition();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [recipient, setRecipient] = useState<Recipient>({ ...EMPTY_RECIPIENT, ...(data.state.recipient ?? {}) });
  const [declared, setDeclared] = useState(data.state.declared_sale_amount != null ? String(data.state.declared_sale_amount).replace(".", ",") : "");
  const [payment, setPayment] = useState(data.state.payment_methods.length === 1 ? data.state.payment_methods[0].code : "");
  const [terms, setTerms] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);
  const quantitiesRef = useRef<HTMLElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lien direct vers la validation (#validation), comme la page Hyvä.
    if (window.location.hash === "#validation") queueMicrotask(() => setStep(4));
  }, []);

  // Moyen de paiement unique : présélectionné (y compris quand la liste arrive après le premier ajout).
  const methods = state.payment_methods;
  const effectivePayment = methods.some((m) => m.code === payment) ? payment : methods.length === 1 ? methods[0].code : "";

  const collections = useMemo(() => [...new Set(models.map((m) => m.collection).filter(Boolean))].sort(), [models]);
  const categories = useMemo(() => [...new Set(models.map((m) => m.category).filter(Boolean))].sort(), [models]);
  const visibleModels = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return models.filter(
      (m) =>
        (!filters.collection || m.collection === filters.collection) &&
        (!filters.category || m.category === filters.category) &&
        (filters.availability !== "stock" || m.available > 0) &&
        (!q || `${m.name} ${m.sku} ${m.collection}`.toLowerCase().includes(q)),
    );
  }, [models, filters]);
  const selected = models.find((m) => m.id === selectedId) ?? null;
  const selectedTotal = Object.values(quantities).reduce((sum, q) => sum + (parseInt(q, 10) || 0), 0);

  const discount = (() => {
    const contract = conditions.contract[state.mode as "dropship" | "stock"];
    if (contract !== null && contract !== undefined) return contract;
    if (state.mode === "dropship") return conditions.dropship;
    const tiers = [...conditions.stock_tiers].sort((a, b) => a.min_qty - b.min_qty);
    return tiers.length && tiers[0].min_qty <= 1 ? tiers[0].discount : 0;
  })();
  const partnerPrice = (m: OrderModel) => m.public_price_excl_tax * (1 - discount / 100);
  const stockOf = (m: OrderModel, color: number | null, size: number) => m.stock.find((s) => s.color_id === color && s.size_id === size)?.qty ?? 0;
  const stockFor = (size: number) => (selected ? stockOf(selected, colorId, size) : 0);
  const totalPieces = state.lines.reduce((n, l) => n + l.qty, 0);

  function apply(result: OrderResult) {
    if (result.state) setState(result.state);
    if (result.message) setMessage({ type: result.ok ? "success" : "error", text: result.message });
    if (!result.ok) messageRef.current?.focus();
    return result.ok;
  }

  function run(action: () => Promise<OrderResult>, after?: (ok: boolean) => void) {
    setMessage(null);
    startBusy(async () => {
      try {
        const ok = apply(await action());
        after?.(ok);
      } catch {
        setMessage({ type: "error", text: "Connexion interrompue : réessayez." });
      }
    });
  }

  function select(model: OrderModel) {
    setSelectedId(model.id);
    const firstAvailable = model.colors.find((c) => model.stock.some((s) => s.color_id === c.id && s.qty > 0));
    setColorId((firstAvailable ?? model.colors[0]).id);
    setQuantities({});
    setStep(2);
    requestAnimationFrame(() => quantitiesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function add() {
    if (!selected || colorId === null) return;
    const sizes: Record<string, number> = {};
    for (const [size, qty] of Object.entries(quantities)) sizes[size] = parseInt(qty, 10) || 0;
    run(() => addOrderModel(selected.id, colorId, sizes), (ok) => ok && setQuantities({}));
  }

  function saveDelivery(e: React.FormEvent) {
    e.preventDefault();
    run(() => saveOrderDelivery(recipient, declared), (ok) => ok && setStep(4));
  }

  function place(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setMessage(null);
    startBusy(async () => {
      try {
        const res = await placePartnerOrder(effectivePayment, terms);
        if (res.ok && res.order_number) {
          if (res.redirect_url) {
            window.location.assign(res.redirect_url);
            return;
          }
          setPlaced(res.message ?? `Commande n° ${res.order_number} enregistrée.`);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        if (res.state) setState(res.state);
        setMessage({ type: "error", text: res.message ?? "La commande n’a pas pu être créée. Réessayez ou contactez le Service Partenaire." });
        messageRef.current?.focus();
      } catch {
        setMessage({ type: "error", text: "Connexion interrompue : réessayez." });
      }
      setSubmitting(false);
    });
  }

  if (placed) {
    return (
      <section className={`${sectionCls} flex flex-col items-start gap-3`} aria-labelledby="myca-order-placed">
        <h2 id="myca-order-placed" className={cardTitle}>{titleIcon("check-circle")}Commande enregistrée</h2>
        <p role="status" className={`rounded-lg bg-green-100 px-3 py-2 ${bodyS} text-green-800`}>{placed}</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/partenaire/commandes" className={btnPrimary}><Icon name="box" size={16} />Mes commandes</Link>
          <button type="button" className={btnSecondary} onClick={() => window.location.reload()}><Icon name="cart" size={16} />Passer une nouvelle commande</button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Étapes de la commande">
        <ol className="flex flex-wrap gap-2">
          {STEPS.map(([n, icon, label]) => (
            <li key={n}>
              <button type="button" className={step === n ? btnPrimary : btnSecondary} onClick={() => setStep(n)} aria-current={step === n ? "step" : undefined}>
                <Icon name={icon} size={16} />
                <span>{n}</span> {label}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div role="status" aria-live="polite" ref={messageRef} tabIndex={-1} className="outline-none">
        {message && (
          <p className={`rounded-lg px-3 py-2 ${bodyS} ${message.type === "error" ? "bg-red-50 text-red-700" : "bg-green-100 text-green-800"}`}>{message.text}</p>
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          {step <= 2 && (
            <>
              <section className={sectionCls} aria-labelledby="myca-order-mode">
                <h2 id="myca-order-mode" className={cardTitle}>{titleIcon("layers")}Mode de commande</h2>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="myca-order-mode">
                  {(
                    [
                      ["dropship", "truck", "Dropshipping (client final)"],
                      ["stock", "box", "Achat de stock (livraison boutique)"],
                    ] as const
                  )
                    .filter(([code]) => state.modes.includes(code))
                    .map(([code, icon, label]) => (
                      <button
                        key={code}
                        type="button"
                        role="radio"
                        aria-checked={state.mode === code}
                        disabled={busy}
                        className={state.mode === code ? btnPrimary : btnSecondary}
                        onClick={() => state.mode !== code && run(() => setOrderMode(code))}
                      >
                        <Icon name={icon} size={16} />{label}
                      </button>
                    ))}
                </div>
                <p className={`mt-3 ${caption} text-fg-secondary`}>
                  Dropshipping : le destinataire final est votre client ; MYCA expédie en votre nom, sans prix sur le colis. Achat de stock : livraison à l’adresse de votre boutique.
                </p>
              </section>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.5fr)]">
                <div>
                  <label htmlFor="myca-order-collection" className={fieldLabel}>Collection</label>
                  <select id="myca-order-collection" className={field} value={filters.collection} onChange={(e) => setFilters({ ...filters, collection: e.target.value })}>
                    <option value="">Toutes les collections</option>
                    {collections.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="myca-order-category" className={fieldLabel}>Catégorie</label>
                  <select id="myca-order-category" className={field} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                    <option value="">Tous les produits</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="myca-order-availability" className={fieldLabel}>Disponibilité</label>
                  <select id="myca-order-availability" className={field} value={filters.availability} onChange={(e) => setFilters({ ...filters, availability: e.target.value })}>
                    <option value="stock">En stock</option>
                    <option value="all">Tous les modèles</option>
                  </select>
                </div>
                <div className="sm:col-span-2 xl:col-span-2">
                  <label htmlFor="myca-order-search" className={fieldLabel}>Rechercher</label>
                  <input id="myca-order-search" type="search" className={field} value={filters.q} placeholder="Nom, référence, collection…"
                    onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                {visibleModels.map((m) => (
                  <article key={m.id} className={`${card} flex min-w-0 flex-col gap-2 p-3 shadow-card ${selectedId === m.id ? "ring-2 ring-accent" : ""}`}>
                    {m.category && <span className={`${badge} self-start`}>{m.category}</span>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.image} alt={m.name} className="mx-auto aspect-square w-full max-w-[180px] object-contain" loading="lazy" width={180} height={180} />
                    <h3 className={`${bodySStrong} font-sans`}>{m.name}</h3>
                    <p className={`${caption} break-words text-fg-secondary`}>{[m.collection, `Réf. ${m.sku}`].filter(Boolean).join(" · ")}</p>
                    {m.tagline && <p className={caption}>{m.tagline}</p>}
                    <div className="flex flex-wrap items-center gap-1" aria-hidden="true">
                      {m.colors.map((c) => (
                        <span key={c.id} className="size-3.5 rounded-full border border-line" style={c.hex ? { background: c.hex } : undefined} title={c.label} />
                      ))}
                    </div>
                    <p className={`${caption} text-fg-secondary`}>
                      Prix public conseillé HT : {money(m.public_price_excl_tax)}<br />
                      <strong className="text-fg">Votre tarif HT : {money(partnerPrice(m))}</strong>
                      {state.mode === "stock" && conditions.stock_tiers.length > 0 && conditions.contract.stock === null && <span> (dégressif selon volumes)</span>}
                    </p>
                    <p className={`${caption} ${m.available > 0 ? "text-success" : "text-fg-secondary"}`}>
                      {m.available > 0 ? `${m.available} pièces disponibles` : "Épuisé"}
                    </p>
                    <button type="button" className={`${selectedId === m.id ? btnPrimary : btnSecondary} mt-auto`} disabled={m.available === 0} onClick={() => select(m)}
                      aria-label={`${selectedId === m.id ? "Sélectionné" : "Sélectionner"} : ${m.name}`}>
                      <Icon name="check" size={16} />
                      <span>{selectedId === m.id ? "Sélectionné" : "Sélectionner"}</span>
                    </button>
                  </article>
                ))}
                {visibleModels.length === 0 && <p className={`col-span-2 ${bodyS} text-fg-secondary xl:col-span-3`}>Aucun modèle ne correspond à ces critères.</p>}
              </div>

              {selected && (
                <section ref={quantitiesRef} className={`${sectionCls} scroll-mt-4`} aria-labelledby="myca-order-quantities">
                  <div className="flex flex-col gap-3">
                    <h2 id="myca-order-quantities" className={cardTitle}>{titleExtra("tag")}<span>Quantités par taille — {selected.name}</span></h2>
                    <fieldset>
                      <legend className={fieldLabel}>Couleur</legend>
                      <div className="flex flex-wrap gap-2">
                        {selected.colors.map((c) => (
                          <label key={c.id}
                            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 ${bodyS} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${colorId === c.id ? "border-accent" : "border-line"}`}>
                            <input type="radio" className="sr-only" name="myca-order-color" value={c.id} checked={colorId === c.id}
                              onChange={() => { setColorId(c.id); setQuantities({}); }} />
                            <span className="size-4 rounded-full border border-line" style={c.hex ? { background: c.hex } : undefined} aria-hidden="true" />
                            <span>{c.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                      {selected.sizes.map((s) => {
                        const max = stockFor(s.id);
                        return (
                          <div key={s.id}>
                            <label className={fieldLabel} htmlFor={`myca-qty-${s.id}`}>{s.label}</label>
                            <input type="number" min={0} max={max} inputMode="numeric" className={field} id={`myca-qty-${s.id}`} placeholder="0"
                              value={quantities[s.id] ?? ""} disabled={max === 0} aria-describedby={`myca-qty-${s.id}-stock`}
                              onChange={(e) => setQuantities({ ...quantities, [s.id]: e.target.value })} />
                            <p id={`myca-qty-${s.id}-stock`} className={`mt-1 ${caption} text-fg-secondary`}>{max} dispo.</p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className={`${badge} ${badgeTone.premium}`}>Total modèle : {selectedTotal} pcs</span>
                      <button type="button" className={btnPrimary} disabled={busy || selectedTotal === 0} onClick={add}>
                        <Icon name="cart" size={16} />Ajouter à la commande
                      </button>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          {step === 3 && (
            <section className={sectionCls} aria-labelledby="myca-order-delivery">
              <h2 id="myca-order-delivery" className={cardTitle}>{titleIcon("truck")}Livraison</h2>
              <form className="flex flex-col gap-3" onSubmit={saveDelivery}>
                {state.mode === "dropship" ? (
                  <div className="flex flex-col gap-3">
                    <p className={bodyS}>
                      Destinataire final : MYCA expédie directement à votre client, en votre nom et sans prix. Ces données servent uniquement à la livraison et au service après-vente : informez votre client que vous les transmettez à MYCA à cette fin.
                    </p>
                    <div className="grid gap-3 md:grid-cols-2">
                      {RECIPIENT_FIELDS.map(([name, label, autocomplete, type]) => (
                        <div key={name} className={name === "street" ? "md:col-span-2" : ""}>
                          <label className={fieldLabel} htmlFor={`myca-recipient-${name}`}>{label} *</label>
                          <input id={`myca-recipient-${name}`} type={type} className={field} value={recipient[name]} maxLength={255} required
                            autoComplete={`shipping ${autocomplete}`} onChange={(e) => setRecipient({ ...recipient, [name]: e.target.value })} />
                        </div>
                      ))}
                      <div>
                        <label className={fieldLabel} htmlFor="myca-recipient-country">Pays *</label>
                        <select id="myca-recipient-country" className={field} value={recipient.country_id} required autoComplete="shipping country"
                          onChange={(e) => setRecipient({ ...recipient, country_id: e.target.value })}>
                          {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="md:w-1/2">
                      <label className={fieldLabel} htmlFor="myca-declared">Prix de vente HT à votre client (facultatif)</label>
                      <input id="myca-declared" className={field} inputMode="decimal" value={declared} placeholder="0,00" aria-describedby="myca-declared-hint"
                        onChange={(e) => setDeclared(e.target.value)} />
                      <p id="myca-declared-hint" className={`mt-1 ${caption} text-fg-secondary`}>
                        Sert uniquement au calcul de votre marge estimée (« Mes marges & ventes ») ; jamais communiqué au destinataire.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <p className={bodyS}>Livraison à votre boutique : <strong>{boutiqueAddress || "adresse à compléter"}</strong></p>
                    <Link className={`${caption} self-start underline`} href="/partenaire/profil">Modifier l’adresse dans mon profil boutique</Link>
                  </div>
                )}
                <button type="submit" className={`${btnPrimary} self-start`} disabled={busy || state.lines.length === 0}>
                  <Icon name="arrow-right" size={16} />Enregistrer et continuer
                </button>
              </form>
            </section>
          )}

          {step === 4 && (
            <section id="validation" className={`${sectionCls} scroll-mt-4`} aria-labelledby="myca-order-validation">
              <h2 id="myca-order-validation" className={cardTitle}>{titleIcon("card")}Validation & paiement</h2>
              <form className="flex flex-col gap-3" onSubmit={place}>
                {state.issues.length > 0 && (
                  <ul className={`list-disc rounded-lg bg-red-50 py-2 pr-3 pl-7 ${bodyS} text-red-700`}>
                    {state.issues.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                )}
                <fieldset>
                  <legend className={fieldLabel}>Moyen de paiement</legend>
                  {methods.map((m) => (
                    <label key={m.code} className={`flex min-h-11 items-center gap-2 ${bodyS}`}>
                      <input type="radio" name="payment_method" value={m.code} checked={effectivePayment === m.code} required className="size-4 accent-accent"
                        onChange={() => setPayment(m.code)} />
                      <span>{m.title}</span>
                    </label>
                  ))}
                  {methods.length === 0 && (
                    <p className={`${bodyS} text-fg-secondary`}>Aucun moyen de paiement n’est ouvert aux partenaires : contactez le Service Partenaire.</p>
                  )}
                </fieldset>
                <label className={`flex min-h-11 items-start gap-2 ${bodyS}`}>
                  <input type="checkbox" name="terms" checked={terms} required className="mt-0.5 size-4 accent-accent" onChange={(e) => setTerms(e.target.checked)} />
                  <span>
                    J’accepte les <a className="underline" href={localePath(lang, "/conditions-vente-professionnelles")} target="_blank" rel="noopener">conditions de vente professionnelles</a> *
                  </span>
                </label>
                <button type="submit" className={`${btnPrimary} self-start`} disabled={submitting || busy || state.issues.length > 0 || !effectivePayment || !terms}>
                  <Icon name="check" size={16} />
                  <span>{submitting ? "Validation en cours…" : "Valider et payer ma commande"}</span>
                </button>
                <p className={`rounded-lg bg-blue-100 px-3 py-2 ${caption} text-navy-900`}>
                  La commande est préparée après validation du paiement. Un second clic ne crée jamais une seconde commande.
                </p>
              </form>
            </section>
          )}
        </div>

        <Summary state={state} busy={busy} onRemove={(l) => run(() => removeOrderModel(l.product_id, l.color_id))}
          onContinue={() => setStep(step < 3 ? 3 : 4)} />
      </div>

      {state.lines.length > 0 && (
        <div className="fixed inset-x-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-surface px-4 py-2 shadow-[0_-4px_16px_rgb(15_27_53/0.12)] lg:hidden"
          style={{ bottom: "var(--myca-bottom-nav-h)" }}>
          <p className={bodyS}>{totalPieces} pcs · <strong>{money(state.totals.grand_total)}</strong> TTC</p>
          <a href="#recapitulatif" className={btnPrimary}>Récapitulatif</a>
        </div>
      )}

      <ul className={`grid gap-3 sm:grid-cols-2 xl:grid-cols-4 ${state.lines.length ? "mb-16 lg:mb-0" : ""}`}>
        <Condition icon={<Icon name="box" size={20} className="shrink-0 text-accent" />} title="Minimum de commande"
          text={conditions.stock_minimum > 0 ? `Achat de stock : ${conditions.stock_minimum} pcs par modèle et par couleur` : "Aucun minimum de commande"} />
        <Condition icon={<Icon name="tag" size={20} className="shrink-0 text-accent" />} title="Tarifs partenaire"
          text="Remise sur le prix public conseillé, selon le mode, vos volumes et votre contrat." />
        <Condition icon={<Icon name="truck" size={20} className="shrink-0 text-accent" />} title="Livraison professionnelle"
          text={`Dropshipping : ${money(conditions.dropship_shipping)} · Stock : ${money(conditions.stock_shipping)}${conditions.stock_free_from > 0 ? ` (offerte dès ${money(conditions.stock_free_from)})` : ""}`} />
        <Condition icon={<Icon name="shield-check" size={20} className="shrink-0 text-accent" />} title="Contrôle qualité"
          text="Chaque lot est contrôlé à réception avant d’être vendu." />
      </ul>
    </div>
  );
}

function Condition({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className={`${card} flex items-start gap-3 p-4 shadow-card`}>
      {icon}
      <div>
        <p className={bodySStrong}>{title}</p>
        <p className={`${caption} text-fg-secondary`}>{text}</p>
      </div>
    </li>
  );
}

function Summary({ state, busy, onRemove, onContinue }: { state: OrderState; busy: boolean; onRemove: (l: OrderLine) => void; onContinue: () => void }) {
  const t = state.totals;
  return (
    <aside id="recapitulatif" className={`${card} scroll-mt-4 p-4 shadow-card lg:sticky lg:top-4`} aria-labelledby="myca-order-summary">
      <h2 id="myca-order-summary" className={cardTitle}>{titleIcon("cart")}Récapitulatif de commande</h2>
      <p className={`${caption} text-fg-secondary`}>{state.mode === "stock" ? "Achat de stock — livraison à la boutique" : "Dropshipping — expédition au client final"}</p>
      <ul className="mt-2 flex flex-col divide-y divide-line">
        {state.lines.map((l) => (
          <li key={`${l.product_id}-${l.color_id}`} className="flex items-start justify-between gap-2 py-2">
            <div className="min-w-0">
              <p className={bodySStrong}>{l.name}</p>
              <p className={`${caption} text-fg-secondary`}>{l.color} · {l.qty} pcs</p>
              <p className={`${caption} text-fg-secondary`}>{l.sizes.join(", ")}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className={bodySStrong}>{money(l.total_excl_tax)}</span>
              <button type="button" className="inline-flex size-11 items-center justify-center text-red-700 disabled:opacity-50 lg:size-8" disabled={busy}
                onClick={() => onRemove(l)} aria-label={`Retirer ${l.name} ${l.color}`}>
                <Icon name="trash" size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {state.lines.length === 0 ? (
        <p className={`py-3 ${bodyS} text-fg-secondary`}>Votre commande est vide : sélectionnez un modèle.</p>
      ) : (
        <dl className={`flex flex-col gap-1.5 border-t border-line pt-3 ${bodyS}`}>
          <div className="flex justify-between"><dt>Prix public conseillé HT</dt><dd>{money(t.public_excl_tax)}</dd></div>
          {t.discount > 0 && <div className="flex justify-between text-success"><dt>Remise partenaire</dt><dd>− {money(t.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Total produits HT</dt><dd>{money(t.subtotal_excl_tax)}</dd></div>
          <div className="flex justify-between"><dt>Livraison professionnelle</dt><dd>{t.shipping_known ? money(t.shipping) : "à l’étape 3"}</dd></div>
          <div className="flex justify-between"><dt>TVA — régime à valider</dt><dd>{money(t.tax)}</dd></div>
          <div className="mt-1 flex justify-between rounded-lg bg-gold-100 px-3 py-2 text-base font-semibold"><dt>Total TTC</dt><dd>{money(t.grand_total)}</dd></div>
        </dl>
      )}
      <div className="mt-3 flex flex-col gap-2">
        <button type="button" className={`${btnPrimary} w-full`} disabled={state.lines.length === 0} onClick={onContinue}>
          <Icon name="arrow-right" size={16} />Continuer
        </button>
        <p className={`${caption} text-fg-secondary`}>Votre commande en cours est enregistrée automatiquement : vous pouvez la reprendre plus tard.</p>
      </div>
    </aside>
  );
}
