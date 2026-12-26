import Link from "next/link"
import { RefreshCw } from "lucide-react"

export function BrandLogo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Bechedaw.com home"
      className={`inline-flex shrink-0 items-center gap-1.5 text-[15px] font-bold ${
        inverse ? "text-white" : "text-brand-forest dark:text-brand-forest-muted"
      }`}
    >
      <span
        className={`flex size-5 items-center justify-center rounded-[5px] ${
          inverse ? "bg-white text-brand-forest" : "bg-primary text-primary-foreground"
        }`}
      >
        <RefreshCw aria-hidden="true" size={13} strokeWidth={2.5} />
      </span>
      <span>Bechedaw.com</span>
    </Link>
  )
}
