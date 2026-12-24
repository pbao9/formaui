"use client"

import * as React from "react"
import { cn } from "cn"
import { Dialog } from "radix-ui"

export type DashboardShellState = {
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
  isDrawer: boolean
  openDrawer: () => void
  closeDrawer: () => void
}

type Slot = React.ReactNode | ((state: DashboardShellState) => React.ReactNode)

const variants = {
  classic: { root: "bg-background", sidebar: "", panel: "" },
  inset: {
    root: "bg-muted",
    sidebar: "",
    panel:
      "lg:my-2 lg:mr-2 lg:min-h-[calc(100dvh-1rem)] lg:rounded-2xl lg:border lg:bg-background",
  },
  floating: { root: "bg-background", sidebar: "py-3 pl-3", panel: "" },
  framed: {
    root: "bg-background",
    sidebar: "",
    panel:
      "lg:mt-3 lg:min-h-[calc(100dvh-0.75rem)] lg:rounded-tl-3xl lg:border-t lg:border-l lg:bg-card",
  },
}

export type DashboardShellProps = Omit<React.ComponentProps<"div">, "children"> & {
  sidebar: Slot
  header?: Slot
  mobileNavigation?: Slot
  children: React.ReactNode
  variant?: keyof typeof variants
  width?: "full" | "contained"
  defaultCollapsed?: boolean
  storageKey?: string
  contentId?: string
}

const subscribeToNothing = () => () => {}

function readStored(key: string | undefined) {
  if (!key) return null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStored(key: string | undefined, value: string) {
  if (!key) return
  try {
    localStorage.setItem(key, value)
  } catch {
    return
  }
}

export function DashboardShell({
  sidebar,
  header,
  mobileNavigation,
  children,
  variant = "classic",
  width = "full",
  defaultCollapsed = false,
  storageKey,
  contentId = "content",
  className,
  ...props
}: DashboardShellProps) {
  const [choice, setChoice] = React.useState<boolean | null>(null)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [opener, setOpener] = React.useState<Element | null>(null)
  const stored = React.useSyncExternalStore(
    subscribeToNothing,
    () => readStored(storageKey),
    () => null
  )
  const collapsed = choice ?? (stored === null ? defaultCollapsed : stored === "collapsed")
  const styles = variants[variant]

  React.useEffect(() => {
    if (!drawerOpen) return
    const desktop = matchMedia("(min-width: 64rem)")
    const close = () => setDrawerOpen(false)
    desktop.addEventListener("change", close)
    return () => desktop.removeEventListener("change", close)
  }, [drawerOpen])

  const state: DashboardShellState = {
    collapsed,
    setCollapsed: (next) => {
      setChoice(next)
      writeStored(storageKey, next ? "collapsed" : "expanded")
    },
    isDrawer: false,
    openDrawer: () => {
      setOpener(document.activeElement)
      setDrawerOpen(true)
    },
    closeDrawer: () => setDrawerOpen(false),
  }

  const render = (slot: Slot, isDrawer = false) =>
    typeof slot === "function"
      ? slot(isDrawer ? { ...state, collapsed: false, isDrawer } : state)
      : slot

  return (
    <div
      data-slot="dashboard-shell"
      className={cn("flex min-h-dvh w-full text-foreground", styles.root, className)}
      {...props}
    >
      <a
        href={`#${contentId}`}
        className="sr-only z-50 rounded-lg bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className={cn("sticky top-0 hidden h-dvh shrink-0 lg:block", styles.sidebar)}>
        {render(sidebar)}
      </div>
      <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none lg:hidden" />
          <Dialog.Content
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              if (opener instanceof HTMLElement) opener.focus()
            }}
            className="fixed inset-y-0 left-0 z-50 w-[min(20rem,calc(100vw-3.5rem))] bg-card pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-card-foreground shadow-2xl outline-none duration-250 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left motion-reduce:animate-none lg:hidden"
          >
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            {render(sidebar, true)}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <div className={cn("flex min-w-0 flex-1 flex-col", styles.panel)}>
        {render(header)}
        <main
          id={contentId}
          tabIndex={-1}
          className={cn(
            "w-full flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-8 xl:px-12",
            Boolean(mobileNavigation) &&
              "pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-6 lg:pb-8",
            width === "contained" && "mx-auto max-w-6xl"
          )}
        >
          {children}
        </main>
      </div>
      {mobileNavigation && <div className="md:hidden">{render(mobileNavigation)}</div>}
    </div>
  )
}
