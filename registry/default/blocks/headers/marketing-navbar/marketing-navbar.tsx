"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown, Menu, X } from "lucide-react"
import { Collapsible, NavigationMenu } from "radix-ui"

export type NavbarLink = {
  label: string
  href: string
  description?: string
  icon?: React.ReactNode
}

export type NavbarGroup = {
  title?: string
  links: NavbarLink[]
}

export type NavbarItem =
  | { label: string; href: string }
  | { label: string; groups: NavbarGroup[]; featured?: React.ReactNode }

const variants = {
  glass: { bar: "glass h-14 rounded-full pr-2 pl-5", panel: "glass glass-strong rounded-3xl" },
  solid: {
    bar: "h-16 rounded-2xl border bg-card pr-3 pl-5",
    panel: "rounded-2xl border bg-card shadow-xl",
  },
  plain: { bar: "h-16", panel: "rounded-2xl border bg-popover shadow-xl" },
}

export type MarketingNavbarProps = Omit<React.ComponentProps<"header">, "children"> & {
  brand: React.ReactNode
  items: NavbarItem[]
  activeHref?: string
  actions?: React.ReactNode
  mobileActions?: React.ReactNode
  variant?: keyof typeof variants
  linkComponent?: React.ElementType
  onNavigate?: (link: { label: string; href: string }, event: React.MouseEvent) => void
}

const focusClass =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

const topClass = cn(
  "flex h-10 cursor-pointer items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors hover:bg-foreground/8 data-[state=open]:bg-foreground/8 aria-[current=page]:bg-foreground/8",
  focusClass
)

function LinkContent({ link }: { link: NavbarLink }) {
  return (
    <>
      {link.icon && (
        <span aria-hidden className="mt-0.5 shrink-0 text-primary [&_svg]:size-5">
          {link.icon}
        </span>
      )}
      <span className="min-w-0">
        <span className="block text-sm leading-6 font-medium">{link.label}</span>
        {link.description && (
          <span className="block text-sm leading-5 text-pretty text-muted-foreground">
            {link.description}
          </span>
        )}
      </span>
    </>
  )
}

export function MarketingNavbar({
  brand,
  items,
  activeHref,
  actions,
  mobileActions,
  variant = "glass",
  linkComponent: Link = "a",
  onNavigate,
  className,
  ...props
}: MarketingNavbarProps) {
  const [open, setOpen] = React.useState(false)
  const [menu, setMenu] = React.useState("")
  const toggle = React.useRef<HTMLButtonElement>(null)
  const panelId = React.useId()
  const styles = variants[variant]

  const linkProps = (link: { label: string; href: string }) => ({
    href: link.href,
    "aria-current": link.href === activeHref ? ("page" as const) : undefined,
    onClick: (event: React.MouseEvent) => {
      setOpen(false)
      setMenu("")
      onNavigate?.({ label: link.label, href: link.href }, event)
    },
  })

  return (
    <header
      data-slot="marketing-navbar"
      className={cn("relative w-full text-foreground", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        setOpen(false)
        toggle.current?.focus()
      }}
      {...props}
    >
      <div className={cn("flex items-center gap-4", styles.bar)}>
        <div className="shrink-0">{brand}</div>
        <NavigationMenu.Root
          aria-label="Main"
          value={menu}
          onValueChange={setMenu}
          delayDuration={80}
          className="hidden lg:block"
        >
          <NavigationMenu.List className="flex items-center gap-0.5">
            {items.map((item) =>
              "groups" in item ? (
                <NavigationMenu.Item key={item.label} value={item.label}>
                  <NavigationMenu.Trigger className={cn("group/trigger", topClass)}>
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className="size-4 opacity-70 transition-transform group-data-[state=open]/trigger:rotate-180"
                    />
                  </NavigationMenu.Trigger>
                  <NavigationMenu.Content className="absolute top-full left-0 z-50 w-max pt-4 duration-150 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1 motion-reduce:animate-none">
                    <div className="flex gap-2 rounded-3xl border bg-popover p-3 text-popover-foreground shadow-2xl shadow-black/15">
                      {item.groups.map((group, index) => (
                        <div key={group.title ?? index} className="w-68">
                          {group.title && (
                            <p className="px-3 pt-2 pb-1 text-sm text-muted-foreground">
                              {group.title}
                            </p>
                          )}
                          <ul>
                            {group.links.map((link) => (
                              <li key={link.href}>
                                <Link
                                  {...linkProps(link)}
                                  className={cn(
                                    "flex gap-3 rounded-2xl p-3 transition-colors hover:bg-foreground/6 aria-[current=page]:bg-foreground/6",
                                    focusClass
                                  )}
                                >
                                  <LinkContent link={link} />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {item.featured && <div className="w-64">{item.featured}</div>}
                    </div>
                  </NavigationMenu.Content>
                </NavigationMenu.Item>
              ) : (
                <NavigationMenu.Item key={item.label}>
                  <Link {...linkProps(item)} className={topClass}>
                    {item.label}
                  </Link>
                </NavigationMenu.Item>
              )
            )}
          </NavigationMenu.List>
        </NavigationMenu.Root>
        <div className="ml-auto flex items-center gap-1.5">
          {actions}
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-full hover:bg-foreground/8 lg:hidden",
              focusClass
            )}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <nav
        id={panelId}
        aria-label="Main"
        hidden={!open}
        className={cn(
          "absolute inset-x-0 top-full z-50 mt-2 max-h-[calc(100dvh-6rem)] animate-in overflow-y-auto p-2 duration-200 fade-in-0 slide-in-from-top-2 motion-reduce:animate-none lg:hidden",
          styles.panel
        )}
      >
        <ul>
          {items.map((item) => (
            <li key={item.label}>
              {"groups" in item ? (
                <Collapsible.Root>
                  <Collapsible.Trigger
                    className={cn(
                      "group/trigger flex min-h-12 w-full cursor-pointer items-center justify-between rounded-2xl px-4 font-medium hover:bg-foreground/6",
                      focusClass
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className="size-4 transition-transform group-data-[state=open]/trigger:rotate-180"
                    />
                  </Collapsible.Trigger>
                  <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
                    <ul className="pb-2 pl-1">
                      {item.groups
                        .flatMap((group) => group.links)
                        .map((link) => (
                          <li key={link.href}>
                            <Link
                              {...linkProps(link)}
                              className={cn(
                                "flex gap-3 rounded-2xl px-3 py-2.5 hover:bg-foreground/6",
                                focusClass
                              )}
                            >
                              <LinkContent link={link} />
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </Collapsible.Content>
                </Collapsible.Root>
              ) : (
                <Link
                  {...linkProps(item)}
                  className={cn(
                    "flex min-h-12 items-center rounded-2xl px-4 font-medium hover:bg-foreground/6 aria-[current=page]:bg-foreground/6",
                    focusClass
                  )}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
        {mobileActions && (
          <div className="mt-2 border-t border-foreground/10 p-2 pt-4">{mobileActions}</div>
        )}
      </nav>
    </header>
  )
}
