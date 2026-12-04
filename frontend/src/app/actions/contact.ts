"use server";

import { gql, MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";
import { getDictionary } from "@/lib/i18n/server";
import fr from "@/lib/i18n/dictionaries/fr";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formulaire de contact (mutation Magento contactUs, même envoi que la page Hyvä /contact).
 * Sujet et n° de commande sont ajoutés en tête du message, comme sur Hyvä (Magento n'envoie que ce champ).
 */
export async function sendContact(_: FormState, formData: FormData): Promise<FormState> {
  const d = (await getDictionary()).contact;
  const values = {
    subject: str(formData, "subject"),
    order: str(formData, "order"),
    name: str(formData, "name"),
    email: str(formData, "email"),
    telephone: str(formData, "telephone"),
    comment: str(formData, "comment"),
  };

  // Champ piège invisible : rempli uniquement par les robots.
  if (str(formData, "website")) return { ok: d.sent };

  if (!values.name || !values.email || !values.comment) {
    return { error: d.missing, values };
  }
  if (!EMAIL.test(values.email)) return { error: d.invalidEmail, values };
  if (values.comment.length > 5000) return { error: d.tooLong, values };

  // Le service client lit les messages en français : sujet (clé du formulaire) traduit avec le dictionnaire français.
  const subject = fr.contact.subjects[values.subject as keyof typeof fr.contact.subjects] ?? values.subject;
  const header = [subject && `Sujet : ${subject}`, values.order && `Commande : ${values.order}`].filter(Boolean);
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
    return { error: d.failed, values };
  }
  return { ok: d.sent };
}
