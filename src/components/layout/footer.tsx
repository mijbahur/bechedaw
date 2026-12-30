import { ArrowRight, X } from "lucide-react"
import Link from "next/link"
import { BrandLogo } from "@/components/shared/brand-logo"
import { Button } from "@/components/ui/button"

const exploreLinks = [
  { label: "Home", href: "/" },
  { label: "Browse listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "Bechedaw Assistant", href: "/assistant" },
]

const companyLinks = [
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms", href: "/terms" },
]

export function Footer() {
  return (
    <footer className="bg-brand-forest text-white">
      <div className="mx-auto grid max-w-360 gap-8 px-6 py-10 sm:grid-cols-2 md:px-12 lg:grid-cols-[1.5fr_0.75fr_0.75fr_1.5fr] xl:px-20">
        <div>
          <BrandLogo inverse />
          <p className="mt-3 max-w-xs text-sm leading-6 text-pale">
            Give good things a second life. Buy and sell across Bangladesh.
          </p>
        </div>

        <nav aria-label="Explore">
          <h2 className="text-sm font-bold">Explore</h2>
          <ul className="mt-3 space-y-2">
            {exploreLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-sm text-pale transition-colors hover:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-bold">Bechedaw</h2>
          <ul className="mt-3 space-y-2">
            {companyLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-sm text-pale transition-colors hover:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-pale">Across Bangladesh</p>
          <Link
            href="https://x.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit X"
            className="mt-3 inline-flex size-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X aria-hidden="true" size={17} />
          </Link>
        </div>

        <div>
          <h2 className="text-sm font-bold">Stay in the loop</h2>
          <p className="mt-2 text-sm text-pale">
            Newsletter signup is coming soon.
          </p>
          <div className="mt-3 flex max-w-sm gap-2">
            <label className="sr-only" htmlFor="footer-newsletter-email">
              Email address
            </label>
            <input
              id="footer-newsletter-email"
              type="email"
              placeholder="Your email address"
              disabled
              className="h-10 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-pale/70 disabled:cursor-not-allowed"
            />
            <Button
              type="button"
              disabled
              variant="secondary"
              size="icon"
              aria-label="Newsletter signup coming soon"
              className="size-10 shrink-0 rounded-lg bg-white text-brand-forest disabled:cursor-not-allowed disabled:opacity-70"
            >
              <ArrowRight aria-hidden="true" size={17} />
            </Button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-360 flex-col gap-2 px-6 py-4 text-xs text-brand-forest-muted sm:flex-row sm:items-center sm:justify-between md:px-12 xl:px-20">
          <p>© {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <p>Good things go round.</p>
        </div>
      </div>
    </footer>
  )
}
