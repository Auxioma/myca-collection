"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type NewsletterState } from "@/app/actions/newsletter";
import { Icon } from "@/components/icon";

export function NewsletterForm({ labelledBy, tone = "dark" }: { labelledBy: string; tone?: "dark" | "light" }) {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribeNewsletter, { status: "idle" });
  const msgColor = tone === "dark" ? "text-white/85" : "text-fg-secondary";
  const errColor = tone === "dark" ? "text-red-100" : "text-danger";

  return (
    <div>
      <form action={action} className="flex gap-2 md:max-w-sm" aria-labelledby={labelledBy}>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Votre adresse e-mail</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="Votre e-mail"
            className="block h-11 w-full min-w-0 rounded-md border border-line bg-white px-3 text-base text-fg placeholder:text-fg-muted md:h-10 md:text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          aria-label="S’inscrire à la newsletter"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-accent text-on-accent hover:brightness-90 disabled:opacity-60 md:size-10"
        >
          <Icon name="send" size={18} />
        </button>
      </form>
      <p role="status" className={`mt-2 text-xs ${state.status === "error" ? errColor : msgColor}`}>
        {state.message}
      </p>
    </div>
  );
}
