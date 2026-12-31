import { AssistantChatClient } from "@/components/ai/assistant-chat-client"

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const initialPrompt = Array.isArray(params.q) ? params.q[0] : params.q

  return <AssistantChatClient initialPrompt={initialPrompt} />
}
