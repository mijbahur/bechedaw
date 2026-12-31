import Link from "next/link"
import {
  ArrowRight,
  Bot,
  CreditCard,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const trustCues = [
  { label: "Verified sellers", icon: ShieldCheck },
  { label: "Secure payments", icon: CreditCard },
  { label: "Community reviews", icon: Star },
]

export function HomeSearch() {
  return (
    <section
      aria-label="Search listings and AI assistant"
      className="space-y-4"
    >
      <form
        action="/listings"
        method="get"
        className="flex flex-col gap-2 rounded-xl border border-border bg-card p-2 sm:flex-row sm:items-center"
      >
        <Search
          aria-hidden="true"
          className="ml-2 hidden size-5 shrink-0 text-muted-foreground sm:block"
        />
        <label htmlFor="home-search" className="sr-only">
          Search listings
        </label>
        <Input
          id="home-search"
          name="q"
          type="search"
          placeholder="Search phones, furniture, bikes, and more..."
          className="h-11 flex-1 border-0 bg-transparent px-3 text-base shadow-none focus-visible:ring-0 sm:px-1"
        />
        <div className="flex gap-2">
          <Button type="submit" className="h-11 flex-1 px-5 sm:flex-none">
            <Search aria-hidden="true" className="size-4" />
            Search
          </Button>
          <Button
            type="submit"
            variant="outline"
            formAction="/assistant"
            className="h-11 flex-1 px-4 sm:flex-none"
          >
            <Sparkles aria-hidden="true" className="size-4 text-primary" />
            Ask AI
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {trustCues.map(({ label, icon: Icon }) => (
            <span key={label} className="flex items-center gap-1.5">
              <Icon
                aria-hidden="true"
                className="size-4 text-primary"
              />
              {label}
            </span>
          ))}
        </div>
        <Link
          href="/assistant"
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <Bot aria-hidden="true" className="size-4" />
          Need help finding something? Ask Bechedaw Assistant
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </section>
  )
}
