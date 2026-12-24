import Link from "next/link"

import { site } from "@/lib/site"

export function UnreleasedPage({
  title,
  actions,
  children,
}: {
  title: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-5xl font-semibold tracking-tight">{title}</h1>
        {actions}
      </div>
      <p className="mt-4 max-w-[56ch] text-lg leading-8 text-muted-foreground">{children}</p>
      <p className="mt-6 flex flex-wrap gap-6 font-medium text-primary underline underline-offset-4">
        <Link href="/components">Browse components</Link>
        <a href={`${site.github}/issues`}>Suggest one on GitHub</a>
      </p>
    </div>
  )
}
