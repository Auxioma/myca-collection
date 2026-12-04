"use client";

import { useId, useState } from "react";
import { useFormStatus } from "react-dom";
import { Icon } from "@/components/icon";

/** Briques de formulaire de l'espace client, au style des champs Hyvä (myca-field). */

export const fieldClass =
  "min-h-11 w-full rounded-md border border-line-strong bg-white px-3 text-[15px] text-fg placeholder:text-fg-muted focus-visible:border-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent aria-[invalid=true]:border-danger";

export const labelClass = "mb-1.5 block text-[13px] leading-[18px] font-semibold text-fg";

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  aside?: React.ReactNode;
};

export function Field({ label, hint, aside, required, id, className, ...input }: FieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={fieldId} className={labelClass}>
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
        {aside}
      </div>
      <input id={fieldId} required={required} className={fieldClass} aria-describedby={hint ? `${fieldId}-hint` : undefined} {...input} />
      {hint && (
        <p id={`${fieldId}-hint`} className="mt-1 text-xs text-fg-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Mot de passe avec bouton afficher / masquer. */
export function PasswordField({ label, hint, aside, required, id, className, ...input }: FieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [shown, setShown] = useState(false);
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={fieldId} className={labelClass}>
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={fieldId}
          type={shown ? "text" : "password"}
          required={required}
          className={`${fieldClass} pe-12`}
          aria-describedby={hint ? `${fieldId}-hint` : undefined}
          {...input}
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-pressed={shown}
          aria-label={shown ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-fg-secondary hover:text-fg"
        >
          <Icon name={shown ? "eye-off" : "eye"} size={20} />
        </button>
      </div>
      {hint && (
        <p id={`${fieldId}-hint`} className="mt-1 text-xs text-fg-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({
  children,
  pendingLabel = "Envoi…",
  variant = "primary",
  className = "",
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "outline";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const styles =
    variant === "primary"
      ? "bg-accent text-on-accent hover:brightness-90"
      : "border border-line-strong bg-white text-fg hover:border-fg";
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold disabled:opacity-60 ${styles} ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormMessage({ error, ok }: { error?: string; ok?: string }) {
  if (!error && !ok) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-md p-3 text-sm ${error ? "bg-danger-bg text-danger" : "bg-success-bg text-success"}`}
    >
      <Icon name={error ? "alert-circle" : "check-circle"} size={20} className="shrink-0" />
      <span>{error ?? ok}</span>
    </p>
  );
}

export function Checkbox({ label, ...input }: React.InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" className="size-5 shrink-0 accent-accent" {...input} />
      <span>{label}</span>
    </label>
  );
}
