"use client"

import dynamic from "next/dynamic"

const AssistantChat = dynamic(
  () => import("@/components/ai/assistant-chat").then((module) => module.AssistantChat),
  {
    ssr: false,
    loading: () => (
      <main className="mx-auto grid min-h-[min(76svh,54rem)] max-w-7xl gap-3 px-4 py-4 sm:px-6 md:grid-cols-[13rem_minmax(0,1fr)] lg:py-6">
        <div className="animate-pulse rounded-xl border bg-card" />
        <div className="animate-pulse rounded-xl border bg-card" />
      </main>
    ),
  },
)

export function AssistantChatClient({
  initialPrompt,
}: {
  initialPrompt?: string
}) {
  return <AssistantChat initialPrompt={initialPrompt} />
}
