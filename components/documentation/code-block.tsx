import { cn } from "cn"
import { codeToHtml } from "shiki"

import { CopyButton } from "@/components/documentation/copy-button"

export function CodeFrame({
  title,
  copyText,
  className,
  children,
}: {
  title?: string
  copyText: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className={cn("relative overflow-hidden rounded-xl border bg-card", className)}>
      {title ? (
        <figcaption className="flex h-11 items-center justify-between border-b pr-1 pl-4 font-mono text-[0.8125rem] text-muted-foreground">
          <span className="truncate">{title}</span>
          <CopyButton text={copyText} label={`Copy ${title}`} />
        </figcaption>
      ) : (
        <CopyButton text={copyText} className="absolute top-1.5 right-1.5 z-10 bg-card" />
      )}
      {children}
    </figure>
  )
}

export const codeScrollClass =
  "overflow-auto font-mono text-[0.8125rem] leading-6 [&_pre]:w-max [&_pre]:min-w-full [&_pre]:p-4 [&_pre]:outline-none"

export async function CodeBlock({
  code,
  lang = "tsx",
  title,
  className,
}: {
  code: string
  lang?: string
  title?: string
  className?: string
}) {
  const html = await codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light-high-contrast", dark: "github-dark" },
    defaultColor: false,
  })

  return (
    <CodeFrame title={title} copyText={code}>
      <div className={cn(codeScrollClass, className)} dangerouslySetInnerHTML={{ __html: html }} />
    </CodeFrame>
  )
}
