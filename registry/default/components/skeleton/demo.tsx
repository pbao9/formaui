"use client"

import * as React from "react"

import { Skeleton, SkeletonText } from "./skeleton"

export default function SkeletonDemo() {
  const [loading, setLoading] = React.useState(true)

  return (
    <div className="w-full max-w-sm space-y-5">
      <article
        aria-busy={loading}
        className="flex gap-4 rounded-2xl border bg-card p-5 text-card-foreground"
      >
        {loading ? (
          <>
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex-1 space-y-4 pt-1">
              <Skeleton className="h-4 w-2/5" />
              <SkeletonText />
            </div>
          </>
        ) : (
          <>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary font-medium">
              MT
            </span>
            <div className="text-sm leading-6">
              <p className="font-medium">Mai Tran</p>
              <p className="text-muted-foreground">
                The quartet can start at 19:30. We need two power outlets near the stage and a table
                for records.
              </p>
            </div>
          </>
        )}
      </article>
      <button
        type="button"
        onClick={() => setLoading(!loading)}
        className="text-sm font-medium underline underline-offset-4"
      >
        {loading ? "Show the message" : "Show the placeholder"}
      </button>
    </div>
  )
}
