"use server";

import { gql, MagentoError } from "@/lib/magento";

export type NewsletterState = { status: "idle" | "ok" | "error"; message?: string };

/** Inscription à la newsletter Magento (subscribeEmailToNewsletter). */
export async function subscribeNewsletter(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "Adresse e-mail invalide." };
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
        status === "NOT_ACTIVE"
          ? "Merci ! Confirmez votre inscription depuis l’e-mail que nous venons de vous envoyer."
          : "Merci, vous êtes inscrit(e) à la newsletter MYCA.",
    };
  } catch (e) {
    const msg = e instanceof MagentoError ? e.message : "";
    return {
      status: "error",
      message: /already|déjà/i.test(msg) ? "Cette adresse est déjà inscrite." : "L’inscription a échoué, réessayez plus tard.",
    };
  }
}
