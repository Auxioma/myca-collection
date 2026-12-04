import { Icon, type IconName } from "@/components/icon";

/**
 * Icône des retours d'après un nom venu de Magento (noms Hyvä), servie par le jeu commun (components/icon.tsx).
 * « refresh » garde ici le tracé rotate-ccw des pages retours.
 */
export type RmaIconName = IconName;

const ALIASES: Record<string, IconName> = { refresh: "rotate-ccw" };

export function RmaIcon({ name, size = 18, className }: { name: RmaIconName | string; size?: number; className?: string }) {
  return <Icon name={ALIASES[name] ?? (name as IconName)} size={size} className={className} />;
}
