"use client"

import * as React from "react"

export type HotkeyHandler = (event: KeyboardEvent) => void
export type HotkeyMap = Record<string, HotkeyHandler>

export interface UseHotkeysOptions {
  enabled?: boolean
  ignoreInputs?: boolean
  preventDefault?: boolean
  event?: "keydown" | "keyup"
}

interface ParsedCombo {
  key: string
  ctrl: boolean
  meta: boolean
  alt: boolean
  shift: boolean
  mod: boolean
}

const keyAliases: Record<string, string> = {
  esc: "escape",
  return: "enter",
  space: " ",
  spacebar: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  plus: "+",
}

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tagName = target.tagName
  return (
    target.isContentEditable ||
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT"
  )
}

function parseCombo(combo: string): ParsedCombo {
  const tokens = combo
    .toLowerCase()
    .split("+")
    .map((token) => token.trim())
    .filter(Boolean)

  const parsed: ParsedCombo = {
    key: "",
    ctrl: false,
    meta: false,
    alt: false,
    shift: false,
    mod: false,
  }

  for (const token of tokens) {
    if (token === "mod") {
      parsed.mod = true
    } else if (token === "ctrl" || token === "control") {
      parsed.ctrl = true
    } else if (token === "meta" || token === "cmd" || token === "command") {
      parsed.meta = true
    } else if (token === "alt" || token === "option") {
      parsed.alt = true
    } else if (token === "shift") {
      parsed.shift = true
    } else {
      parsed.key = keyAliases[token] ?? token
    }
  }

  return parsed
}

function matchesCombo(event: KeyboardEvent, combo: ParsedCombo, isApple: boolean): boolean {
  const expectCtrl = combo.ctrl || (combo.mod && !isApple)
  const expectMeta = combo.meta || (combo.mod && isApple)

  if (event.ctrlKey !== expectCtrl) return false
  if (event.metaKey !== expectMeta) return false
  if (event.altKey !== combo.alt) return false
  if (event.shiftKey !== combo.shift) return false

  const pressedKey = event.key.toLowerCase()
  return pressedKey === combo.key
}

export function useHotkeys(bindings: HotkeyMap, options: UseHotkeysOptions = {}) {
  const {
    enabled = true,
    ignoreInputs = true,
    preventDefault = true,
    event: eventType = "keydown",
  } = options

  const bindingsRef = React.useRef(bindings)

  React.useEffect(() => {
    bindingsRef.current = bindings
  }, [bindings])

  React.useEffect(() => {
    if (!enabled) return

    const isApple = isApplePlatform()

    const listener = (event: KeyboardEvent) => {
      if (ignoreInputs && isEditableElement(event.target)) return

      for (const [combo, handler] of Object.entries(bindingsRef.current)) {
        const parsed = parseCombo(combo)
        if (!parsed.key) continue
        if (matchesCombo(event, parsed, isApple)) {
          if (preventDefault) {
            event.preventDefault()
          }
          handler(event)
          return
        }
      }
    }

    window.addEventListener(eventType, listener)
    return () => window.removeEventListener(eventType, listener)
  }, [enabled, ignoreInputs, preventDefault, eventType])
}
