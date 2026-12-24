"use client"

import * as React from "react"
import { cn } from "cn"

import { DashboardShell, type DashboardShellProps } from "@/components/forma-ui/dashboard-shell"
import { KpiCards, type Kpi } from "@/components/forma-ui/kpi-cards"
import type { SidebarFrameProps } from "@/components/forma-ui/sidebar-frame"
import { Glyph, sidebarFocus } from "@/components/forma-ui/sidebar-kit"

type ShellSidebarProps = Pick<
  SidebarFrameProps,
  "brand" | "className" | "collapsed" | "collapsible" | "onCollapsedChange" | "onNavigate"
>

export type DashboardPage = {
  title: string
  description?: string
  actions?: React.ReactNode
  kpis: Kpi[]
  comparison?: string
  storageKey?: string
}

export function DashboardFrame<Props extends ShellSidebarProps>({
  sidebar: Sidebar,
  sidebarProps,
  title,
  description,
  actions,
  kpis,
  comparison,
  children,
  ...props
}: DashboardPage &
  Pick<DashboardShellProps, "variant" | "className" | "children"> & {
    sidebar: React.ComponentType<Props>
    sidebarProps: Props
  }) {
  const { brand, className, onNavigate } = sidebarProps

  return (
    <DashboardShell
      sidebar={({ collapsed, setCollapsed, isDrawer, closeDrawer }) => (
        <Sidebar
          {...sidebarProps}
          collapsed={collapsed}
          collapsible={!isDrawer}
          onCollapsedChange={setCollapsed}
          onNavigate={(item, event) => {
            onNavigate?.(item, event)
            closeDrawer()
          }}
          className={cn(className, isDrawer && "w-full rounded-none border-0")}
        />
      )}
      header={({ openDrawer }) => (
        <div className="flex h-14 shrink-0 items-center gap-2 border-b px-3 lg:hidden">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={openDrawer}
            className={cn(
              "grid size-10 place-items-center rounded-lg hover:bg-foreground/6",
              sidebarFocus
            )}
          >
            <Glyph icon="solar:hamburger-menu-linear" className="size-6" />
          </button>
          <span className="truncate font-semibold">{brand.name}</span>
        </div>
      )}
      {...props}
    >
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {description && (
              <p role="status" className="mt-1 text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {actions}
        </div>
        <KpiCards items={kpis} comparison={comparison} />
        {children}
      </div>
    </DashboardShell>
  )
}

export function DashboardColumns({
  main,
  side,
}: {
  main: React.ReactNode
  side: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5 *:max-w-none">{main}</div>
      <div className="min-w-0 space-y-5 *:max-w-none">{side}</div>
    </div>
  )
}

export function DashboardPanel({
  title,
  detail,
  children,
}: {
  title: string
  detail?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card text-card-foreground">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 py-4">
        <h2 className="font-semibold">{title}</h2>
        {detail && <div className="text-sm text-muted-foreground">{detail}</div>}
      </div>
      {children}
    </section>
  )
}

export function RecordTable({
  label,
  columns,
  rows,
}: {
  label: string
  columns: string[]
  rows: { id: string; cells: React.ReactNode[] }[]
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto border-t focus-visible:-outline-offset-2"
    >
      <table className="w-full text-left text-sm">
        <thead className="bg-foreground/3 text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-3 py-2.5 font-medium whitespace-nowrap first:pl-5 last:pr-5">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row.id}>
              {row.cells.map((cell, index) => (
                <td
                  key={columns[index]}
                  className={cn("px-3 py-3 whitespace-nowrap first:pl-5 last:pr-5", index === 0 && "font-medium")}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const tones = {
  neutral: "bg-foreground/7 text-foreground",
  good: "bg-emerald-500/14 text-emerald-800 dark:text-emerald-200",
  warn: "bg-amber-500/16 text-amber-900 dark:text-amber-200",
  bad: "bg-red-500/14 text-red-800 dark:text-red-200",
  info: "bg-blue-500/14 text-blue-800 dark:text-blue-200",
}

export type StatusTone = keyof typeof tones

export function StatusPill({
  tone = "neutral",
  children,
}: {
  tone?: StatusTone
  children: React.ReactNode
}) {
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  )
}
