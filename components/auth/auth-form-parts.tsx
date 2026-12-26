import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function GoogleButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 w-full justify-center gap-2.5 rounded-lg border-border bg-card font-semibold text-foreground hover:bg-background"
    >
      <span aria-hidden="true" className="text-base font-bold text-primary">
        G
      </span>
      Continue with Google
    </Button>
  )
}

export function AuthDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      or continue with email
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export function AuthSubmitButton({ children }: { children: string }) {
  return (
    <Button
      type="button"
      className="mt-2 h-11 w-full gap-2 rounded-lg px-4 font-semibold hover:bg-primary/90"
    >
      {children}
      <ArrowRight aria-hidden="true" size={16} />
    </Button>
  )
}
