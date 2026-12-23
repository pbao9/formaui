"use client"

import { Check, Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverTrigger,
} from "@/registry/default/components/glass-popover/glass-popover"

const options = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Match system", icon: Monitor },
]

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()

  return (
    <GlassPopover>
      <GlassPopoverTrigger
        aria-label="Change theme"
        className="glass-hover grid size-10 place-items-center rounded-full"
      >
        <Sun className="size-4.5 dark:hidden" />
        <Moon className="hidden size-4.5 dark:block" />
      </GlassPopoverTrigger>
      <GlassPopoverContent align="end" aria-label="Theme" className="w-48 p-1.5">
        {options.map(({ value, label, icon: Icon }) => (
          <GlassPopoverClose
            key={value}
            aria-pressed={theme === value}
            onClick={() => setTheme(value)}
            className="glass-hover flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm"
          >
            <Icon className="size-4" aria-hidden />
            {label}
            {theme === value && <Check className="ml-auto size-4" aria-hidden />}
          </GlassPopoverClose>
        ))}
      </GlassPopoverContent>
    </GlassPopover>
  )
}
