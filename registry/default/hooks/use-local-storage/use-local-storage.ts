"use client"

import * as React from "react"

const keyListeners = new Map<string, Set<() => void>>()

function emitKeyChange(key: string) {
  const listeners = keyListeners.get(key)
  if (!listeners) return
  for (const listener of listeners) {
    listener()
  }
}

function readRawStorage(key: string): string | null {
  if (typeof window === "undefined") return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function parseStorageValue<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const initialRef = React.useRef(initialValue)

  React.useEffect(() => {
    initialRef.current = initialValue
  }, [initialValue])

  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      let listeners = keyListeners.get(key)
      if (!listeners) {
        listeners = new Set()
        keyListeners.set(key, listeners)
      }
      listeners.add(onStoreChange)

      const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === key) {
          onStoreChange()
        }
      }

      if (typeof window !== "undefined") {
        window.addEventListener("storage", onStorage)
      }

      return () => {
        listeners.delete(onStoreChange)
        if (listeners.size === 0) {
          keyListeners.delete(key)
        }
        if (typeof window !== "undefined") {
          window.removeEventListener("storage", onStorage)
        }
      }
    },
    [key]
  )

  const getSnapshot = React.useCallback(() => readRawStorage(key), [key])
  const getServerSnapshot = React.useCallback(() => null, [])

  const raw = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const value = React.useMemo(
    () => parseStorageValue(raw, initialValue),
    [raw, initialValue]
  )

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      if (typeof window === "undefined") return
      const current = parseStorageValue(readRawStorage(key), initialRef.current)
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved))
      } catch {
        return
      }
      emitKeyChange(key)
    },
    [key]
  )

  const removeValue = React.useCallback(() => {
    if (typeof window === "undefined") return
    try {
      window.localStorage.removeItem(key)
    } catch {
      return
    }
    emitKeyChange(key)
  }, [key])

  return [value, setValue, removeValue] as const
}
