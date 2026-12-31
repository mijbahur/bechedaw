import Link from "next/link"
import { ArrowRight, HeartHandshake, Recycle, ShieldCheck, Sparkles } from "lucide-react"
import { HomeHowItWorks } from "@/components/home/home-how-it-works"
import Reveal from "@/components/ui/reveal"
import { Button } from "@/components/ui/button"

const values = [
  {
    title: "Keep good things moving",
    description:
      "Pre-owned pieces can still be useful, loved, and ready for another home.",
    icon: Recycle,
  },
  {
    title: "Make room for community",
    description:
      "Bechedaw brings buyers and sellers together around the things they value.",
    icon: HeartHandshake,
  },
  {
    title: "Build trust into the experience",
    description:
      "Seller applications and listing moderation help people shop with more confidence.",
    icon: ShieldCheck,
  },
]

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-14 px-4 py-8 sm:px-6 sm:py-12 lg:space-y-20 lg:px-10">
      <Reveal>
        <section className="relative isolate overflow-hidden rounded-[20px] bg-brand-forest px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-16 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-36 size-96 rounded-full border border-white/10 sm:-right-10 sm:size-[30rem]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -top-20 size-72 rounded-full border border-white/10 sm:right-16"
          />
          <div className="relative max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-forest-muted">
              About Bechedaw
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Good things deserve another round.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
              Bechedaw is a community marketplace for pre-owned goods. We make it
              easier to discover useful finds and pass along things that still
              have plenty of life left.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/listings" />}
                className="h-11 rounded-lg bg-white px-5 font-semibold text-brand-forest hover:bg-pale"
              >
                Explore listings <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link href="/register" />}
                className="h-11 rounded-lg border-white/25 bg-transparent px-5 font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                Join the community
              </Button>
            </div>
          </div>
          <Sparkles
            aria-hidden="true"
            className="absolute bottom-8 right-8 hidden size-12 text-brand-forest-muted/70 lg:block"
          />
        </section>
      </Reveal>

      <section aria-labelledby="about-purpose" className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <Reveal>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Why we are here
            </p>
            <h2 id="about-purpose" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              A better next chapter for everyday things.
            </h2>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="text-base leading-7 text-muted-foreground">
            A marketplace should make finding and selling pre-owned items feel
            simple. Bechedaw gives people one place to browse, list, and manage
            their marketplace activity, with seller review and order tools built
            into the experience.
          </p>
        </Reveal>
      </section>

      <section aria-label="What matters to us" className="grid gap-4 md:grid-cols-3">
        {values.map(({ title, description, icon: Icon }, index) => (
          <Reveal key={title} delay={index * 0.07}>
            <article className="h-full rounded-2xl border border-border bg-card p-6 transition-colors duration-200 hover:border-primary/40">
              <span className="grid size-11 place-items-center rounded-xl bg-muted text-primary">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </article>
          </Reveal>
        ))}
      </section>

      <Reveal>
        <HomeHowItWorks />
      </Reveal>

      <Reveal>
        <section className="flex flex-col gap-5 rounded-2xl border border-border bg-muted p-6 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Start with a good find
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Find something useful. Give something a new home.
            </h2>
          </div>
          <Button
            nativeButton={false}
            render={<Link href="/listings" />}
            className="h-11 shrink-0 px-5"
          >
            Browse the marketplace <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </section>
      </Reveal>
    </main>
  )
}
