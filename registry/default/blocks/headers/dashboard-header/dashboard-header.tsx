"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowLeft, Menu, Moon, Search, Sun } from "lucide-react"

import { Breadcrumb, type BreadcrumbItem } from "@/components/forma-ui/breadcrumb"
import { UserMenu, type User, type UserMenuAction } from "@/components/forma-ui/user-menu"

const variants = {
  solid: "border-b bg-background",
  glass: "border-b border-foreground/10 bg-background/75 backdrop-blur-xl backdrop-saturate-150",
  floating: "glass top-3! mx-3 mt-3 rounded-2xl",
  plain: "",
}

export type DashboardHeaderProps = Omit<React.ComponentProps<"header">, "children" | "title"> & {
  title?: React.ReactNode
  breadcrumbs?: BreadcrumbItem[]
  linkComponent?: React.ElementType
  onMenuClick?: () => void
  onSearch?: (query: string) => void
  searchPlaceholder?: string
  onThemeToggle?: () => void
  actions?: React.ReactNode
  user?: User
  userActions?: UserMenuAction[]
  variant?: keyof typeof variants
}

export const headerButtonClass =
  "relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground/80 transition-colors hover:bg-foreground/6 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_svg]:size-5"

export function DashboardHeader({
  title,
  breadcrumbs,
  linkComponent,
  onMenuClick,
  onSearch,
  searchPlaceholder = "Search",
  onThemeToggle,
  actions,
  user,
  userActions = [],
  variant = "solid",
  className,
  ...props
}: DashboardHeaderProps) {
  const [searching, setSearching] = React.useState(false)
  const input = React.useRef<HTMLInputElement>(null)
  const opener = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (searching) input.current?.focus()
  }, [searching])

  const closeSearch = () => {
    setSearching(false)
    requestAnimationFrame(() => opener.current?.focus())
  }

  return (
    <header
      data-slot="dashboard-header"
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center gap-1 px-3 text-foreground sm:px-5",
        variants[variant],
        className
      )}
      {...props}
    >
      {onMenuClick && !searching && (
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className={cn(headerButtonClass, "lg:hidden")}
        >
          <Menu />
        </button>
      )}
      <div className={cn("mr-auto min-w-0 px-1.5", searching && "max-md:hidden")}>
        {title && <p className="truncate font-semibold">{title}</p>}
        {breadcrumbs && (
          <>
            <Breadcrumb
              items={breadcrumbs}
              linkComponent={linkComponent}
              className="hidden sm:block"
            />
            {!title && (
              <p className="truncate font-semibold sm:hidden">{breadcrumbs.at(-1)?.label}</p>
            )}
          </>
        )}
      </div>
      {onSearch && (
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            onSearch(input.current?.value.trim() ?? "")
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && searching) closeSearch()
          }}
          className={cn("items-center gap-1 md:flex", searching ? "flex flex-1 md:flex-none" : "hidden")}
        >
          <button
            type="button"
            aria-label="Close search"
            onClick={closeSearch}
            className={cn(headerButtonClass, "md:hidden")}
          >
            <ArrowLeft />
          </button>
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-input bg-card px-3 transition-colors focus-within:border-ring hover:border-foreground/35 md:w-56 xl:w-72">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">{searchPlaceholder}</span>
            <input
              ref={input}
              type="search"
              placeholder={searchPlaceholder}
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
            />
          </label>
        </form>
      )}
      <div className={cn("flex items-center gap-1", searching && "max-md:hidden")}>
        {onSearch && (
          <button
            ref={opener}
            type="button"
            aria-label="Open search"
            onClick={() => setSearching(true)}
            className={cn(headerButtonClass, "md:hidden")}
          >
            <Search />
          </button>
        )}
        {onThemeToggle && (
          <button
            type="button"
            aria-label="Switch between light and dark"
            onClick={onThemeToggle}
            className={headerButtonClass}
          >
            <Moon className="dark:hidden" />
            <Sun className="hidden dark:block" />
          </button>
        )}
        {actions}
        {user && <UserMenu user={user} actions={userActions} className="ml-1.5" />}
      </div>
    </header>
  )
}
