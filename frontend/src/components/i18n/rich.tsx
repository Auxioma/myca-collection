import { Fragment } from "react";

/** Texte de dictionnaire avec mise en valeur : « Plus que <b>12 €</b> » → strong. Aucune autre balise interprétée. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(<b>.*?<\/b>)/g).map((part, i) =>
        part.startsWith("<b>") ? <strong key={i}>{part.slice(3, -4)}</strong> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}
