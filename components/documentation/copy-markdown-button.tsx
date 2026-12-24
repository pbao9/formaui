"use client"

import * as React from "react"
import { Icon } from "@iconify/react"
import { cn } from "cn"
import { Check, ChevronDown, Copy, ExternalLink, FileText } from "lucide-react"

import { site } from "@/lib/site"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/default/components/dropdown-menu/dropdown-menu"
import { useGlassNotifications } from "@/registry/default/components/glass-notification/glass-notification"
import { useCopyToClipboard } from "@/registry/default/hooks/use-copy-to-clipboard/use-copy-to-clipboard"

type Agent = {
  id: string
  label: string
  icon: string
  darkIcon?: string
  buildUrl?: (prompt: string) => string
  fallbackUrl?: string
}

const agents: Agent[] = [
  {
    id: "claude",
    label: "Claude",
    icon: "selfhst:claude",
    buildUrl: (prompt) => `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: "gpt",
    label: "GPT",
    icon: "selfhst:chatgpt",
    buildUrl: (prompt) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    icon: "selfhst:deepseek",
    fallbackUrl: "https://chat.deepseek.com/",
  },
  {
    id: "grok",
    label: "Grok",
    icon: "selfhst:grok",
    darkIcon: "selfhst:grok-light",
    buildUrl: (prompt) => `https://grok.com/?q=${encodeURIComponent(prompt)}`,
  },
]

function AgentIcon({ icon, darkIcon }: { icon: string; darkIcon?: string }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center" aria-hidden>
      {darkIcon ? (
        <>
          <Icon icon={icon} className="size-4 dark:hidden" />
          <Icon icon={darkIcon} className="hidden size-4 dark:block" />
        </>
      ) : (
        <Icon icon={icon} className="size-4" />
      )}
    </span>
  )
}

export function CopyMarkdownButton({
  mdPath,
  className,
}: {
  mdPath: string
  className?: string
}) {
  const { copied, copy } = useCopyToClipboard()
  const { notify } = useGlassNotifications()
  const [loading, setLoading] = React.useState(false)
  const cache = React.useRef<{ path: string; content: string } | null>(null)

  const absoluteMdUrl = `${site.url}${mdPath}`
  const prompt = `Read ${absoluteMdUrl}, I want to ask questions about it.`

  const handleCopyMarkdown = async () => {
    if (loading) return
    setLoading(true)
    try {
      let markdown = cache.current?.path === mdPath ? cache.current.content : null
      if (markdown === null) {
        const response = await fetch(mdPath)
        if (!response.ok) throw new Error(`Failed to fetch ${mdPath}`)
        markdown = await response.text()
        cache.current = { path: mdPath, content: markdown }
      }
      const succeeded = await copy(markdown)
      notify(
        succeeded
          ? { tone: "success", title: "Copied Markdown to clipboard", duration: 1800 }
          : {
              tone: "error",
              title: "Couldn’t copy",
              description: "The browser blocked clipboard access. Open the Markdown file instead.",
            }
      )
    } catch {
      notify({
        tone: "error",
        title: "Couldn’t load Markdown",
        description: "Try opening the Markdown file directly from the menu.",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleOpenAgent = async (agent: Agent) => {
    if (agent.buildUrl) {
      window.open(agent.buildUrl(prompt), "_blank", "noopener,noreferrer")
      return
    }
    if (agent.fallbackUrl) {
      const succeeded = await copy(prompt)
      if (succeeded) {
        notify({
          tone: "success",
          title: `Prompt copied for ${agent.label}`,
          description: `Paste it into ${agent.label} to start.`,
          duration: 2400,
        })
      }
      window.open(agent.fallbackUrl, "_blank", "noopener,noreferrer")
    }
  }

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center rounded-lg border bg-card text-sm font-medium text-foreground",
        className
      )}
    >
      <button
        type="button"
        onClick={handleCopyMarkdown}
        disabled={loading}
        aria-label="Copy Markdown"
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-l-lg px-3 transition-colors hover:bg-accent active:scale-[0.98] disabled:opacity-60"
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
        ) : (
          <Copy className="size-3.5 text-muted-foreground" aria-hidden />
        )}
        <span>{copied ? "Copied" : "Copy MD"}</span>
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Open in AI agent"
            title="Open in AI agent"
            className="grid h-9 w-8 cursor-pointer place-items-center rounded-r-lg border-l text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:scale-[0.98]"
          >
            <ChevronDown className="size-4" aria-hidden />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuLabel>Open in AI</DropdownMenuLabel>
          {agents.map((agent) => (
            <DropdownMenuItem key={agent.id} onSelect={() => void handleOpenAgent(agent)}>
              <AgentIcon icon={agent.icon} darkIcon={agent.darkIcon} />
              <span>{agent.label}</span>
              <ExternalLink className="ml-auto size-3.5 text-muted-foreground" aria-hidden />
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => window.open(mdPath, "_blank", "noopener,noreferrer")}
          >
            <FileText className="size-4 text-muted-foreground" aria-hidden />
            <span>View Markdown</span>
            <ExternalLink className="ml-auto size-3.5 text-muted-foreground" aria-hidden />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
