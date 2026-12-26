import { ArrowLeft, BookOpen, Headphones, Leaf, ShoppingBag } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import { BrandLogo } from "@/components/shared/brand-logo"

export function AuthPageShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-svh bg-background lg:grid lg:grid-cols-[0.82fr_1.18fr]">
      <aside className="relative isolate flex min-h-[330px] flex-col overflow-hidden bg-brand-forest px-6 py-6 text-white sm:px-10 lg:min-h-svh lg:px-12 lg:py-9 xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 size-96 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 -right-10 size-72 rounded-full border border-white/10"
        />

        <BrandLogo inverse />

        <div
          aria-hidden="true"
          className="relative mx-auto mt-8 flex h-36 w-full max-w-sm items-center justify-center sm:h-44 lg:mt-16 lg:h-64"
        >
          <div className="absolute size-40 rounded-full bg-primary/20 blur-2xl sm:size-52" />
          <div className="relative grid size-32 rotate-[-6deg] grid-cols-2 gap-3 rounded-3xl border border-white/20 bg-white/10 p-4 backdrop-blur sm:size-44 sm:gap-4 sm:rounded-[2rem] sm:p-5">
            <span className="flex items-center justify-center rounded-2xl bg-white text-brand-forest">
              <ShoppingBag size={26} strokeWidth={1.6} />
            </span>
            <span className="flex items-center justify-center rounded-2xl bg-white/10 text-white">
              <BookOpen size={25} strokeWidth={1.6} />
            </span>
            <span className="flex items-center justify-center rounded-2xl bg-white/10 text-white">
              <Headphones size={25} strokeWidth={1.6} />
            </span>
            <span className="flex items-center justify-center rounded-2xl bg-pale text-brand-forest">
              <Leaf size={25} strokeWidth={1.6} />
            </span>
          </div>
          <span className="absolute right-[12%] bottom-[8%] rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white backdrop-blur">
            Give good things a new home
          </span>
        </div>

        <div className="relative mt-auto pt-5 lg:pt-8">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-brand-forest-muted uppercase">
            The good finds marketplace
          </p>
          <h1 className="max-w-lg text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Good things
            <br />
            go round.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-white/80 sm:text-base">
            Find pre-loved favorites, or give your own good things a second life.
          </p>
        </div>
      </aside>

      <section className="relative flex min-h-[650px] flex-col bg-card px-6 py-6 sm:px-10 lg:min-h-svh lg:px-12 lg:py-8">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to home
        </Link>
        <div className="mx-auto flex w-full max-w-[410px] flex-1 flex-col justify-center py-10">
          {children}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          A marketplace for good things and new beginnings.
        </p>
      </section>
    </main>
  )
}
