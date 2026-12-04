"use client";

import { useActionState } from "react";
import { savePartnerNotifications } from "@/app/actions/partner-core";
import { FormMessage, SubmitButton } from "@/components/account/form-ui";
import type { Toggle } from "@/lib/partner-core";
import { PIcon } from "./icons";
import { Switch } from "./switch";
import { card } from "./ui";

/** M26 — notifications de l'utilisateur connecté (Parametres/Save). */
export function NotificationsForm({ notifications }: { notifications: Toggle[] }) {
  const [state, action] = useActionState(savePartnerNotifications, undefined);
  return (
    <form action={action} className={`${card} flex flex-col`} aria-labelledby="partner-settings-notifications">
      <h2 id="partner-settings-notifications" className="mb-3 flex items-center gap-2 font-sans text-[15px] leading-5 font-semibold text-fg">
        <PIcon name="bell" className="text-accent-text" />Notifications
      </h2>
      {notifications.map((n) => (
        <div key={n.code}>
          <input type="hidden" name="codes" value={n.code} />
          <Switch name={`notifications[${n.code}]`} label={n.label} checked={n.enabled} />
        </div>
      ))}
      <div className="mt-3 flex flex-col gap-3">
        <FormMessage error={state?.error} ok={state?.ok} />
        <SubmitButton pendingLabel="Enregistrement…" className="w-full">
          <PIcon name="check" size={16} />Enregistrer les paramètres
        </SubmitButton>
      </div>
    </form>
  );
}
