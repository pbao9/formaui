"use client"

import * as React from "react"

import {
  ListGroup,
  ListHeader,
  ListItem,
  ListItems,
  ListProvider,
  type ListItemData,
} from "./list"

const groups = [
  { id: "today", name: "Today", color: "var(--color-coral)" },
  { id: "week", name: "This week", color: "var(--color-marigold)" },
  { id: "later", name: "Later", color: "var(--color-jade)" },
]

type Chore = ListItemData & { minutes: number }

const initialChores: Chore[] = [
  { id: "c1", name: "Water the balcony herbs", group: "today", minutes: 10 },
  { id: "c2", name: "Call the plumber about the kitchen tap", group: "today", minutes: 15 },
  { id: "c3", name: "Book train to Huế", group: "week", minutes: 20 },
  { id: "c4", name: "Return library books", group: "week", minutes: 30 },
  { id: "c5", name: "Sharpen kitchen knives", group: "week", minutes: 25 },
  { id: "c6", name: "Sort winter clothes", group: "later", minutes: 60 },
]

export default function ListDemo() {
  const [chores, setChores] = React.useState(initialChores)

  return (
    <ListProvider
      groups={groups}
      data={chores}
      onDataChange={setChores}
      className="h-auto max-w-xl"
    >
      {(group) => (
        <ListGroup key={group.id} id={group.id} aria-label={group.name}>
          <ListHeader
            name={group.name}
            color={group.color}
            count={chores.filter((chore) => chore.group === group.id).length}
          />
          <ListItems<Chore> id={group.id}>
            {(chore) => (
              <ListItem key={chore.id} id={chore.id} name={chore.name}>
                <p className="min-w-0 flex-1 truncate font-medium">{chore.name}</p>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {chore.minutes} min
                </span>
              </ListItem>
            )}
          </ListItems>
        </ListGroup>
      )}
    </ListProvider>
  )
}
