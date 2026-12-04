"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type NewsletterState } from "@/app/actions/newsletter";
import { Icon } from "@/components/icon";
import { useDict } from "@/lib/i18n/client";

export function NewsletterForm({ labelledBy, tone = "dark" }: { labelledBy: string; tone?: "dark" | "light" }) {
  const d = useDict();
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribeNewsletter, { status: "idle" });
  const msgColor = tone === "dark" ? "text-white/85" : "text-fg-secondary";
  const errColor = tone === "dark" ? "text-red-100" : "text-danger";
  const inputTone =
    tone === "dark"
      ? "border-white/25 bg-white/[0.06] text-white placeholder:text-white/50 hover:border-white/45 focus-visible:border-white"
      : "border-line bg-white text-fg placeholder:text-fg-muted";

  return (
    <div>
      <form action={action} className="flex gap-0 md:max-w-md" aria-labelledby={labelledBy}>
        <label className="min-w-0 flex-1">
          <span className="sr-only">{d.newsletter.emailLabel}</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder={d.newsletter.placeholder}
            className={`block h-12 w-full min-w-0 rounded-none border px-4 text-base transition-colors duration-200 md:text-sm ${inputTone}`}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          aria-label={d.newsletter.submit}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-none bg-accent text-on-accent transition-colors duration-200 hover:bg-red-700 disabled:opacity-60"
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
