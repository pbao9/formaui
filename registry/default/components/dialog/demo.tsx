"use client"

import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"

const outline =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"
const primary =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_1px_2px_oklch(0_0_0/0.16)] hover:bg-primary/90"

export default function DialogDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Dialog>
        <DialogTrigger className={outline}>Edit profile</DialogTrigger>
        <DialogContent>
          <form onSubmit={(event) => event.preventDefault()} className="contents">
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>Your teammates see this name.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <label className="block text-sm font-medium">
                Name
                <input
                  defaultValue="Lan Nguyen"
                  className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-base hover:border-foreground/35 focus:border-ring"
                />
              </label>
            </DialogBody>
            <DialogFooter>
              <DialogClose className={outline}>Cancel</DialogClose>
              <DialogClose className={primary}>Save</DialogClose>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger className={outline}>Long content</DialogTrigger>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>Terms of service</DialogTitle>
            <DialogDescription>The header and footer stay put while the text scrolls.</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-4 text-sm leading-6">
            {Array.from({ length: 12 }, (_, index) => (
              <p key={index}>
                {index + 1}. You keep ownership of what you upload. We store it only to show it
                back to you and the people you invite.
              </p>
            ))}
          </DialogBody>
          <DialogFooter>
            <DialogClose className={primary}>I agree</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger className={outline}>Full screen</DialogTrigger>
        <DialogContent size="full">
          <DialogHeader>
            <DialogTitle>Report preview</DialogTitle>
            <DialogDescription>Fills the window, with a small margin around it.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="h-full min-h-40 rounded-xl border border-dashed" />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  )
}
