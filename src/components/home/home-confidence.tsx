import {
  BadgeCheck,
  Bot,
  ClipboardCheck,
  CreditCard,
  Star,
} from "lucide-react"
import { HomeSectionHeading } from "@/components/home/home-section-heading"

const benefits = [
  {
    title: "Verified sellers",
    description: "Approved sellers you can trust.",
    icon: BadgeCheck,
  },
  {
    title: "Moderated listings",
    description: "Every listing is reviewed before it goes live.",
    icon: ClipboardCheck,
  },
  {
    title: "Secure payments",
    description: "Protected checkout with trusted payment partners.",
    icon: CreditCard,
  },
  {
    title: "Community reviews",
    description: "Real feedback from buyers and sellers.",
    icon: Star,
  },
  {
    title: "AI shopping assistant",
    description: "Help finding the right item from real listings.",
    icon: Bot,
  },
]

export function HomeConfidence() {
  return (
    <section aria-labelledby="home-confidence-title" className="space-y-5">
      <HomeSectionHeading
        id="home-confidence-title"
        eyebrow="Why Bechedaw"
        title="Shop secondhand with confidence"
        description="A safer, simpler way to give quality things a second life."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {benefits.map(({ title, description, icon: Icon }) => (
          <div
            key={title}
            className="rounded-[14px] border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-primary">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <h3 className="mt-4 text-sm font-bold">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
