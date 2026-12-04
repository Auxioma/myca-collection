/**
 * Interrupteur (partials/switch.phtml) : case à cocher native présentée en bascule, valeur « 1 » si cochée.
 * Non contrôlé (defaultChecked) : utilisable dans un formulaire serveur ou client.
 */
export function Switch({ name, label, checked, disabled }: { name: string; label: string; checked: boolean; disabled?: boolean }) {
  const id = `partner-switch-${name.replace(/[^a-z0-9]+/gi, "-")}`;
  return (
    <div className="flex min-h-11 items-center gap-3 border-b border-line py-2 last:border-b-0">
      <label htmlFor={id} className="flex-1 text-[13px] leading-[18px] text-fg">{label}</label>
      <span className="relative inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          name={name}
          value="1"
          defaultChecked={checked}
          disabled={disabled}
          className="peer absolute -inset-3 z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <span className="h-5 w-9 rounded-pill bg-gray-300 transition-colors peer-checked:bg-green-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:opacity-50" aria-hidden="true" />
        <span className="pointer-events-none absolute top-0.5 left-0.5 size-4 rounded-pill bg-white shadow transition-transform peer-checked:translate-x-4" aria-hidden="true" />
      </span>
    </div>
  );
}
