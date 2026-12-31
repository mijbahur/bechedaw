import type { ReactNode } from "react"

type HomeSectionHeadingProps = {
  id: string
  eyebrow: string
  title: string
  description?: string
  action?: ReactNode
}

export function HomeSectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
}: HomeSectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl"
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  )
}
