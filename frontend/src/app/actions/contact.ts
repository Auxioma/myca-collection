"use server";

import { gql, MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formulaire de contact (mutation Magento contactUs, même envoi que la page Hyvä /contact).
 * Sujet et n° de commande sont ajoutés en tête du message, comme sur Hyvä (Magento n'envoie que ce champ).
 */
export async function sendContact(_: FormState, formData: FormData): Promise<FormState> {
  const values = {
    subject: str(formData, "subject"),
    order: str(formData, "order"),
    name: str(formData, "name"),
    email: str(formData, "email"),
    telephone: str(formData, "telephone"),
    comment: str(formData, "comment"),
  };

  // Champ piège invisible : rempli uniquement par les robots.
  if (str(formData, "website")) return { ok: "Merci, votre message a bien été envoyé. Nous vous répondrons rapidement." };

  if (!values.name || !values.email || !values.comment) {
    return { error: "Renseignez votre nom, votre adresse e-mail et votre message.", values };
  }
  if (!EMAIL.test(values.email)) return { error: "Adresse e-mail invalide.", values };
  if (values.comment.length > 5000) return { error: "Votre message est trop long (5 000 caractères maximum).", values };

  const header = [values.subject && `Sujet : ${values.subject}`, values.order && `Commande : ${values.order}`].filter(Boolean);
  const comment = header.length ? `${header.join("\n")}\n\n${values.comment}` : values.comment;

  try {
    const data = await gql<{ contactUs: { status: boolean } }>(
      `mutation ($input: ContactUsInput!) { contactUs(input: $input) { status } }`,
      {
        variables: { input: { name: values.name, email: values.email, telephone: values.telephone || null, comment } },
        strict: true,
      },
    );
    if (!data.contactUs.status) throw new MagentoError("status false");
  } catch {
    return { error: "Votre message n’a pas pu être envoyé. Réessayez dans un instant.", values };
  }
  return { ok: "Merci, votre message a bien été envoyé. Nous vous répondrons rapidement." };
}
