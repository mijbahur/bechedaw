"use client"

import Link from "next/link"
import { MotionConfig, motion } from "framer-motion"
import { ArrowRight, Repeat2, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const item = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
}

export function HomeBanner() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="home-banner-title"
        className="relative isolate overflow-hidden rounded-[20px] bg-brand-forest text-white"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(8,127,91,0.55),transparent_42%),radial-gradient(circle_at_8%_100%,rgba(245,166,35,0.14),transparent_32%)]" />
          <div className="absolute -right-20 -top-24 size-105 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 left-1/3 size-90 rounded-full border border-white/5" />
          <div
            className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] mask-[linear-gradient(to_bottom,black,transparent)]"
            style={{ backgroundSize: "44px 44px" }}
          />
        </div>

        <div className="relative grid gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-16 lg:py-14">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-2xl"
          >
            <motion.p
              variants={item}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-forest-muted"
            >
              01 / The pre-owned marketplace
            </motion.p>

            <motion.h1
              id="home-banner-title"
              variants={item}
              className="mt-5 text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-[74px]"
            >
              Good things go round
              <span className="text-brand-amber">.</span>
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-xl text-base leading-relaxed text-pale/90 sm:text-[17px]"
            >
              Buy and sell pre-owned items with people nearby. Give quality
              things a second life, safely and simply.
            </motion.p>

            <motion.div
              variants={item}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Button
                nativeButton={false}
                render={<Link href="/listings" />}
                className="h-11 rounded-lg bg-white px-6 font-semibold text-brand-forest hover:bg-pale"
              >
                Browse listings
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/register" />}
                className="h-11 rounded-lg border-white/25 bg-transparent px-6 font-semibold text-white hover:bg-white/10 hover:text-white dark:border-white/25 dark:bg-transparent dark:hover:bg-white/10"
              >
                Start selling
              </Button>
            </motion.div>

            <motion.div
              variants={item}
              className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-pale/80"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck
                  aria-hidden="true"
                  className="size-4 text-brand-forest-muted"
                />
                Verified seller accounts
              </span>
              <span className="flex items-center gap-2">
                <Sparkles
                  aria-hidden="true"
                  className="size-4 text-brand-amber"
                />
                Fresh finds near you
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
            className="relative mx-auto hidden h-80 w-full max-w-sm lg:block"
          >
            <div className="absolute inset-10 rounded-full border border-white/10" />
            <div className="absolute inset-20 rounded-full border border-dashed border-white/15" />
            <div className="absolute left-1/2 top-1/2 flex size-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-3xl border border-white/15 bg-white/10 backdrop-blur-sm">
              <Repeat2 className="size-12 text-brand-forest-muted" />
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-2 top-4 w-56 rounded-2xl border border-white/20 bg-white p-4 text-foreground"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Trusted community</p>
                  <p className="text-xs text-muted-foreground">
                    Verified sellers and clear listings
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.4,
              }}
              className="absolute -right-2 bottom-2 w-60 rounded-2xl border border-white/20 bg-white p-4 text-foreground"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
                  <Sparkles className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Second-life finds</p>
                  <p className="text-xs text-muted-foreground">
                    Quality pre-owned items near you
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}
