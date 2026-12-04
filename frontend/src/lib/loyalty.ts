import "server-only";
import { cacheLife } from "next/cache";
import { customerGql } from "./auth";
import { gql } from "./magento";

/**
 * Programme fidélité (Myca_Loyalty) : points du client, jamais mis en cache. Libellés prêts à afficher.
 */

export type LoyaltyProgram = {
  available: boolean;
  points_available: number;
  points_available_label: string;
  points_pending: number;
  points_pending_label: string;
  next_reward: { points: number; points_label: string; amount_label: string } | null;
  rewards: { points: number; points_label: string; amount_label: string; usable: boolean; missing_label: string | null }[];
  progress: { points_label: string; amount_label: string | null; reached: boolean }[];
  points_per_euro_label: string;
  expiry_months: number;
  vouchers: { code: string; amount_label: string }[];
  history: { date_label: string; label: string; reason: string | null; points_label: string; negative: boolean; pending: boolean }[];
  history_has_more: boolean;
  totals: { label: string; value: number; value_label: string }[];
};

export async function getLoyaltyProgram(historyAll: boolean): Promise<LoyaltyProgram> {
  const data = await customerGql<{ mycaLoyaltyProgram: LoyaltyProgram }>(
    `query ($all: Boolean) {
      mycaLoyaltyProgram(history_all: $all) {
        available points_available points_available_label points_pending points_pending_label
        next_reward { points points_label amount_label }
        rewards { points points_label amount_label usable missing_label }
        progress { points_label amount_label reached }
        points_per_euro_label expiry_months
        vouchers { code amount_label }
        history { date_label label reason points_label negative pending }
        history_has_more
        totals { label value value_label }
      }
    }`,
    { all: historyAll },
    "/fidelite",
  );
  return data.mycaLoyaltyProgram;
}

/** Programme activé (configuration publique) : sert au menu du compte pour afficher ou non le lien. */
export async function isLoyaltyEnabled(): Promise<boolean> {
  "use cache";
  cacheLife("hours");
  const data = await gql<{ mycaLoyaltyEnabled: boolean }>(`{ mycaLoyaltyEnabled }`);
  return data.mycaLoyaltyEnabled;
}

export const REDEEM_MUTATION = `mutation ($points: Int!) { mycaRedeemLoyaltyPoints(points: $points) { success message code } }`;
