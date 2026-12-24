import { Separator } from "./separator"

export default function SeparatorDemo() {
  return (
    <div className="w-full max-w-xs space-y-4 text-sm">
      <p className="font-medium">Sign in to continue</p>
      <Separator />
      <div className="flex h-5 items-center justify-center gap-4">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Blocks</span>
        <Separator orientation="vertical" />
        <span>Templates</span>
      </div>
      <Separator label="or" />
      <p className="text-center text-muted-foreground">Use a passkey</p>
    </div>
  )
}
