import { HomeBanner } from "@/components/home/home-banner"
import { HomeCategories } from "@/components/home/home-categories"
import { HomeConfidence } from "@/components/home/home-confidence"
import { HomeFeaturedListings } from "@/components/home/home-featured-listings"
import { HomeHowItWorks } from "@/components/home/home-how-it-works"
import { HomeSearch } from "@/components/home/home-search"
import Reveal from "@/components/ui/reveal"
import {
  getFeaturedListings,
  getListingCategories,
} from "@/lib/api/listings"

export default async function HomePage() {
  const [categories, featuredListings] = await Promise.all([
    getListingCategories(),
    getFeaturedListings(),
  ])

  return (
    <main className="mx-auto w-full max-w-360 space-y-10 px-4 pb-16 pt-5 sm:px-6 sm:pt-8 lg:px-10">
      <HomeBanner />
      <Reveal delay={0.05}>
        <HomeSearch />
      </Reveal>
      <Reveal delay={0.1}>
        <HomeCategories categories={categories} />
      </Reveal>
      <Reveal delay={0.15}>
        <HomeFeaturedListings listings={featuredListings} />
      </Reveal>
      <Reveal delay={0.1}>
        <HomeHowItWorks />
      </Reveal>
      <Reveal delay={0.15}>
        <HomeConfidence />
      </Reveal>
      {/* Add the next home page sections below. */}
    </main>
  )
}
