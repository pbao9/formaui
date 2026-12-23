"use client"

import * as React from "react"
import { cn } from "cn"
import { ExternalLink, Monitor, Moon, RotateCcw, Smartphone, Sun, Tablet } from "lucide-react"
import { motion } from "motion/react"
import { useTheme } from "next-themes"
import { Tabs } from "radix-ui"

import { ComponentTabList } from "@/components/documentation/component-tabs"

const viewports = [
  { id: "desktop", label: "Desktop width", width: "100%", icon: Monitor },
  { id: "tablet", label: "Tablet width", width: "768px", icon: Tablet },
  { id: "mobile", label: "Phone width", width: "375px", icon: Smartphone },
] as const

const tabs = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
]

const subscribeToNothing = () => () => {}

const toolButton =
  "glass-hover grid size-9 place-items-center rounded-full text-foreground aria-pressed:bg-foreground/10"

export function ComponentPreview({
  name,
  title,
  height,
  code,
  inline,
}: {
  name: string
  title: string
  height: number
  code: React.ReactNode
  inline?: React.ReactNode
}) {
  const frame = React.useRef<HTMLIFrameElement>(null)
  const { resolvedTheme } = useTheme()
  const [tab, setTab] = React.useState("preview")
  const [viewport, setViewport] = React.useState<(typeof viewports)[number]["id"]>("desktop")
  const [override, setOverride] = React.useState<"light" | "dark" | null>(null)
  const [run, setRun] = React.useState(0)
  const hydrated = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
  const theme = override ?? (hydrated ? resolvedTheme : undefined)

  const applyTheme = React.useCallback(() => {
    if (!theme) return
    frame.current?.contentDocument?.documentElement?.classList.toggle("dark", theme === "dark")
  }, [theme])

  React.useEffect(applyTheme, [applyTheme])

  return (
    <Tabs.Root value={tab} onValueChange={setTab} className="relative">
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex justify-between gap-2">
        <div className="glass pointer-events-auto rounded-full p-1">
          <ComponentTabList tabs={tabs} active={tab} label={`${title} views`} />
        </div>
        {tab === "preview" && (
          <div
            role="toolbar"
            aria-label="Preview controls"
            className="glass pointer-events-auto flex rounded-full p-1"
          >
            {!inline && (
              <>
                <div role="group" aria-label="Viewport" className="hidden md:flex">
                  {viewports.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      aria-label={label}
                      title={label}
                      aria-pressed={viewport === id}
                      onClick={() => setViewport(id)}
                      className={toolButton}
                    >
                      <Icon className="size-4" />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Switch preview between light and dark"
                  title="Switch preview between light and dark"
                  onClick={() => setOverride(theme === "dark" ? "light" : "dark")}
                  className={toolButton}
                >
                  {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </button>
              </>
            )}
            <button
              type="button"
              aria-label="Restart preview"
              title="Restart preview"
              onClick={() => setRun(run + 1)}
              className={toolButton}
            >
              <RotateCcw className="size-4" />
            </button>
            <a
              href={`/preview/${name}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Open preview in a new tab"
              title="Open preview in a new tab"
              className={toolButton}
            >
              <ExternalLink className="size-4" />
            </a>
          </div>
        )}
      </div>
      <Tabs.Content
        forceMount
        value="preview"
        className={cn(
          "flex justify-center overflow-hidden rounded-2xl border bg-muted",
          tab !== "preview" && "hidden"
        )}
      >
        <motion.div
          className="max-w-full bg-background"
          initial={false}
          animate={{ width: viewports.find(({ id }) => id === viewport)?.width }}
          transition={{ type: "spring", stiffness: 260, damping: 32 }}
          style={{ height }}
        >
          {inline ? (
            <React.Fragment key={run}>{inline}</React.Fragment>
          ) : (
            <iframe
              key={run}
              ref={frame}
              src={`/preview/${name}`}
              title={`${title} live preview`}
              onLoad={applyTheme}
              className="size-full"
            />
          )}
        </motion.div>
      </Tabs.Content>
      <Tabs.Content value="code" className="[&_figure]:rounded-2xl [&_pre]:pt-18">
        {code}
      </Tabs.Content>
    </Tabs.Root>
  )
}
