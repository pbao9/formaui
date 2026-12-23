"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronsUpDown, Plus } from "lucide-react"

import {
  AppSidebar,
  type AppSidebarProps,
  type SidebarSection,
} from "@/components/forma-ui/app-sidebar"
import { Avatar } from "@/components/forma-ui/avatar"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/forma-ui/dropdown-menu"
import { UserMenu, type User, type UserMenuAction } from "@/components/forma-ui/user-menu"

export type Workspace = {
  id: string
  name: string
  detail?: string
  logo?: React.ReactNode
}

export type SidebarProject = {
  name: string
  href: string
  color: string
  badge?: React.ReactNode
}

export type WorkspaceSidebarProps = Omit<AppSidebarProps, "header" | "footer"> & {
  workspaces: Workspace[]
  workspaceId: string
  onWorkspaceChange: (id: string) => void
  onCreateWorkspace?: () => void
  projects?: SidebarProject[]
  projectsLabel?: string
  onCreateProject?: () => void
  user: User
  userActions: UserMenuAction[]
}

const rowClass =
  "flex w-full items-center gap-3 rounded-lg p-1.5 text-left hover:bg-foreground/6 focus-visible:-outline-offset-2"

function WorkspaceMark({ workspace }: { workspace: Workspace }) {
  return (
    <span
      aria-hidden
      className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground [&_svg]:size-4.5"
    >
      {workspace.logo ?? workspace.name.charAt(0)}
    </span>
  )
}

function TwoLines({ title, detail }: { title: string; detail?: string }) {
  return (
    <span className="min-w-0 flex-1 group-data-collapsed/sidebar:hidden">
      <span className="block truncate text-sm leading-5 font-medium">{title}</span>
      {detail && (
        <span className="block truncate text-xs leading-4 text-muted-foreground">{detail}</span>
      )}
    </span>
  )
}

export function WorkspaceSidebar({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  onCreateWorkspace,
  projects = [],
  projectsLabel = "Projects",
  onCreateProject,
  user,
  userActions,
  sections,
  ...props
}: WorkspaceSidebarProps) {
  const workspace = workspaces.find(({ id }) => id === workspaceId) ?? workspaces[0]

  const projectSection: SidebarSection = {
    label: projectsLabel,
    action: onCreateProject && (
      <button
        type="button"
        aria-label={`Add to ${projectsLabel.toLowerCase()}`}
        onClick={onCreateProject}
        className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-foreground/6 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <Plus className="size-4" />
      </button>
    ),
    items: projects.map(({ name, href, color, badge }) => ({
      label: name,
      href,
      badge,
      icon: (
        <span aria-hidden className="grid size-5 shrink-0 place-items-center">
          <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: color }} />
        </span>
      ),
    })),
  }

  return (
    <AppSidebar
      data-slot="workspace-sidebar"
      sections={projects.length || onCreateProject ? [...sections, projectSection] : sections}
      header={
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Workspace: ${workspace.name}. Switch workspace`}
            className={cn(
              rowClass,
              "cursor-pointer focus-visible:outline-2 focus-visible:outline-ring"
            )}
          >
            <WorkspaceMark workspace={workspace} />
            <TwoLines title={workspace.name} detail={workspace.detail} />
            <ChevronsUpDown
              aria-hidden
              className="mr-1 size-4 shrink-0 text-muted-foreground group-data-collapsed/sidebar:hidden"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-60">
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            {workspaces.map((entry) => (
              <DropdownMenuCheckboxItem
                key={entry.id}
                checked={entry.id === workspace.id}
                onCheckedChange={() => onWorkspaceChange(entry.id)}
              >
                <WorkspaceMark workspace={entry} />
                {entry.name}
              </DropdownMenuCheckboxItem>
            ))}
            {onCreateWorkspace && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onCreateWorkspace}>
                  <Plus />
                  New workspace
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      }
      footer={
        <UserMenu
          user={user}
          actions={userActions}
          side="top"
          align="start"
          className={cn(rowClass, "rounded-lg")}
        >
          <Avatar aria-hidden name={user.name} src={user.avatar} size="sm" />
          <TwoLines title={user.name} detail={user.email} />
          <ChevronsUpDown
            aria-hidden
            className="mr-1 size-4 shrink-0 text-muted-foreground group-data-collapsed/sidebar:hidden"
          />
        </UserMenu>
      }
      {...props}
    />
  )
}
