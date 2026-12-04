"use client";

import { PIcon } from "./icons";
import { actionBtn } from "./ui";

/** « Imprimer le bon de commande » : impression navigateur de la page (détail de la commande affiché). */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={actionBtn}>
      <span className="flex items-center gap-2">
        <PIcon name="download" size={16} className="text-accent-text" />
        {label}
      </span>
      <PIcon name="chevron-right" size={16} />
    </button>
  );
}
