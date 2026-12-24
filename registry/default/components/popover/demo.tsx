import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./popover"

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent">Set dimensions</PopoverTrigger>
      <PopoverContent>
        <p className="font-medium">Dimensions</p>
        <label className="mt-3 flex items-center justify-between gap-3">
          Width <input defaultValue="320" inputMode="numeric" className="h-11 rounded-lg border border-input bg-card px-3 text-base hover:border-foreground/35 focus:border-ring sm:text-sm w-32" />
        </label>
        <label className="mt-2 flex items-center justify-between gap-3">
          Height <input defaultValue="240" inputMode="numeric" className="h-11 rounded-lg border border-input bg-card px-3 text-base hover:border-foreground/35 focus:border-ring sm:text-sm w-32" />
        </label>
        <PopoverClose className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_1px_2px_oklch(0_0_0/0.16)] hover:bg-primary/90 mt-4 w-full">Apply</PopoverClose>
      </PopoverContent>
    </Popover>
  )
}
