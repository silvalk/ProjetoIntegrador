import { Link } from "wouter";

export const LOGO_URL = "/images/logo-point-media.png";

export function Brand({ dark: escuro = false, compact: compacto = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Point Media — início">
      <span className={escuro ? "rounded-lg bg-white px-2 py-1 shadow-sm" : ""}>
        <img
          src={LOGO_URL}
          alt="Point Media"
          className={compacto ? "h-8 w-auto max-w-[100px] object-contain" : "h-9 w-auto max-w-[132px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"}
        />
      </span>
    </Link>
  );
}
