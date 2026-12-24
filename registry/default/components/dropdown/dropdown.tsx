"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, ChevronDown } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

type DropdownContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
  corner: number
  itemRadius: number
  stroke: boolean
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentId: string
}

const DropdownContext = React.createContext<DropdownContextValue | null>(null)

function useDropdownContext() {
  const context = React.useContext(DropdownContext)
  if (!context) {
    throw new Error("Dropdown parts must be rendered inside Dropdown")
  }
  return context
}

export type DropdownProps = Omit<React.ComponentProps<"div">, "children"> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  corner?: number
  stroke?: boolean
  closeOnOutsideClick?: boolean
  children: React.ReactNode
}

export function Dropdown({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  corner = 20,
  stroke = true,
  closeOnOutsideClick = true,
  className,
  children,
  ...props
}: DropdownProps) {
  const isControlled = controlledOpen !== undefined
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = isControlled ? controlledOpen : internalOpen

  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const contentId = React.useId()

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const toggle = React.useCallback(() => {
    setOpen(!open)
  }, [open, setOpen])

  React.useEffect(() => {
    if (!open || !closeOnOutsideClick) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [open, closeOnOutsideClick, setOpen])

  React.useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, setOpen])

  const clampedCorner = clamp(corner, 0, 26)
  const itemRadius = Math.max(0, clampedCorner - 6)

  const value = React.useMemo<DropdownContextValue>(
    () => ({
      open,
      setOpen,
      toggle,
      corner: clampedCorner,
      itemRadius,
      stroke,
      triggerRef,
      contentId,
    }),
    [open, setOpen, toggle, clampedCorner, itemRadius, stroke, contentId]
  )

  return (
    <DropdownContext.Provider value={value}>
      <div
        ref={rootRef}
        data-slot="dropdown"
        data-state={open ? "open" : "closed"}
        className={cn("relative inline-block", className)}
        {...props}
      >
        {children}
      </div>
    </DropdownContext.Provider>
  )
}

export type DropdownTriggerProps = React.ComponentProps<"button"> & {
  chevron?: boolean
}

export function DropdownTrigger({
  chevron = true,
  className,
  style,
  children,
  onClick,
  ...props
}: DropdownTriggerProps) {
  const { open, toggle, corner, stroke, triggerRef, contentId } = useDropdownContext()

  return (
    <button
      ref={triggerRef}
      type="button"
      data-slot="dropdown-trigger"
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-controls={contentId}
      style={{ borderRadius: corner, ...style }}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) {
          toggle()
        }
      }}
      className={cn(
        "group relative z-20 inline-flex h-11 cursor-pointer items-center gap-3 bg-card px-3 text-sm font-medium tracking-[-0.01em] text-card-foreground select-none transition-[transform,box-shadow] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
        stroke && "ring-1 ring-border",
        className
      )}
      {...props}
    >
      {children}
      {chevron && (
        <ChevronDown
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className={cn(
            "-ml-0.5 shrink-0 text-card-foreground/35 transition-[rotate,color] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-card-foreground/75 motion-reduce:duration-150",
            open && "rotate-180"
          )}
        />
      )}
    </button>
  )
}

export type DropdownContentProps = Omit<React.ComponentProps<"div">, "children"> & {
  align?: "start" | "end"
  sideOffset?: number
  multiselectable?: boolean
  children: React.ReactNode
}

export function DropdownContent({
  align = "start",
  sideOffset = 10,
  multiselectable,
  role = "listbox",
  className,
  style,
  children,
}: DropdownContentProps) {
  const { open, corner, stroke, contentId } = useDropdownContext()
  const reducedMotion = useReducedMotion()
  const contentRef = React.useRef<HTMLDivElement>(null)

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
    if (!keys.includes(event.key)) return
    const items = Array.from(
      contentRef.current?.querySelectorAll<HTMLButtonElement>(
        "[data-slot='dropdown-item']:not(:disabled)"
      ) ?? []
    )
    if (!items.length) return
    event.preventDefault()
    const currentIndex = items.findIndex((item) => item === document.activeElement)
    if (event.key === "Home") {
      items[0]?.focus()
      return
    }
    if (event.key === "End") {
      items[items.length - 1]?.focus()
      return
    }
    const delta = event.key === "ArrowDown" ? 1 : -1
    const nextIndex =
      currentIndex === -1
        ? delta === 1
          ? 0
          : items.length - 1
        : (currentIndex + delta + items.length) % items.length
    items[nextIndex]?.focus()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={contentRef}
          id={contentId}
          data-slot="dropdown-content"
          role={role}
          aria-multiselectable={multiselectable || undefined}
          onKeyDown={handleKeyDown}
          style={{
            borderRadius: corner,
            top: `calc(100% + ${sideOffset}px)`,
            ...style,
          }}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -10, scaleX: 0.86, scaleY: 0.72 }
          }
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, scaleX: 1, scaleY: 1 }
          }
          exit={
            reducedMotion
              ? { opacity: 0, transition: { duration: 0.12 } }
              : {
                  opacity: 0,
                  y: -8,
                  scaleX: 0.92,
                  scaleY: 0.86,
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
                  mass: 0.9,
                  opacity: { duration: 0.16 },
                }
          }
          className={cn(
            "absolute z-30 min-w-[240px] bg-card p-2 text-card-foreground",
            align === "end" ? "right-0 origin-top-right" : "left-0 origin-top-left",
            stroke && "ring-1 ring-border",
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export type DropdownItemProps = Omit<React.ComponentProps<"button">, "onSelect"> & {
  selected?: boolean
  index?: number
  onSelect?: () => void
  closeOnSelect?: boolean
}

export function DropdownItem({
  selected = false,
  index = 0,
  onSelect,
  closeOnSelect = false,
  role = "option",
  className,
  style,
  children,
  onClick,
  disabled,
  ...props
}: DropdownItemProps) {
  const { itemRadius, setOpen } = useDropdownContext()
  const reducedMotion = useReducedMotion()

  return (
    <motion.button
      type="button"
      data-slot="dropdown-item"
      data-selected={selected || undefined}
      role={role}
      aria-selected={role === "option" ? selected : undefined}
      disabled={disabled}
      style={{ borderRadius: itemRadius, ...style }}
      initial={reducedMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 380,
              damping: 34,
              mass: 0.7,
              delay: 0.04 * index + 0.03,
            }
      }
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !disabled) {
          onSelect?.()
          if (closeOnSelect) {
            setOpen(false)
          }
        }
      }}
      className={cn(
        "flex min-h-12 w-full cursor-pointer items-center gap-3 px-2 text-left text-[13px] text-card-foreground transition-colors duration-150 hover:bg-card-foreground/[0.06] focus-visible:bg-card-foreground/[0.06] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45",
        className
      )}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  )
}

export type DropdownCheckboxProps = {
  checked: boolean
  className?: string
}

export function DropdownCheckbox({ checked, className }: DropdownCheckboxProps) {
  const reducedMotion = useReducedMotion()

  return (
    <span
      data-slot="dropdown-checkbox"
      data-checked={checked || undefined}
      aria-hidden="true"
      className={cn(
        "grid size-[18px] shrink-0 place-items-center rounded-[6px] transition-[background-color,box-shadow] duration-150",
        checked
          ? "bg-card-foreground text-card shadow-[inset_0_0_0_1.5px_var(--card-foreground)]"
          : "bg-transparent text-transparent shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--card-foreground)_22%,transparent)]",
        className
      )}
    >
      <AnimatePresence initial={false}>
        {checked && (
          <motion.span
            initial={reducedMotion ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
            animate={reducedMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0, transition: { duration: 0.1 } }
                : { scale: 0.4, opacity: 0, transition: { duration: 0.12 } }
            }
            transition={
              reducedMotion
                ? { duration: 0.1 }
                : { type: "spring", stiffness: 500, damping: 18, mass: 0.6 }
            }
            className="grid place-items-center"
          >
            <Check size={13} strokeWidth={2.25} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
