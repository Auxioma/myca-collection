"use server";

import { str } from "@/lib/forms";
import { gql, MagentoError } from "@/lib/magento";
import type { Order } from "@/lib/account";

/**
 * Suivi de commande sans compte : requête Magento guestOrder (n° de commande + e-mail + nom de famille de facturation).
 * Magento compare l'e-mail et le nom tels qu'ils figurent sur l'adresse de facturation, et refuse les commandes
 * passées depuis un compte client (consultables après connexion).
 */
export type GuestOrder = Order & { email: string | null };

export type GuestOrderState =
  | {
      error?: string;
      /** Commande rattachée à un compte client : proposer la connexion. */
      needsLogin?: boolean;
      values?: { number: string; email: string; lastname: string };
      order?: GuestOrder;
    }
  | undefined;

const ADDRESS = `firstname lastname company street city postcode country_code telephone`;

const QUERY = /* GraphQL */ `
  query ($input: GuestOrderInformationInput!) {
    guestOrder(input: $input) {
      number email order_date: created_at status shipping_method payment_methods { name }
      items {
        product_name product_sku product_url_key quantity_ordered
        product_sale_price { value currency } selected_options { label value }
      }
      total {
        subtotal { value currency } total_shipping { value currency } total_tax { value currency }
        discounts { label amount { value currency } } grand_total { value currency }
      }
      shipping_address { ${ADDRESS} }
      billing_address { ${ADDRESS} }
      shipments { tracking { number carrier title } }
    }
  }
`;

export async function lookupGuestOrder(_: GuestOrderState, formData: FormData): Promise<GuestOrderState> {
  const values = {
    number: str(formData, "number").replace(/^n°\s*/i, ""),
    email: str(formData, "email"),
    lastname: str(formData, "lastname"),
  };
  if (!values.number || !values.email || !values.lastname) {
    return { error: "Renseignez le numéro de commande, l’adresse e-mail et le nom de famille.", values };
  }
  try {
    const data = await gql<{ guestOrder: GuestOrder }>(QUERY, { variables: { input: values }, strict: true });
    return { order: data.guestOrder, values };
  } catch (e) {
    if (e instanceof MagentoError) {
      if (e.category === "graphql-authorization") {
        return {
          error: "Cette commande a été passée depuis un compte client : connectez-vous pour la consulter.",
          needsLogin: true,
          values,
        };
      }
      if (e.category === "graphql-no-such-entity" || e.category === "graphql-input") {
        return {
          error:
            "Aucune commande ne correspond à ces informations. Vérifiez le numéro (indiqué dans l’e-mail de confirmation), l’adresse e-mail et le nom de famille saisis lors de la commande.",
          values,
        };
      }
    }
    console.error("lookupGuestOrder", e instanceof Error ? e.message : e);
    return { error: "La recherche de commande est momentanément indisponible. Réessayez dans quelques instants.", values };
  }
}
