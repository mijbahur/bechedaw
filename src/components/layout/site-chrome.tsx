"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/auth/callback"
  const isDashboardPage =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  return (
    <>
      {!isAuthPage && !isDashboardPage && <Navbar />}
      {children}
      {!isAuthPage && !isDashboardPage && <Footer />}
    </>
  )
}
