"use client"

import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet"

const outline =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"
const sides = ["right", "left", "top", "bottom"] as const

export default function SheetDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger className={`${outline} capitalize`}>{side}</SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Narrow down the orders in the list.</SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-3 text-sm">
              {["Paid", "Pending", "Refunded"].map((status) => (
                <label key={status} className="flex items-center gap-3">
                  <input type="checkbox" className="size-4 accent-primary" />
                  {status}
                </label>
              ))}
            </SheetBody>
            <SheetFooter>
              <SheetClose className={outline}>Close</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}
