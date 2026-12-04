import "server-only";
import { redirect } from "next/navigation";
import { customerGql } from "./auth";
import { MagentoError } from "./magento";
import { lhref } from "@/lib/i18n/server";

/**
 * Requêtes de l'espace partenaire B2B. Les résolveurs Magento (Myca_*) vérifient que le client du jeton
 * est rattaché à un partenaire actif ; sinon erreur « myca-partner-access » → retour à l'espace client
 * avec un message. Jeton expiré : géré par customerGql (retour à la connexion).
 */
export const PARTNER_ACCESS = "myca-partner-access";

export async function partnerGql<T>(query: string, variables?: Record<string, unknown>, next?: string): Promise<T> {
  try {
    return await customerGql<T>(query, variables, next);
  } catch (e) {
    if (e instanceof MagentoError && e.category === PARTNER_ACCESS) redirect(await lhref("/customer/account?partenaire=refuse"));
    throw e;
  }
}

export type PartnerSpace = {
  code: string;
  company_name: string;
  status: string;
  sales_modes: string[];
  logo_url: string | null;
  customer_name: string;
  is_owner: boolean;
  contact: { hours: string | null; phone: string | null; email: string | null };
};

export async function getPartnerSpace(): Promise<PartnerSpace> {
  const data = await partnerGql<{ mycaPartnerSpace: PartnerSpace }>(`{
    mycaPartnerSpace { code company_name status sales_modes logo_url customer_name is_owner contact { hours phone email } }
  }`);
  return data.mycaPartnerSpace;
}
