"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { Bot, MessageSquarePlus, PackageOpen, Send, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type AssistantListing = {
  id: string
  title: string
  price: number
  image: string | null
  condition: "new" | "like-new" | "used" | "refurbished"
  location: string
  categoryName: string
}
type Message = { role: "user" | "assistant"; content: string; listings?: AssistantListing[]; error?: boolean }
type Conversation = { id: string; title: string; messages: Message[]; updatedAt: number }

const storageKey = "bechedaw-assistant-conversations"
const suggestions = [
  { title: "Find a phone", prompt: "Used iPhone under BDT 30,000 in Dhaka" },
  { title: "Explore a category", prompt: "Show me pre-owned furniture" },
  { title: "Ask a question", prompt: "How does secure payment work?" },
]

function readConversations(value: unknown): Conversation[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is Conversation =>
    typeof item === "object" && item !== null &&
    "id" in item && typeof item.id === "string" &&
    "title" in item && typeof item.title === "string" &&
    "messages" in item && Array.isArray(item.messages) &&
    "updatedAt" in item && typeof item.updatedAt === "number",
  ).slice(0, 20)
}

function loadStoredConversations(): Conversation[] {
  if (typeof window === "undefined") return []
  try {
    const stored = localStorage.getItem(storageKey)
    return stored ? readConversations(JSON.parse(stored)) : []
  } catch {
    localStorage.removeItem(storageKey)
    return []
  }
}

function currentTime() {
  return Date.now()
}

function AssistantListingCard({ listing }: { listing: AssistantListing }) {
  return <article className="flex gap-3 rounded-xl border bg-card p-2.5">
    <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
      {listing.image ? <Image src={listing.image} alt="" fill unoptimized sizes="64px" className="object-cover" /> : <PackageOpen className="absolute inset-0 m-auto size-6 text-muted-foreground" />}
    </div>
    <div className="min-w-0 flex-1 self-center">
      <p className="text-[10px] font-bold uppercase tracking-wide text-primary">{listing.categoryName} · {listing.location}</p>
      <h3 className="truncate text-sm font-semibold">{listing.title}</h3>
      <p className="text-xs font-semibold text-brand-forest">BDT {new Intl.NumberFormat("en-BD").format(listing.price)} · {listing.condition}</p>
    </div>
    <Button size="sm" className="self-center" nativeButton={false} render={<Link href={`/listings/${listing.id}`} />}>View listing</Button>
  </article>
}

export function AssistantChat({
  initialPrompt = "",
}: {
  initialPrompt?: string
}) {
  const [conversations, setConversations] = useState<Conversation[]>(loadStoredConversations)
  const [activeId, setActiveId] = useState<string | null>(() =>
    initialPrompt ? null : (loadStoredConversations()[0]?.id ?? null),
  )
  const [prompt, setPrompt] = useState(initialPrompt)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const messagesEnd = useRef<HTMLDivElement>(null)
  const activeConversation = useMemo(() => conversations.find((item) => item.id === activeId), [activeId, conversations])
  const messages = useMemo(() => activeConversation?.messages ?? [], [activeConversation])

  useEffect(() => {
    if (conversations.length) localStorage.setItem(storageKey, JSON.stringify(conversations))
  }, [conversations])

  useEffect(() => { messagesEnd.current?.scrollIntoView({ behavior: "smooth" }) }, [messages, pending])

  function startNewConversation() {
    setActiveId(null)
    setPrompt("")
    setError("")
  }

  async function sendMessage(rawText: string, retry = false) {
    const text = rawText.trim()
    if (!text || pending) return
    const userMessage: Message = { role: "user", content: text }
    const conversationId = activeId ?? crypto.randomUUID()
    const previous = conversations.find((item) => item.id === conversationId)
    const nextMessages = retry
      ? (previous?.messages ?? []).filter((message) => !message.error)
      : [...(previous?.messages ?? []), userMessage]
    const conversation: Conversation = {
      id: conversationId,
      title: previous?.title ?? (text.length > 34 ? `${text.slice(0, 34)}…` : text),
      messages: nextMessages,
      updatedAt: currentTime(),
    }
    setConversations((current) => [conversation, ...current.filter((item) => item.id !== conversationId)].slice(0, 20))
    setActiveId(conversationId)
    setPrompt("")
    setError("")
    setPending(true)
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-20).map(({ role, content }) => ({ role, content })) }),
      })
      const result: unknown = await response.json()
      if (!response.ok || typeof result !== "object" || result === null || !("data" in result) || typeof result.data !== "object" || result.data === null || !("reply" in result.data) || typeof result.data.reply !== "string" || !("listings" in result.data) || !Array.isArray(result.data.listings)) {
        const message = typeof result === "object" && result !== null && "error" in result && typeof result.error === "object" && result.error !== null && "message" in result.error && typeof result.error.message === "string" ? result.error.message : "The assistant could not reply. Please try again."
        throw new Error(message)
      }
      const assistantMessage: Message = { role: "assistant", content: result.data.reply, listings: result.data.listings as AssistantListing[] }
      setConversations((current) => current.map((item) => item.id === conversationId ? { ...item, messages: [...item.messages, assistantMessage], updatedAt: currentTime() } : item))
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The assistant is unavailable. Please try again."
      setError(message)
      setConversations((current) => current.map((item) => item.id === conversationId ? { ...item, messages: [...item.messages, { role: "assistant", content: message, error: true }], updatedAt: currentTime() } : item))
    } finally {
      setPending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(prompt)
  }

  return <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:py-6">
    <div className="grid min-h-[min(76svh,54rem)] gap-3 md:grid-cols-[13rem_minmax(0,1fr)]">
      <aside className="rounded-xl border bg-card p-3">
        <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="size-4" /></span><span className="text-xs font-semibold">Bechedaw Assistant</span></div>
        <Button className="mt-3 h-8 w-full justify-start text-xs" size="sm" onClick={startNewConversation}><MessageSquarePlus className="size-3.5" />New conversation</Button>
        <p className="mt-4 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Recent conversations</p>
        <nav className="mt-2 space-y-1" aria-label="Recent conversations">
          {conversations.map((conversation) => <button key={conversation.id} type="button" onClick={() => { setActiveId(conversation.id); setError("") }} className={`block w-full truncate rounded-md px-2 py-2 text-left text-[11px] ${activeId === conversation.id ? "bg-primary/10 font-semibold text-primary" : "hover:bg-muted"}`}>{conversation.title}</button>)}
        </nav>
        <div className="mt-5 border-t pt-3"><p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">What I can Fhelp with</p><p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">Find available listings, compare item conditions, or get help with buying, selling, payments, and reviews.</p></div>
      </aside>

      <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border bg-card">
        <header className="flex items-center justify-between bg-pale px-3 py-2.5 sm:px-4"><div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"><Sparkles className="size-3.5" /></span><div><h1 className="text-xs font-semibold">Bechedaw Assistant</h1><p className="text-[9px] text-muted-foreground">Marketplace listings and how-to help</p></div></div><Button variant="outline" size="sm" nativeButton={false} render={<Link href="/about" />} className="h-7 bg-card text-[10px]">Marketplace help</Button></header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3 sm:p-5">
          {!messages.length ? <div className="space-y-3"><div className="rounded-xl bg-muted/60 p-4"><h2 className="text-lg font-bold text-brand-forest">Find your next good thing.</h2><p className="mt-1 text-xs text-muted-foreground">Tell me what you’re looking for, your budget and your location. I’ll look for matches in Bechedaw’s available listings.</p></div><p className="text-[9px] font-semibold uppercase tracking-wide text-primary">Try asking</p><div className="grid gap-2 sm:grid-cols-3">{suggestions.map((suggestion) => <button key={suggestion.title} type="button" onClick={() => void sendMessage(suggestion.prompt)} disabled={pending} className="rounded-lg border p-3 text-left hover:bg-muted"><span className="block text-[10px] font-semibold">{suggestion.title}</span><span className="mt-1 block text-[9px] text-muted-foreground">{suggestion.prompt}</span></button>)}</div></div> : messages.map((message, index) => <article key={`${index}-${message.role}`} className={message.role === "user" ? "ml-auto max-w-[85%] rounded-xl bg-pale px-3 py-2.5 text-xs" : "space-y-2"}>
            {message.role === "user" ? <><p className="text-[9px] font-semibold uppercase text-primary">You</p>{message.content}</> : <><div className="flex items-center gap-2 text-[10px] font-semibold"><span className="grid size-6 place-items-center rounded-md bg-primary text-primary-foreground"><Bot className="size-3.5" /></span>Bechedaw Assistant</div><p className={`text-xs leading-relaxed ${message.error ? "text-destructive" : ""}`}>{message.content}</p>{message.listings?.map((listing) => <AssistantListingCard key={listing.id} listing={listing} />)}</>}</article>
          )}
          {pending && <div className="flex items-center gap-2 rounded-lg bg-muted/60 p-3 text-[10px] text-muted-foreground"><span className="flex gap-1"><i className="size-1.5 animate-pulse rounded-full bg-primary" /><i className="size-1.5 animate-pulse rounded-full bg-primary animation-delay-120" /><i className="size-1.5 animate-pulse rounded-full bg-primary animation-delay-240" /></span>Checking available marketplace listings…</div>}
          {error && !pending && <Button size="sm" variant="outline" onClick={() => { const lastUser = [...messages].reverse().find((item) => item.role === "user"); if (lastUser) void sendMessage(lastUser.content, true) }}>Try again</Button>}
          <div ref={messagesEnd} />
        </div>

        <div className="border-t p-2.5 sm:p-3"><form onSubmit={handleSubmit} className="flex gap-2"><Input value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={1000} placeholder="Ask about listings, categories, or buying and selling…" aria-label="Message Bechedaw Assistant" className="h-9 text-xs" disabled={pending} /><Button type="submit" size="sm" disabled={pending || !prompt.trim()} className="h-9">Send <Send className="size-3" /></Button></form><p className="mt-1.5 px-1 text-[9px] text-muted-foreground">Recommendations use available marketplace listings. Check the listing page for current details.</p></div>
      </section>
    </div>
  </main>
}
