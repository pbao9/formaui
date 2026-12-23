"use client"

import * as React from "react"
import {
  closestCenter,
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Active,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type Over,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { createPortal } from "react-dom"

type Named = { id: string; name: string }

type SortableContextValue = {
  itemsOf: (groupId: string) => Named[]
  activeId: string | null
  overGroupId: string | null
  overlay: HTMLElement | null
}

const SortableGroupsContext = React.createContext<SortableContextValue | null>(null)

function useSortableGroups() {
  const context = React.useContext(SortableGroupsContext)
  if (!context) throw new Error("Render this inside its provider.")
  return context
}

const groupPrefix = "group:"
const isGroup = (id: string | number) => String(id).startsWith(groupPrefix)

const detectCollisions: CollisionDetection = (args) => {
  const itemsIn = (groupId?: string | number) =>
    args.droppableContainers.filter(
      ({ id, data }) =>
        !isGroup(id) &&
        (groupId === undefined || data.current?.sortable?.containerId === groupId)
    )
  const hit = pointerWithin(args).find(({ id }) => isGroup(id))
  if (hit) {
    const items = itemsIn(hit.id)
    return items.length ? closestCenter({ ...args, droppableContainers: items }) : [hit]
  }
  const emptyGroups = args.droppableContainers.filter(
    ({ id }) => isGroup(id) && !itemsIn(id).length
  )
  return closestCorners({ ...args, droppableContainers: [...itemsIn(), ...emptyGroups] })
}

export type SortableGroupsProps<Item extends Named, Group extends Named> = {
  groups: Group[]
  data: Item[]
  groupOf: (item: Item) => string
  withGroup: (item: Item, groupId: string) => Item
  onDataChange: (data: Item[]) => void
  onMove?: (item: Item, data: Item[]) => void
  children: React.ReactNode
}

export function SortableGroups<Item extends Named, Group extends Named>({
  groups,
  data,
  groupOf,
  withGroup,
  onDataChange,
  onMove,
  children,
}: SortableGroupsProps<Item, Group>) {
  const id = React.useId()
  const dataBeforeDrag = React.useRef<Item[] | null>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [overGroupId, setOverGroupId] = React.useState<string | null>(null)
  const [overlay, setOverlay] = React.useState<HTMLElement | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const itemById = (itemId: string | number) => data.find((item) => item.id === itemId)
  const groupIdOf = (over: Over | null) => {
    if (!over) return null
    if (isGroup(over.id)) return String(over.id).slice(groupPrefix.length)
    const item = itemById(over.id)
    return item ? groupOf(item) : null
  }

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    const item = itemById(active.id)
    const target = groupIdOf(over)
    setOverGroupId(target)
    if (!item || !over || target === null || groupOf(item) === target) return

    const rest = data.filter((entry) => entry.id !== item.id)
    const overIndex = rest.findIndex((entry) => entry.id === over.id)
    const activeRect = active.rect.current.translated
    const below =
      activeRect !== null &&
      activeRect.top + activeRect.height / 2 > over.rect.top + over.rect.height / 2
    const index = overIndex === -1 ? rest.length : overIndex + Number(below)
    onDataChange([...rest.slice(0, index), withGroup(item, target), ...rest.slice(index)])
  }

  const finish = () => {
    dataBeforeDrag.current = null
    setActiveId(null)
    setOverGroupId(null)
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const before = dataBeforeDrag.current
    finish()
    const from = data.findIndex((item) => item.id === active.id)
    const to = data.findIndex((item) => item.id === over?.id)
    const reordered = from !== -1 && to !== -1 && from !== to
    const next = reordered ? arrayMove(data, from, to) : data
    if (reordered) onDataChange(next)
    if (from !== -1 && next !== before) onMove?.(data[from], next)
  }

  const handleDragCancel = () => {
    if (dataBeforeDrag.current && dataBeforeDrag.current !== data) {
      onDataChange(dataBeforeDrag.current)
    }
    finish()
  }

  const nameOf = (active: Active) => itemById(active.id)?.name
  const placeOf = (over: Over | null) =>
    groups.find((group) => group.id === groupIdOf(over))?.name ?? "no group"
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active)}.`,
    onDragOver: ({ active, over }) => `${nameOf(active)} is over ${placeOf(over)}.`,
    onDragEnd: ({ active, over }) => `Dropped ${nameOf(active)} in ${placeOf(over)}.`,
    onDragCancel: ({ active }) => `${nameOf(active)} is back where it was.`,
  }

  return (
    <SortableGroupsContext.Provider
      value={{
        itemsOf: (groupId) => data.filter((item) => groupOf(item) === groupId),
        activeId,
        overGroupId,
        overlay,
      }}
    >
      <DndContext
        id={id}
        sensors={sensors}
        collisionDetection={detectCollisions}
        accessibility={{ announcements }}
        onDragStart={({ active }) => {
          dataBeforeDrag.current = data
          setActiveId(String(active.id))
        }}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        {children}
        {activeId !== null &&
          createPortal(
            <DragOverlay dropAnimation={null}>
              <div ref={setOverlay} />
            </DragOverlay>,
            document.body
          )}
      </DndContext>
    </SortableGroupsContext.Provider>
  )
}

export function useSortableGroup(id: string) {
  const { overGroupId } = useSortableGroups()
  const { setNodeRef } = useDroppable({ id: groupPrefix + id })
  return { ref: setNodeRef, isOver: overGroupId === id }
}

export function SortableItems<Item extends Named>({
  id,
  children,
}: {
  id: string
  children: (item: Item, index: number) => React.ReactNode
}) {
  const items = useSortableGroups().itemsOf(id) as Item[]
  return (
    <SortableContext
      id={groupPrefix + id}
      items={items.map((item) => item.id)}
      strategy={verticalListSortingStrategy}
    >
      {items.map(children)}
    </SortableContext>
  )
}

export function SortableItem({
  id,
  className,
  activeClassName,
  overlayClassName,
  children,
}: {
  id: string
  className?: string
  activeClassName?: string
  overlayClassName?: string
  children: React.ReactNode
}) {
  const { activeId, overlay } = useSortableGroups()
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id })
  const isActive = activeId === id

  return (
    <>
      <div
        ref={setNodeRef}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        className={[className, isActive && activeClassName].filter(Boolean).join(" ")}
        {...attributes}
        {...listeners}
      >
        {children}
      </div>
      {isActive &&
        overlay &&
        createPortal(
          <div className={[className, overlayClassName].filter(Boolean).join(" ")}>{children}</div>,
          overlay
        )}
    </>
  )
}
