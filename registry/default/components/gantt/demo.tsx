"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"

import {
  GanttCreateMarkerTrigger,
  GanttFeatureItem,
  GanttFeatureList,
  GanttFeatureListGroup,
  GanttHeader,
  GanttMarker,
  GanttProvider,
  GanttSidebar,
  GanttSidebarGroup,
  GanttSidebarItem,
  GanttTimeline,
  GanttToday,
  type GanttFeature,
  type GanttRange,
} from "./gantt"

const planned = { id: "planned", name: "Planned", color: "var(--color-marigold)" }
const building = { id: "building", name: "In progress", color: "var(--color-cobalt)" }
const done = { id: "done", name: "Done", color: "var(--color-jade)" }

type Task = GanttFeature & { phase: string }

const daysFromToday = (days: number) => {
  const today = new Date()
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + days)
}

const createTasks = (): Task[] => [
  {
    id: "survey",
    phase: "Site",
    name: "Land survey",
    startAt: daysFromToday(-64),
    endAt: daysFromToday(-46),
    status: done,
  },
  {
    id: "permit",
    phase: "Site",
    name: "Building permit",
    startAt: daysFromToday(-50),
    endAt: daysFromToday(-14),
    status: done,
  },
  {
    id: "ground",
    phase: "Structure",
    name: "Groundwork",
    startAt: daysFromToday(-18),
    endAt: daysFromToday(9),
    status: building,
  },
  {
    id: "frame",
    phase: "Structure",
    name: "Timber frame",
    startAt: daysFromToday(6),
    endAt: daysFromToday(38),
    status: planned,
  },
  {
    id: "roof",
    phase: "Structure",
    name: "Roof and gutters",
    startAt: daysFromToday(34),
    endAt: daysFromToday(56),
    status: planned,
  },
  {
    id: "wiring",
    phase: "Interior",
    name: "Wiring",
    startAt: daysFromToday(44),
    endAt: daysFromToday(63),
    status: planned,
  },
  {
    id: "paint",
    phase: "Interior",
    name: "Plaster and paint",
    startAt: daysFromToday(60),
    endAt: daysFromToday(92),
    status: planned,
  },
]

const phases = ["Site", "Structure", "Interior"]
const ranges: GanttRange[] = ["daily", "monthly", "quarterly"]

export default function GanttDemo() {
  const [tasks, setTasks] = React.useState(createTasks)
  const [range, setRange] = React.useState<GanttRange>("monthly")
  const [markers, setMarkers] = React.useState(() => [
    { id: "inspection", label: "Inspection", date: daysFromToday(30) },
  ])

  return (
    <div className="w-full max-w-5xl min-w-0 space-y-3">
      <div role="group" aria-label="Time scale" className="flex gap-1">
        {ranges.map((option) => (
          <Button
            key={option}
            size="sm"
            variant={option === range ? "secondary" : "ghost"}
            aria-pressed={option === range}
            onClick={() => setRange(option)}
            className="capitalize"
          >
            {option}
          </Button>
        ))}
      </div>
      <GanttProvider
        range={range}
        className="h-120"
        onAddItem={(date) =>
          setTasks((current) => [
            ...current,
            {
              id: crypto.randomUUID(),
              phase: "Interior",
              name: "New task",
              startAt: date,
              endAt: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 13),
              status: planned,
            },
          ])
        }
      >
        <GanttSidebar title="House build">
          {phases.map((phase) => (
            <GanttSidebarGroup key={phase} name={phase}>
              {tasks
                .filter((task) => task.phase === phase)
                .map((task) => (
                  <GanttSidebarItem key={task.id} feature={task} />
                ))}
            </GanttSidebarGroup>
          ))}
        </GanttSidebar>
        <GanttTimeline>
          <GanttHeader />
          <GanttFeatureList>
            {phases.map((phase) => (
              <GanttFeatureListGroup key={phase}>
                {tasks
                  .filter((task) => task.phase === phase)
                  .map((task) => (
                    <GanttFeatureItem
                      key={task.id}
                      {...task}
                      onMove={(id, startAt, endAt) =>
                        setTasks((current) =>
                          current.map((entry) =>
                            entry.id === id ? { ...entry, startAt, endAt } : entry
                          )
                        )
                      }
                    />
                  ))}
              </GanttFeatureListGroup>
            ))}
          </GanttFeatureList>
          {markers.map((marker) => (
            <GanttMarker
              key={marker.id}
              {...marker}
              onRemove={(id) =>
                setMarkers((current) => current.filter((entry) => entry.id !== id))
              }
            />
          ))}
          <GanttToday />
          <GanttCreateMarkerTrigger
            onCreateMarker={(date) =>
              setMarkers((current) => [
                ...current,
                { id: crypto.randomUUID(), label: "Milestone", date },
              ])
            }
          />
        </GanttTimeline>
      </GanttProvider>
    </div>
  )
}
