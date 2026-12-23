import * as React from "react"
import { useTheme } from "next-themes"

const subscribeToNothing = () => () => {}

export function usePreviewTheme(
  frame: React.RefObject<HTMLIFrameElement | null>,
  override: "light" | "dark" | null = null
) {
  const { resolvedTheme } = useTheme()
  const hydrated = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
  const theme = override ?? (hydrated ? resolvedTheme : undefined)

  const applyTheme = React.useCallback(() => {
    if (!theme) return
    frame.current?.contentDocument?.documentElement?.classList.toggle("dark", theme === "dark")
  }, [frame, theme])

  React.useEffect(applyTheme, [applyTheme])

  return { theme, applyTheme }
}
