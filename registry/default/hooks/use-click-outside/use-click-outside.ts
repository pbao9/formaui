"use client"

import * as React from "react"

export type ClickOutsideTarget =
  | React.RefObject<HTMLElement | null>
  | Array<React.RefObject<HTMLElement | null>>

export interface UseClickOutsideOptions {
  enabled?: boolean
  event?: "pointerdown" | "mousedown" | "click"
}

export function useClickOutside(
  target: ClickOutsideTarget,
  handler: (event: PointerEvent | MouseEvent | TouchEvent) => void,
  options: UseClickOutsideOptions = {}
) {
  const { enabled = true, event = "pointerdown" } = options
  const handlerRef = React.useRef(handler)
  const targetRef = React.useRef(target)

  React.useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  React.useEffect(() => {
    targetRef.current = target
  }, [target])

  React.useEffect(() => {
    if (!enabled) return

    const listener = (e: PointerEvent | MouseEvent | TouchEvent) => {
      const node = e.target as Node | null
      if (!node || !node.isConnected) return

      const refs = Array.isArray(targetRef.current)
        ? targetRef.current
        : [targetRef.current]

      const isInside = refs.some((ref) => {
        const el = ref.current
        return el !== null && (el === node || el.contains(node))
      })

      if (!isInside) {
        handlerRef.current(e)
      }
    }

    document.addEventListener(event, listener)
    if (event === "mousedown") {
      document.addEventListener("touchstart", listener)
    }

    return () => {
      document.removeEventListener(event, listener)
      if (event === "mousedown") {
        document.removeEventListener("touchstart", listener)
      }
    }
  }, [enabled, event])
}
