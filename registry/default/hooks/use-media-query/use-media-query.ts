"use client"

import * as React from "react"

export function useMediaQuery(query: string, defaultValue = false): boolean {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
      ) {
        return () => {}
      }

      const mediaQueryList = window.matchMedia(query)
      mediaQueryList.addEventListener("change", onStoreChange)

      return () => {
        mediaQueryList.removeEventListener("change", onStoreChange)
      }
    },
    [query]
  )

  const getSnapshot = React.useCallback(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return defaultValue
    }
    return window.matchMedia(query).matches
  }, [query, defaultValue])

  const getServerSnapshot = React.useCallback(() => defaultValue, [defaultValue])

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
