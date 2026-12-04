"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { createReturn, returnAction, type RmaScope } from "@/app/actions/rma";
import { FormMessage } from "@/components/account/form-ui";
import type { FormState } from "@/lib/forms";
import type { RmaForm } from "@/lib/rma";
import { RmaIcon, type RmaIconName } from "./rma-icon";
import { btnPrimary, btnSecondary, card, CardTitle, field, fieldLabel, Notice } from "./rma-ui";

function Pending({ children, label = "Envoi…" }: { children: React.ReactNode; label?: string }) {
  const { pending } = useFormStatus();
  return <>{pending ? label : children}</>;
}

function SubmitButton({ className, children }: { className: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={className}>
      {children}
    </button>
  );
}

/** « Demander un retour » (request-form.phtml) : type, articles et quantités, motif, commentaire, envoi. */
export function RequestForm({ form, scope }: { form: RmaForm; scope: RmaScope }) {
  const [state, action] = useActionState<FormState, FormData>(createReturn.bind(null, scope), undefined);
  // Remonté après une erreur pour réafficher les valeurs saisies (le formulaire est réinitialisé par React).
  return (
    <form action={action} className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start" key={JSON.stringify(state?.values ?? {})}>
      <RequestFields form={form} state={state} />
    </form>
  );
}

function RequestFields({ form, state }: { form: RmaForm; state: FormState }) {
  const values = state?.values ?? {};
  const initialType = form.types.some((t) => t.code === values.type && !t.disabled) ? values.type : form.default_type;
  const [type, setType] = useState(initialType);
  const current = form.types.find((t) => t.code === type) ?? form.types[0];

  return (
    <>
      <input type="hidden" name="order_id" value={form.order_id} />
      <div className="flex min-w-0 flex-col gap-4">
        <fieldset className={`${card} min-w-0 p-4`}>
          <legend className="float-left mb-3 flex w-full items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg">
            <RmaIcon name="refresh" size={18} className="text-accent-text" />
            Type de demande
          </legend>
          <div className="clear-both grid gap-2.5 md:grid-cols-3">
            {form.types.map((t) => (
              <label
                key={t.code}
                className="flex min-h-11 cursor-pointer gap-2.5 rounded-md border border-line-strong p-3 has-checked:border-accent has-checked:bg-surface-subtle has-disabled:cursor-not-allowed has-disabled:opacity-60"
              >
                <input
                  type="radio"
                  name="type"
                  value={t.code}
                  checked={type === t.code}
                  onChange={() => setType(t.code)}
                  disabled={t.disabled}
                  className="mt-0.5 accent-accent"
                />
                <span className="flex flex-col">
                  <span className="text-[13px] leading-[18px] font-semibold text-fg">{t.label}</span>
                  <span className="text-xs leading-4 text-fg-secondary">{t.help}</span>
                </span>
              </label>
            ))}
          </div>
          {form.return_closed_notice && <p className="mt-3 text-xs leading-4 text-fg-secondary">{form.return_closed_notice}</p>}
          {form.store_notice && <p className="mt-3 text-xs leading-4 text-fg-secondary">{form.store_notice}</p>}
        </fieldset>

        <section className={`${card} p-4`} aria-labelledby="myca-rma-items">
          <CardTitle id="myca-rma-items" icon="box" iconClass="text-accent-text">Articles concernés</CardTitle>
          <ul className="flex flex-col divide-y divide-line">
            {form.items.map((item) => {
              const qtyId = `myca-rma-qty-${item.order_item_id}`;
              const wishId = `myca-rma-wish-${item.order_item_id}`;
              return (
                <li key={item.order_item_id} className="grid gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_120px] sm:items-center">
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[13px] leading-[18px] font-semibold text-fg">{item.name}</span>
                    <span className="text-xs leading-4 text-fg-secondary">
                      Réf. {item.sku} · {item.availability}
                    </span>
                  </span>
                  <span>
                    <label htmlFor={qtyId} className={fieldLabel}>Quantité</label>
                    <select
                      id={qtyId}
                      name={`qty[${item.order_item_id}]`}
                      className={field}
                      disabled={item.max_qty === 0}
                      defaultValue={values[`qty[${item.order_item_id}]`] ?? "0"}
                    >
                      {Array.from({ length: item.max_qty + 1 }, (_, q) => (
                        <option key={q} value={q}>{q}</option>
                      ))}
                    </select>
                  </span>
                  {item.max_qty > 0 && type === "exchange" && (
                    <span className="sm:col-span-2">
                      <label htmlFor={wishId} className={fieldLabel}>Taille ou coloris souhaité</label>
                      <input
                        id={wishId}
                        type="text"
                        name={`wish[${item.order_item_id}]`}
                        maxLength={255}
                        className={field}
                        placeholder="Ex. : taille L"
                        defaultValue={values[`wish[${item.order_item_id}]`] ?? ""}
                      />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`${card} flex flex-col gap-3 p-4`} aria-labelledby="myca-rma-reason">
          <CardTitle id="myca-rma-reason" icon="edit" iconClass="text-accent-text" className="mb-0">Motif</CardTitle>
          {form.needs_origin && (
            <div>
              <label htmlFor="myca-rma-origin" className={fieldLabel}>Comment cet article a-t-il été vendu ?</label>
              <select id="myca-rma-origin" name="origin" className={field} required defaultValue={values.origin ?? ""}>
                <option value="">Choisir…</option>
                <option value="dropship">En dropshipping (expédié par MYCA à mon client)</option>
                <option value="store">En boutique, sur mon stock (garantie uniquement)</option>
              </select>
            </div>
          )}
          {current && (
            <div key={current.code}>
              <label htmlFor={`myca-rma-reason-${current.code}`} className={fieldLabel}>Motif de la demande</label>
              <select
                id={`myca-rma-reason-${current.code}`}
                name="reason"
                className={field}
                required
                defaultValue={current.reasons.some((r) => r.value === values.reason) ? values.reason : ""}
              >
                <option value="">Choisir un motif…</option>
                {current.reasons.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label htmlFor="myca-rma-comment" className={fieldLabel}>
              Commentaire{" "}
              <span className="font-normal text-fg-secondary">{type === "warranty" ? "(obligatoire : décrivez le défaut)" : "(facultatif)"}</span>
            </label>
            <textarea
              id="myca-rma-comment"
              name="comment"
              rows={4}
              maxLength={1000}
              className={field}
              required={type === "warranty"}
              defaultValue={values.comment ?? ""}
            />
          </div>
        </section>
      </div>

      <aside className="flex min-w-0 flex-col gap-4">
        <section className={`${card} flex flex-col gap-3 p-4`} aria-labelledby="myca-rma-summary">
          <CardTitle id="myca-rma-summary" icon="file" iconClass="text-accent-text" className="mb-0">Commande {form.order_number}</CardTitle>
          <dl className="flex flex-col gap-1.5 text-[13px] leading-[18px]">
            <div className="flex justify-between gap-3"><dt className="text-fg-secondary">Date</dt><dd className="font-semibold text-fg">{form.order_date}</dd></div>
            {form.origin_label && (
              <div className="flex justify-between gap-3"><dt className="text-fg-secondary">Canal de vente</dt><dd className="text-right font-semibold text-fg">{form.origin_label}</dd></div>
            )}
            <div className="flex justify-between gap-3"><dt className="text-fg-secondary">Retour possible jusqu’au</dt><dd className="text-right font-semibold text-fg">{form.deadline}</dd></div>
            {form.warranty_deadline && (
              <div className="flex justify-between gap-3"><dt className="text-fg-secondary">Garantie jusqu’au</dt><dd className="text-right font-semibold text-fg">{form.warranty_deadline}</dd></div>
            )}
          </dl>
        </section>
        <Notice>{form.info_note}</Notice>
        <FormMessage error={state?.error} />
        <SubmitButton className={`${btnPrimary} w-full`}>
          <RmaIcon name="send" size={16} />
          <Pending>Envoyer la demande</Pending>
        </SubmitButton>
      </aside>
    </>
  );
}

/** Bouton d'action du demandeur (annuler, expedie, client-rembourse), avec son message de retour. */
export function ActionButton({ scope, id, action, icon, iconClass = "", className, chevron = false, children }: {
  scope: RmaScope;
  id: number;
  action: string;
  icon: RmaIconName;
  iconClass?: string;
  className: string;
  chevron?: boolean;
  children: React.ReactNode;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(returnAction.bind(null, scope), undefined);
  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      <SubmitButton className={className}>
        {chevron ? (
          <>
            <span className="flex items-center gap-2">
              <RmaIcon name={icon} size={16} className={`shrink-0 ${iconClass}`} />
              <Pending>{children}</Pending>
            </span>
            <RmaIcon name="chevron-right" size={16} className="shrink-0" />
          </>
        ) : (
          <>
            <RmaIcon name={icon} size={16} className={`shrink-0 ${iconClass}`} />
            <Pending>{children}</Pending>
          </>
        )}
      </SubmitButton>
      <FormMessage error={state?.error} ok={state?.ok} />
    </form>
  );
}

/** « Écrire au service client » (partials/messages.phtml, partie envoi). */
export function MessageForm({ scope, id }: { scope: RmaScope; id: number }) {
  const [state, formAction] = useActionState<FormState, FormData>(returnAction.bind(null, scope), undefined);
  const fieldId = `myca-rma-message-${id}`;
  return (
    <form action={formAction} className="mt-3 flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value="message" />
      <label htmlFor={fieldId} className={fieldLabel}>Écrire au service client</label>
      <textarea
        id={fieldId}
        name="message"
        rows={3}
        maxLength={2000}
        required
        className={field}
        defaultValue={state?.error ? state.values?.message : ""}
      />
      <FormMessage error={state?.error} ok={state?.ok} />
      <SubmitButton className={`${btnSecondary} self-start`}>
        <RmaIcon name="send" size={16} />
        <Pending>Envoyer</Pending>
      </SubmitButton>
    </form>
  );
}
