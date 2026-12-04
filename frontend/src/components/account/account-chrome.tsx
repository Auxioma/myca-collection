import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/layout/logo";
import { SpaceMenu } from "@/components/layout/space-menu";
import {
  CurrentYear,
  LegalList,
  SpaceDivider,
  SpaceHelpLink,
  SpaceMenuLink,
  SpaceMenuLogout,
  Tricolore,
} from "@/components/layout/space-chrome";
import { getAccountIdentity } from "@/lib/account";

/** Nom et statut du client (lus dans leur zone Suspense : la coque reste statique). */
async function AccountIdentity() {
  const me = await getAccountIdentity();
  if (!me) return null;
  return (
    <span className="hidden flex-col md:flex">
      <span className="text-[13px] leading-[18px] font-semibold">{me.name}</span>
      {me.group_label && <span className="text-xs leading-4 opacity-85">{me.group_label}</span>}
    </span>
  );
}

/**
 * En-tête de l'espace client (Hyvä header-account.phtml, Figma « En-tête/Client B2C ») : logo, « Espace Client MYCA »,
 * aide, menu du compte. Fond « shell » de l'identité (vert pour le client, classe myca-client sur la coque).
 */
export function AccountHeader() {
  return (
    <header className="relative z-30 bg-shell text-white">
      <div className="flex items-center gap-3 px-2 py-2 md:gap-5 md:px-6 md:py-3">
        <Logo />
        <SpaceDivider />
        <p className="hidden font-display text-[22px] leading-7 font-semibold md:block">Espace Client MYCA</p>
        <SpaceHelpLink />
        <SpaceDivider />
        <SpaceMenu
          label="Mon compte"
          trigger={
            <>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-white text-shell">
                <Icon name="user" size={20} />
              </span>
              <Suspense fallback={null}>
                <AccountIdentity />
              </Suspense>
            </>
          }
        >
          <SpaceMenuLink href="/customer/account">Mon compte</SpaceMenuLink>
          <SpaceMenuLink href="/sales/order/history">Mes commandes</SpaceMenuLink>
          <SpaceMenuLink href="/customer/account/edit">Mon profil</SpaceMenuLink>
          <SpaceMenuLink href="/">Retour à la boutique</SpaceMenuLink>
          <SpaceMenuLogout />
        </SpaceMenu>
      </div>
    </header>
  );
}

const ACCOUNT_LEGAL: [string, string][] = [
  ["CGV", "/cgv"],
  ["CGU", "/cgu"],
  ["Politique de confidentialité", "/confidentialite"],
  ["Cookies", "/cookies"],
  ["Mentions légales", "/mentions-legales"],
  ["Aide & services", "/aide"],
  ["FAQ", "/faq"],
  ["Contact", "/contact"],
];

/** Pied de page de l'espace client (Hyvä footer-account.phtml) : logo, liens légaux, tricolore. */
export function AccountFooter() {
  return (
    <footer className="bg-shell text-white">
      <div className="flex flex-col gap-4 px-4 py-4 md:px-6 lg:flex-row lg:items-center lg:gap-7">
        <Logo className="self-start lg:self-auto" />
        <span className="hidden h-6 w-px shrink-0 bg-white lg:block" aria-hidden="true" />
        <LegalList links={ACCOUNT_LEGAL} />
        <div className="flex items-center gap-4 lg:ms-auto">
          <Tricolore />
          <p className="text-[13px] leading-[18px]">Espace Client MYCA © <CurrentYear /></p>
        </div>
      </div>
    </footer>
  );
}
