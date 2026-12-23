"use client"

import * as React from "react"

import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
  type KanbanItem,
} from "./kanban"

const columns = [
  { id: "planned", name: "Planned", color: "var(--color-marigold)" },
  { id: "printing", name: "On press", color: "var(--color-cobalt)" },
  { id: "shipped", name: "Shipped", color: "var(--color-jade)" },
]

type Job = KanbanItem & { client: string; due: string; avatar: string }

const initialJobs: Job[] = [
  {
    id: "J-118",
    name: "Exhibition posters, 200 copies",
    column: "planned",
    client: "Museum of Forms",
    due: "12 Jan",
    avatar: "thuylinh",
  },
  {
    id: "J-121",
    name: "Tet greeting cards",
    column: "planned",
    client: "Hoa Mai Tea",
    due: "20 Jan",
    avatar: "minhduc",
  },
  {
    id: "J-123",
    name: "Menu reprint",
    column: "planned",
    client: "Bếp Nhà",
    due: "22 Jan",
    avatar: "saralind",
  },
  {
    id: "J-109",
    name: "Annual report, foil cover",
    column: "printing",
    client: "Northwind Rail",
    due: "8 Jan",
    avatar: "jonasw",
  },
  {
    id: "J-114",
    name: "Seed packet labels",
    column: "printing",
    client: "Orchard & Co",
    due: "9 Jan",
    avatar: "nokafor",
  },
  {
    id: "J-097",
    name: "Festival wristbands",
    column: "shipped",
    client: "Harbour Sound",
    due: "2 Jan",
    avatar: "priyar",
  },
]

export default function KanbanDemo() {
  const [jobs, setJobs] = React.useState(initialJobs)

  return (
    <KanbanProvider
      columns={columns}
      data={jobs}
      onDataChange={setJobs}
      className="h-110 max-w-4xl"
    >
      {(column) => (
        <KanbanBoard key={column.id} id={column.id} aria-label={column.name}>
          <KanbanHeader>
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ backgroundColor: column.color }}
            />
            {column.name}
            <span className="ml-auto font-normal text-muted-foreground tabular-nums">
              {jobs.filter((job) => job.column === column.id).length}
            </span>
          </KanbanHeader>
          <KanbanCards<Job> id={column.id}>
            {(job) => (
              <KanbanCard key={job.id} id={job.id} name={job.name}>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium text-pretty">{job.name}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/avatars/${job.avatar}.svg`}
                    alt=""
                    draggable={false}
                    className="size-6 shrink-0 rounded-full"
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {job.client}, due {job.due}
                </p>
              </KanbanCard>
            )}
          </KanbanCards>
        </KanbanBoard>
      )}
    </KanbanProvider>
  )
}
