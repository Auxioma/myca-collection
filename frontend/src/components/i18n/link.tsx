"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLang } from "@/lib/i18n/client";
import { localePath } from "@/lib/i18n/locales";

type Props = ComponentProps<typeof NextLink>;

/**
 * next/link avec la langue courante : les chemins internes (/polos) deviennent /en/polos hors français.
 * Adresses externes, ancres (#…), mailto:, tel: et chemins déjà préfixés (/de/…) restent tels quels.
 * Mêmes propriétés que next/link (ref comprise).
 */
export default function Link({ href, ...props }: Props) {
  const lang = useLang();
  const localized =
    typeof href === "string"
      ? localePath(lang, href)
      : href.pathname
        ? { ...href, pathname: localePath(lang, href.pathname) }
        : href;
  return <NextLink href={localized} {...props} />;
}
