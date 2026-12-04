/** État renvoyé par les actions de formulaire (useActionState). */
export type FormState =
  | {
      error?: string;
      ok?: string;
      /** Valeurs à réafficher après une erreur (jamais les mots de passe). */
      values?: Record<string, string>;
    }
  | undefined;

export function str(formData: FormData, key: string, trim = true): string {
  const v = formData.get(key);
  if (typeof v !== "string") return "";
  return trim ? v.trim() : v;
}
