import Link from "next/link";

/** Logotype MYCA (même construction que le thème Hyvä : M, carré rouge, MYCA® et signature). */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 items-center gap-1.5 p-1 text-white ${className}`}
      aria-label="MYCA, retour à l’accueil"
    >
      <span className="text-[32px] leading-8 font-black" aria-hidden="true">M</span>
      <span className="h-5 w-[22px] rounded-[2px] bg-brand-red" aria-hidden="true" />
      <span className="flex flex-col whitespace-nowrap" aria-hidden="true">
        <span className="font-logo text-2xl leading-6 font-bold">MYCA®</span>
        <span className="text-[7px] leading-[9px] font-semibold tracking-[0.28em]">L’ÉLÉGANCE SPORTIVE</span>
      </span>
    </Link>
  );
}
