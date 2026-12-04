"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { customerGql } from "@/lib/auth";
import { MagentoError } from "@/lib/magento";
import { str, type FormState } from "@/lib/forms";
import { CLAIM_MUTATION, RELEASE_MUTATION } from "@/lib/passport";
import { lhref } from "@/lib/i18n/server";

/** « Mes passeports MYCA » : ajout par code, retrait de la liste. Jeton relu côté serveur. */

type Result = { success: boolean; message: string };

async function claim(code: string, next: string): Promise<Result> {
  const data = await customerGql<{ mycaClaimPassport: Result }>(CLAIM_MUTATION, { code }, next);
  return data.mycaClaimPassport;
}

export async function claimPassport(_: FormState, formData: FormData): Promise<FormState> {
  const code = str(formData, "code");
  if (!code) return { error: "Ce code de passeport est inconnu. Vérifiez-le sur l’étiquette.", values: { code } };
  try {
    const result = await claim(code, "/passeport/mes");
    if (!result.success) return { error: result.message, values: { code } };
    refresh();
    return { ok: result.message };
  } catch (e) {
    if (e instanceof MagentoError) return { error: e.message || "L’ajout a échoué.", values: { code } };
    throw e;
  }
}

/** Bouton « Ajouter à mes passeports » de la page publique : retour à « Mes passeports MYCA », comme sur Magento. */
export async function claimFromPassportPage(formData: FormData) {
  const code = str(formData, "code");
  let ok = false;
  try {
    ok = (await claim(code, `/passeport/${code}`)).success;
  } catch (e) {
    if (!(e instanceof MagentoError)) throw e;
  }
  redirect(await lhref(ok ? "/passeport/mes?ajoute=1" : "/passeport/mes?erreur=1"));
}

export async function releasePassport(_: FormState, formData: FormData): Promise<FormState> {
  const id = Number(str(formData, "id"));
  if (!id) return undefined;
  try {
    const data = await customerGql<{ mycaReleasePassport: Result }>(RELEASE_MUTATION, { id }, "/passeport/mes");
    refresh();
    return { ok: data.mycaReleasePassport.message };
  } catch (e) {
    if (e instanceof MagentoError) return { error: e.message || "Le retrait a échoué." };
    throw e;
  }
}
