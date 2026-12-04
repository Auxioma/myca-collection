import { Icon, type IconName } from "@/components/icon";

/**
 * Icônes des retours absentes du jeu commun (même dessin au trait que components/icon.tsx, inspiré de Lucide) ;
 * les autres noms sont délégués à <Icon>. Décoratives (aria-hidden).
 */
const EXTRA = {
  swap: <><path d="m16 3 4 4-4 4" /><path d="M20 7H4" /><path d="m8 21-4-4 4-4" /><path d="M4 17h16" /></>,
  wrench: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9Z" />,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4m0-4h.01" /></>,
  alert: <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>,
};

export type RmaIconName = keyof typeof EXTRA | "refresh" | IconName;

/** Noms Hyvä servis par une icône commune. */
const ALIASES: Record<string, IconName> = { refresh: "rotate-ccw" };

export function RmaIcon({ name, size = 18, className }: { name: RmaIconName | string; size?: number; className?: string }) {
  if (name in EXTRA) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
        {EXTRA[name as keyof typeof EXTRA]}
      </svg>
    );
  }
  return <Icon name={ALIASES[name] ?? (name as IconName)} size={size} className={className} />;
}
