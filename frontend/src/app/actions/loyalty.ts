"use server";

import { refresh } from "next/cache";
import { customerGql } from "@/lib/auth";
import { MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";
import { REDEEM_MUTATION } from "@/lib/loyalty";

/** « Utiliser maintenant » : transforme des points en bon d'achat (règles et solde vérifiés par Magento). */
export async function redeemPoints(_: FormState, formData: FormData): Promise<FormState> {
  const points = Number(str(formData, "points"));
  if (!points) return { error: "Cette récompense n’est pas disponible." };
  try {
    const data = await customerGql<{ mycaRedeemLoyaltyPoints: { success: boolean; message: string } }>(REDEEM_MUTATION, { points }, "/fidelite");
    const result = data.mycaRedeemLoyaltyPoints;
    if (!result.success) return { error: result.message };
    refresh();
    return { ok: result.message };
  } catch (e) {
    if (e instanceof MagentoError) return { error: e.message || "L’opération a échoué." };
    throw e;
  }
}
