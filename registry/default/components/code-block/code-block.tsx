"use client"

import * as React from "react"
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers"
import { cn } from "cn"
import { Check, Copy } from "lucide-react"
import { Tabs } from "radix-ui"
import type { BundledLanguage, BundledTheme } from "shiki"

import { Select } from "@/components/forma-ui/select"

export type CodeBlockFile = {
  filename: string
  language: BundledLanguage | "text"
  code: string
  icon?: React.ReactNode
}

type CodeBlockContextValue = {
  files: CodeBlockFile[]
  active: CodeBlockFile
  setActive: (filename: string) => void
}

const CodeBlockContext = React.createContext<CodeBlockContextValue | null>(null)

const notationPattern =
  /[ \t]*(?:\/\/|\/\*|#|<!--|--)\s*\[!code [^\]\n]*\][ \t]*(?:\*\/|-->)?/g

export const stripNotation = (code: string) => code.replace(notationPattern, "")

function useCodeBlock() {
  const context = React.useContext(CodeBlockContext)
  if (!context) throw new Error("Code block parts must be rendered inside CodeBlock.")
  return context
}

export type CodeBlockProps = {
  data: CodeBlockFile[]
  value?: string
  defaultValue?: string
  onValueChange?: (filename: string) => void
  children: React.ReactNode
  className?: string
}

export function CodeBlock({
  data,
  value,
  defaultValue,
  onValueChange,
  children,
  className,
}: CodeBlockProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = value ?? internalValue
  const active = data.find((file) => file.filename === current) ?? data[0]
  if (!active) return null

  const setActive = (filename: string) => {
    setInternalValue(filename)
    onValueChange?.(filename)
  }

  return (
    <CodeBlockContext.Provider value={{ files: data, active, setActive }}>
      <Tabs.Root
        data-slot="code-block"
        value={active.filename}
        onValueChange={setActive}
        className={cn(
          "w-full min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground",
          className
        )}
      >
        {children}
      </Tabs.Root>
    </CodeBlockContext.Provider>
  )
}

export function CodeBlockHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex h-11 items-center gap-1 border-b bg-muted/60 pr-1.5 text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function CodeBlockFiles({ className }: { className?: string }) {
  const { files } = useCodeBlock()
  return (
    <Tabs.List
      aria-label="Files"
      className={cn("flex h-full min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]", className)}
    >
      {files.map((file) => (
        <Tabs.Trigger
          key={file.filename}
          value={file.filename}
          className="flex shrink-0 cursor-pointer items-center gap-2 border-b-2 border-transparent px-4 font-mono text-xs transition-colors hover:text-foreground focus-visible:-outline-offset-2 data-[state=active]:border-primary data-[state=active]:text-foreground [&_svg]:size-3.5"
        >
          {file.icon}
          {file.filename}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  )
}

export function CodeBlockFilename({ className }: { className?: string }) {
  const { active } = useCodeBlock()
  return (
    <span
      className={cn(
        "flex min-w-0 flex-1 items-center gap-2 px-4 font-mono text-xs [&_svg]:size-3.5 [&_svg]:shrink-0",
        className
      )}
    >
      {active.icon}
      <span className="truncate">{active.filename}</span>
    </span>
  )
}

export function CodeBlockSelect({
  getLabel = (file) => file.language,
  className,
}: {
  getLabel?: (file: CodeBlockFile) => string
  className?: string
}) {
  const { files, active, setActive } = useCodeBlock()
  return (
    <Select
      aria-label="File"
      align="end"
      value={active.filename}
      onValueChange={setActive}
      groups={[
        { options: files.map((file) => ({ value: file.filename, label: getLabel(file) })) },
      ]}
      className={cn(
        "h-8 w-auto shrink-0 border-transparent bg-transparent px-2.5 text-xs text-muted-foreground sm:text-xs",
        className
      )}
    />
  )
}

export function CodeBlockCopyButton({
  onCopy,
  onError,
  timeout = 1800,
  className,
}: {
  onCopy?: () => void
  onError?: (error: unknown) => void
  timeout?: number
  className?: string
}) {
  const { active } = useCodeBlock()
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const copied = copiedCode === active.code

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(stripNotation(active.code))
    } catch (error) {
      onError?.(error)
      return
    }
    clearTimeout(timer.current)
    setCopiedCode(active.code)
    timer.current = setTimeout(() => setCopiedCode(null), timeout)
    onCopy?.()
  }

  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy code"}
      onClick={copy}
      className={cn(
        "grid size-8 shrink-0 cursor-pointer place-items-center rounded-md transition-colors hover:bg-accent hover:text-foreground",
        className
      )}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      <span aria-live="polite" className="sr-only">
        {copied && "Copied"}
      </span>
    </button>
  )
}

export type CodeBlockThemes = { light: BundledTheme; dark: BundledTheme }

const defaultThemes: CodeBlockThemes = {
  light: "github-light-high-contrast",
  dark: "github-dark",
}

const notation = { matchAlgorithm: "v3" } as const
const transformers = [
  transformerNotationDiff(notation),
  transformerNotationHighlight(notation),
  transformerNotationWordHighlight(notation),
  transformerNotationFocus(notation),
  transformerNotationErrorLevel(notation),
]

function useHighlightedCode(file: CodeBlockFile, themes: CodeBlockThemes, enabled: boolean) {
  const { code, language } = file
  const { light, dark } = themes
  const key = [language, light, dark, code].join("\n")
  const [result, setResult] = React.useState<{ key: string; html: string } | null>(null)

  React.useEffect(() => {
    if (!enabled) return
    let current = true
    import("shiki")
      .then(({ codeToHtml }) =>
        codeToHtml(code, {
          lang: language,
          themes: { light, dark },
          defaultColor: false,
          transformers,
        })
      )
      .then(
        (html) => {
          if (current) setResult({ key, html })
        },
        (error) => console.error("Could not highlight this code.", error)
      )
    return () => {
      current = false
    }
  }, [code, language, light, dark, key, enabled])

  return enabled && result?.key === key ? result.html : null
}

const codeClass = cn(
  "overflow-auto font-mono text-[0.8125rem] leading-6",
  "[&_pre]:w-max [&_pre]:min-w-full [&_pre]:bg-transparent! [&_pre]:py-4 [&_pre]:outline-none",
  "[&_code]:grid [&_.line]:relative [&_.line]:min-h-6 [&_.line]:px-4",
  "[&_.shiki]:text-(--shiki-light) dark:[&_.shiki]:text-(--shiki-dark)",
  "[&_.shiki_span]:text-(--shiki-light) dark:[&_.shiki_span]:text-(--shiki-dark)"
)

const lineNumberClass = cn(
  "[&_code]:[counter-reset:line] [&_.line]:[counter-increment:line]",
  "[&_.line]:before:mr-5 [&_.line]:before:inline-block [&_.line]:before:w-5",
  "[&_.line]:before:text-right [&_.line]:before:text-muted-foreground [&_.line]:before:select-none",
  "[&_.line]:before:content-[counter(line)]"
)

const notationClass = cn(
  "[&_.line.highlighted]:bg-primary/10",
  "[&_.line.diff.add]:bg-emerald-500/14 [&_.line.diff.remove]:bg-red-500/14",
  "[&_.line.diff]:after:absolute [&_.line.diff]:after:left-1.5",
  "[&_.line.diff.add]:after:content-['+'] [&_.line.diff.remove]:after:content-['-']",
  "[&_.line.warning]:bg-amber-500/16 [&_.line.error]:bg-red-500/14",
  "[&_.highlighted-word]:rounded-sm [&_.highlighted-word]:bg-primary/16 [&_.highlighted-word]:py-0.5",
  "[&_code:has(.focused)_.line]:opacity-45 [&_code:has(.focused)_.line]:transition-opacity",
  "[&_code:has(.focused)_.line.focused]:opacity-100 [&_code:has(.focused):hover_.line]:opacity-100"
)

export function CodeBlockBody({
  lineNumbers = true,
  syntaxHighlighting = true,
  themes = defaultThemes,
  className,
}: {
  lineNumbers?: boolean
  syntaxHighlighting?: boolean
  themes?: CodeBlockThemes
  className?: string
}) {
  const { active } = useCodeBlock()
  const html = useHighlightedCode(active, themes, syntaxHighlighting)

  return (
    <Tabs.Content
      value={active.filename}
      aria-label={active.filename}
      aria-labelledby={undefined}
      className={cn(
        codeClass,
        notationClass,
        lineNumbers && lineNumberClass,
        "focus-visible:-outline-offset-2",
        className
      )}
    >
      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre>
          <code>
            {stripNotation(active.code).split("\n").map((line, index) => (
              <span key={index} className="line">
                {line}
              </span>
            ))}
          </code>
        </pre>
      )}
    </Tabs.Content>
  )
}
