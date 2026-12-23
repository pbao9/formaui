"use client"

import * as React from "react"
import { cn } from "cn"
import { ExternalLink, Monitor, Moon, RotateCcw, Smartphone, Sun, Tablet } from "lucide-react"
import { motion } from "motion/react"
import { Tabs } from "radix-ui"

import { usePreviewTheme } from "@/components/component-preview/use-preview-theme"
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

const toolButton =
  "glass-hover grid size-9 place-items-center rounded-full text-foreground aria-pressed:bg-foreground/10"

export function ComponentPreview({
  name,
  title,
  height,
  code,
  inline,
  detachedControls = false,
}: {
  name: string
  title: string
  height: number
  code: React.ReactNode
  inline?: React.ReactNode
  detachedControls?: boolean
}) {
  const frame = React.useRef<HTMLIFrameElement>(null)
  const [tab, setTab] = React.useState("preview")
  const [viewport, setViewport] = React.useState<(typeof viewports)[number]["id"]>("desktop")
  const [override, setOverride] = React.useState<"light" | "dark" | null>(null)
  const [run, setRun] = React.useState(0)
  const [measured, setMeasured] = React.useState<{ key: string; height: number } | null>(null)
  const { theme, applyTheme } = usePreviewTheme(frame, override)

  const measurementKey = `${name}-${viewport}-${run}-${height}`
  const effectiveHeight = measured?.key === measurementKey ? measured.height : height

  const handleLoad = React.useCallback(() => {
    applyTheme()
    if (detachedControls) return
    const doc = frame.current?.contentDocument
    if (!doc) return
    const contentHeight = doc.documentElement.scrollHeight
    if (contentHeight > height) {
      setMeasured({ key: measurementKey, height: Math.min(contentHeight, 960) })
    }
  }, [applyTheme, detachedControls, height, measurementKey])

  return (
    <Tabs.Root value={tab} onValueChange={setTab} className="relative">
      <div className={cn(
          "flex justify-between gap-2",
          detachedControls ? "mb-3" : "pointer-events-none absolute inset-x-3 top-3 z-10"
        )}>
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
          style={{ height: effectiveHeight }}
        >
          {inline ? (
            <React.Fragment key={run}>{inline}</React.Fragment>
          ) : (
            <iframe
              key={run}
              ref={frame}
              src={`/preview/${name}`}
              title={`${title} live preview`}
              onLoad={handleLoad}
              className="size-full"
            />
          )}
        </motion.div>
      </Tabs.Content>
      <Tabs.Content value="code" className={cn("[&_figure]:rounded-2xl", !detachedControls && "[&_pre]:pt-18")}>
        {code}
      </Tabs.Content>
    </Tabs.Root>
  )
}
