"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown, Menu, X } from "lucide-react"
import { Dialog, NavigationMenu } from "radix-ui"

import { buttonVariants } from "@/components/forma-ui/button"

export type MegaMenuLink = {
  label: string
  href: string
  description?: string
  icon?: React.ReactNode
}

export type MegaMenuItem =
  | { label: string; href: string }
  | { label: string; groups: { title?: string; links: MegaMenuLink[] }[]; aside?: React.ReactNode }

export type MegaMenuNavbarProps = Omit<React.ComponentProps<"header">, "children"> & {
  brand: React.ReactNode
  items: MegaMenuItem[]
  activeHref?: string
  action?: { label: string; href: string }
  secondaryAction?: { label: string; href: string }
  linkComponent?: React.ElementType
}

const topLinkClass =
  "glass-hover flex h-10 cursor-pointer items-center gap-1 rounded-full px-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-foreground/10 data-[state=open]:bg-foreground/10"

function MenuLink({
  link,
  linkComponent: Link,
}: {
  link: MegaMenuLink
  linkComponent: React.ElementType
}) {
  return (
    <Link
      href={link.href}
      className="glass-hover flex gap-3 rounded-2xl p-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {link.icon && (
        <span className="mt-0.5 shrink-0 [&_svg]:size-5" aria-hidden>
          {link.icon}
        </span>
      )}
      <span>
        <span className="block text-sm leading-6 font-medium">{link.label}</span>
        {link.description && (
          <span className="block text-sm leading-5 text-foreground/80">{link.description}</span>
        )}
      </span>
    </Link>
  )
}

export function MegaMenuNavbar({
  brand,
  items,
  activeHref,
  action,
  secondaryAction,
  linkComponent: Link = "a",
  className,
  ...props
}: MegaMenuNavbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false)

  React.useEffect(() => {
    const desktop = matchMedia("(min-width: 64rem)")
    const close = () => desktop.matches && setMobileOpen(false)
    desktop.addEventListener("change", close)
    return () => desktop.removeEventListener("change", close)
  }, [])

  const actions = (
    <>
      {secondaryAction && (
        <Link
          href={secondaryAction.href}
          className={cn(buttonVariants({ variant: "ghost" }), "h-10 rounded-full px-4")}
        >
          {secondaryAction.label}
        </Link>
      )}
      {action && (
        <Link href={action.href} className={cn(buttonVariants(), "h-10 rounded-full px-4")}>
          {action.label}
        </Link>
      )}
    </>
  )

  return (
    <header
      data-slot="mega-menu-navbar"
      className={cn("sticky top-3 z-40 mx-3 text-foreground", className)}
      {...props}
    >
      <NavigationMenu.Root className="relative mx-auto max-w-6xl" delayDuration={80}>
        <div className="glass flex h-15 items-center gap-6 rounded-full pr-2.5 pl-5">
          <div className="shrink-0">{brand}</div>
          <NavigationMenu.List className="hidden items-center gap-0.5 lg:flex">
            {items.map((item) => (
              <NavigationMenu.Item key={item.label}>
                {"href" in item ? (
                  React.createElement(
                    NavigationMenu.Link,
                    { asChild: true, active: item.href === activeHref },
                    <Link href={item.href} className={topLinkClass}>
                      {item.label}
                    </Link>
                  )
                ) : (
                  <>
                    <NavigationMenu.Trigger className={cn(topLinkClass, "group/trigger")}>
                      {item.label}
                      <ChevronDown
                        aria-hidden
                        className="size-3.5 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180 motion-reduce:transition-none"
                      />
                    </NavigationMenu.Trigger>
                    <NavigationMenu.Content className="absolute top-0 left-0 w-max max-w-[calc(100vw-1.5rem)] duration-200 data-[motion=from-end]:animate-in data-[motion=from-end]:fade-in-0 data-[motion=from-end]:slide-in-from-right-24 data-[motion=from-start]:animate-in data-[motion=from-start]:fade-in-0 data-[motion=from-start]:slide-in-from-left-24 data-[motion=to-end]:animate-out data-[motion=to-end]:fade-out-0 data-[motion=to-end]:slide-out-to-right-24 data-[motion=to-start]:animate-out data-[motion=to-start]:fade-out-0 data-[motion=to-start]:slide-out-to-left-24 motion-reduce:animate-none">
                      <div className="flex gap-2 p-3">
                        {item.groups.map((group, index) => (
                          <div key={group.title ?? index} className="w-68">
                            {group.title && (
                              <p className="px-3 pt-2 pb-1 text-sm text-foreground/75">
                                {group.title}
                              </p>
                            )}
                            <ul>
                              {group.links.map((link) => (
                                <li key={link.href}>
                                  {React.createElement(
                                    NavigationMenu.Link,
                                    { asChild: true, active: link.href === activeHref },
                                    MenuLink({ link, linkComponent: Link })
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        {item.aside && <div className="w-64">{item.aside}</div>}
                      </div>
                    </NavigationMenu.Content>
                  </>
                )}
              </NavigationMenu.Item>
            ))}
          </NavigationMenu.List>
          <div className="ml-auto hidden items-center gap-1 lg:flex">{actions}</div>
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger
              aria-label="Open menu"
              className="glass-hover ml-auto grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
            >
              <Menu className="size-5" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="glass-overlay fixed inset-0 z-50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
              <Dialog.Content
                aria-describedby={undefined}
                onClick={(event) => {
                  if ((event.target as Element).closest("a[href]")) setMobileOpen(false)
                }}
                className="glass glass-strong fixed inset-x-3 top-3 z-50 flex max-h-[calc(100dvh-1.5rem)] origin-top flex-col overflow-hidden rounded-[1.875rem] text-foreground duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
              >
                <div className="flex h-15 shrink-0 items-center justify-between pr-2.5 pl-5">
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  {brand}
                  <Dialog.Close
                    aria-label="Close menu"
                    className="glass-hover grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <X className="size-5" />
                  </Dialog.Close>
                </div>
                <nav aria-label="Main" className="min-h-0 overflow-y-auto px-3 pb-3">
                  <ul>
                    {items.map((item) => (
                      <li key={item.label}>
                        {"href" in item ? (
                          <Link
                            href={item.href}
                            aria-current={item.href === activeHref ? "page" : undefined}
                            className="glass-hover flex h-12 items-center rounded-2xl px-3 font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <details className="group/section">
                            <summary className="glass-hover flex h-12 cursor-pointer list-none items-center justify-between rounded-2xl px-3 font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                              {item.label}
                              <ChevronDown
                                aria-hidden
                                className="size-4 transition-transform group-open/section:rotate-180 motion-reduce:transition-none"
                              />
                            </summary>
                            <ul className="pb-2 pl-1">
                              {item.groups
                                .flatMap((group) => group.links)
                                .map((link) => (
                                  <li key={link.href}>
                                    <MenuLink link={link} linkComponent={Link} />
                                  </li>
                                ))}
                            </ul>
                          </details>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="flex shrink-0 justify-end gap-2 border-t border-foreground/10 p-3 empty:hidden">
                  {actions}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
        <div className="absolute inset-x-0 top-full hidden justify-center pt-2 lg:flex">
          <NavigationMenu.Viewport className="glass glass-strong relative h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) origin-top overflow-hidden rounded-[1.75rem] transition-[width,height] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none motion-reduce:transition-none" />
        </div>
      </NavigationMenu.Root>
    </header>
  )
}
