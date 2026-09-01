import { Link } from "wouter";

export const LOGO_URL = "https://recruitapp-hoarpfzu.manus.space/manus-storage/logo_point_media_clean_f2640b12.png";

export function Brand({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Point Media — início">
      <span className={dark ? "rounded-lg bg-white px-2 py-1 shadow-sm" : ""}>
        <img
          src={LOGO_URL}
          alt="Point Media"
          className={compact ? "h-8 w-auto max-w-[100px] object-contain" : "h-9 w-auto max-w-[132px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"}
        />
      </span>
    </Link>
  );
}
