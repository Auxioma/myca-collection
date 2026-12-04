/** Retours sans compte : hors de l'espace client (pas de menu latéral), même gabarit que les pages Hyvä invité. */
export default function GuestReturnsLayout({ children }: { children: React.ReactNode }) {
  return <div className="container-site py-4 md:py-6">{children}</div>;
}
