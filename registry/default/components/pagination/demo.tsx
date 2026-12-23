"use client"

import * as React from "react"

import { Pagination } from "./pagination"

const total = 236
const perPage = 20

export default function PaginationDemo() {
  const [page, setPage] = React.useState(5)

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination page={page} pageCount={Math.ceil(total / perPage)} onPageChange={setPage} />
      <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
        Photos {(page - 1) * perPage + 1} to {Math.min(page * perPage, total)} of {total}
      </p>
    </div>
  )
}
