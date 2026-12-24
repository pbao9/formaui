"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import {
  Dropdown,
  DropdownCheckbox,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from "@/components/forma-ui/dropdown"

export const ASSIGNEE_ORBS: readonly string[] = [
  "radial-gradient(circle closest-side, #d63cf0 0%, #e351c8 34%, #f07f96 68%, #fbb46e 100%)",
  "radial-gradient(circle closest-side, #3c5df0 0%, #4f7cf0 34%, #5fb0f2 68%, #7fe0f0 100%)",
  "radial-gradient(circle closest-side, #12b5a0 0%, #2fc39a 34%, #7bd88a 68%, #c8ec7a 100%)",
  "radial-gradient(circle closest-side, #ff4f6e 0%, #ff6a78 34%, #ff9a8a 68%, #ffcf9e 100%)",
  "radial-gradient(circle closest-side, #8b3cf0 0%, #a24fe6 34%, #d071c8 68%, #f6a0b8 100%)",
  "radial-gradient(circle closest-side, #2f9bf0 0%, #4cb0ee 34%, #7fd0d8 68%, #b4f0c8 100%)",
  "radial-gradient(circle closest-side, #f05a1c 0%, #f47045 34%, #f7948a 68%, #f9c2c8 100%)",
  "radial-gradient(circle closest-side, #4a3cf0 0%, #6a4fe8 34%, #a874d8 68%, #f0a2c8 100%)",
]

const FACE = 28
const DEFAULT_CORNER = 20
const DEFAULT_OVERLAP = 10

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const quad = (count: number, gutter: number) => {
  const cell = (FACE - gutter) / 2
  const s = cell / FACE
  const a = cell / 2
  const b = FACE - cell / 2
  const m = FACE / 2
  if (count <= 1) return [{ cx: m, cy: m, s: 1 }]
  if (count === 2) return [{ cx: a, cy: m, s }, { cx: b, cy: m, s }]
  if (count === 3) return [{ cx: a, cy: a, s }, { cx: b, cy: a, s }, { cx: a, cy: b, s }]
  return [
    { cx: a, cy: a, s },
    { cx: b, cy: a, s },
    { cx: a, cy: b, s },
    { cx: b, cy: b, s },
  ]
}

export type AssigneeStackMode = "row" | "grid"

export type AssigneeOption = {
  id: string
  name: string
  role?: string
  avatar?: string
  color?: string
  disabled?: boolean
}

export type AssigneePickerProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  assignees: AssigneeOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (ids: string[]) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  corner?: number
  overlap?: number
  stack?: AssigneeStackMode
  stroke?: boolean
  placeholder?: string
  align?: "start" | "end"
  closeOnOutsideClick?: boolean
  contentClassName?: string
}

export function AssigneePicker({
  assignees,
  value,
  defaultValue = [],
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  corner = DEFAULT_CORNER,
  overlap = DEFAULT_OVERLAP,
  stack = "row",
  stroke = true,
  placeholder = "Unassigned",
  align = "start",
  closeOnOutsideClick = true,
  className,
  contentClassName,
  ...props
}: AssigneePickerProps) {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState<string[]>(defaultValue)
  const picked = isControlled ? value : internalValue
  const reducedMotion = useReducedMotion()

  const lap = clamp(overlap, 0, 22)
  const isGrid = stack === "grid"

  const assigneeMap = React.useMemo(() => {
    const map = new Map<string, { option: AssigneeOption; orb: string }>()
    assignees.forEach((option, index) => {
      map.set(option.id, {
        option,
        orb: option.color ?? ASSIGNEE_ORBS[index % ASSIGNEE_ORBS.length],
      })
    })
    return map
  }, [assignees])

  const visiblePicked = React.useMemo(() => {
    const valid = picked.filter((id) => assigneeMap.has(id))
    return isGrid ? valid.slice(0, 4) : valid
  }, [picked, assigneeMap, isGrid])

  const spots = quad(visiblePicked.length, 4 - (lap / 22) * 2)

  const railWidth = !visiblePicked.length
    ? 0
    : isGrid
      ? FACE
      : FACE + (visiblePicked.length - 1) * (FACE - lap)

  const toggle = (id: string) => {
    const next = picked.includes(id)
      ? picked.filter((item) => item !== id)
      : [...picked, id]
    if (!isControlled) {
      setInternalValue(next)
    }
    onValueChange?.(next)
  }

  return (
    <Dropdown
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      corner={corner}
      stroke={stroke}
      closeOnOutsideClick={closeOnOutsideClick}
      className={className}
      {...props}
    >
      <DropdownTrigger className="pl-2 pr-3">
        <span
          data-slot="assignee-picker-rail"
          style={{ width: railWidth, height: FACE }}
          className="relative shrink-0 transition-[width] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150"
        >
          <AnimatePresence initial={false}>
            {visiblePicked.map((id, index) => {
              const entry = assigneeMap.get(id)
              if (!entry) return null
              const spot = isGrid ? spots[Math.min(index, spots.length - 1)] : null
              const tx = spot ? spot.cx - FACE / 2 : index * (FACE - lap)
              const ty = spot ? spot.cy - FACE / 2 : 0
              const sc = spot ? spot.s : 1

              return (
                <motion.span
                  key={id}
                  data-slot="assignee-picker-face"
                  style={{
                    width: FACE,
                    height: FACE,
                    zIndex: visiblePicked.length - index,
                  }}
                  initial={
                    reducedMotion
                      ? { opacity: 0, x: tx, y: ty, scale: sc }
                      : { scale: 0.2 * sc, opacity: 0, x: tx, y: ty - 10, rotate: -22 }
                  }
                  animate={{ scale: sc, opacity: 1, x: tx, y: ty, rotate: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0, transition: { duration: 0.12 } }
                      : {
                          scale: 0.2 * sc,
                          opacity: 0,
                          x: tx,
                          y: ty - 6,
                          rotate: 14,
                          transition: { duration: 0.14, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0.14 }
                      : {
                          type: "spring",
                          stiffness: 500,
                          damping: 18,
                          mass: 0.8,
                          x: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                          y: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                          scale: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                          opacity: { duration: 0.16 },
                        }
                  }
                  className="absolute top-0 left-0 overflow-hidden rounded-full ring-2 ring-card"
                >
                  {entry.option.avatar ? (
                    <img
                      src={entry.option.avatar}
                      alt={entry.option.name}
                      className="block size-full object-cover"
                    />
                  ) : (
                    <span
                      className="block size-full"
                      style={{ background: entry.orb }}
                    />
                  )}
                </motion.span>
              )
            })}
          </AnimatePresence>
        </span>

        {visiblePicked.length === 0 && (
          <span className="-ml-1.5 text-card-foreground">{placeholder}</span>
        )}
      </DropdownTrigger>

      <DropdownContent
        align={align}
        multiselectable
        className={cn("w-[264px]", contentClassName)}
      >
        {assignees.map((person, index) => {
          const isSelected = picked.includes(person.id)
          const orb = person.color ?? ASSIGNEE_ORBS[index % ASSIGNEE_ORBS.length]

          return (
            <DropdownItem
              key={person.id}
              index={index}
              selected={isSelected}
              disabled={person.disabled}
              onSelect={() => toggle(person.id)}
            >
              {person.avatar ? (
                <img
                  src={person.avatar}
                  alt={person.name}
                  className="block size-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="block size-8 shrink-0 rounded-full"
                  style={{ background: orb }}
                />
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[13px] leading-tight text-card-foreground">
                  {person.name}
                </span>
                {person.role && (
                  <span className="truncate text-[11px] leading-tight text-muted-foreground">
                    {person.role}
                  </span>
                )}
              </span>
              <DropdownCheckbox checked={isSelected} />
            </DropdownItem>
          )
        })}
      </DropdownContent>
    </Dropdown>
  )
}
