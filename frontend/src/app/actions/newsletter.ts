"use server";

import { gql, MagentoError } from "@/lib/magento";
import { getDictionary } from "@/lib/i18n/server";

export type NewsletterState = { status: "idle" | "ok" | "error"; message?: string };

/** Inscription à la newsletter Magento (subscribeEmailToNewsletter). */
export async function subscribeNewsletter(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  const email = String(form.get("email") ?? "").trim();
  const d = (await getDictionary()).newsletter;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: d.invalid };
  }
  try {
    const data = await gql<{ subscribeEmailToNewsletter: { status: string } }>(
      /* GraphQL */ `
        mutation ($email: String!) {
          subscribeEmailToNewsletter(email: $email) { status }
        }
      `,
      { variables: { email } },
    );
    const status = data.subscribeEmailToNewsletter?.status;
    return {
      status: "ok",
      message:
        status === "NOT_ACTIVE" ? d.confirm : d.subscribed,
    };
  } catch (e) {
    const msg = e instanceof MagentoError ? e.message : "";
    return {
      status: "error",
      message: /already|déjà/i.test(msg) ? d.already : d.failed,
    };
  }
}
