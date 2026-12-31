import {
  CreditCard,
  PackageCheck,
  ShoppingBag,
  UserPlus,
} from "lucide-react"
import { HomeSectionHeading } from "@/components/home/home-section-heading"

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Sign up as a buyer or seller and join the Bechedaw community.",
    icon: UserPlus,
  },
  {
    number: "02",
    title: "List or browse",
    description:
      "Sellers list pre-owned items, and buyers discover good finds nearby.",
    icon: ShoppingBag,
  },
  {
    number: "03",
    title: "Pay securely",
    description:
      "Check out through a secure payment and keep your order protected.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Receive and review",
    description:
      "Get your item, mark it delivered, and share your experience.",
    icon: PackageCheck,
  },
]

export function HomeHowItWorks() {
  return (
    <section aria-labelledby="home-how-it-works-title" className="space-y-5">
      <HomeSectionHeading
        id="home-how-it-works-title"
        eyebrow="Simple by design"
        title="How Bechedaw works"
        description="From first hello to happy handover in four easy steps."
      />

      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ number, title, description, icon: Icon }) => (
          <li
            key={number}
            className="group relative overflow-hidden rounded-[14px] border border-border bg-card p-5 transition-colors duration-200 hover:border-primary/40"
          >
            <span
              aria-hidden="true"
              className="absolute right-4 top-3 text-4xl font-bold leading-none text-primary/10 transition-colors group-hover:text-primary/20"
            >
              {number}
            </span>
            <span className="relative flex size-10 items-center justify-center rounded-xl bg-muted text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <h3 className="relative mt-5 text-base font-bold">{title}</h3>
            <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
