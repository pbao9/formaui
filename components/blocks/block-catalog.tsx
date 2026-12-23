"use client"

import * as React from "react"
import { Search } from "lucide-react"
import Link from "next/link"

import { BlockThumbnail } from "@/components/blocks/block-thumbnail"
import { Input } from "@/registry/default/components/input/input"

export type CatalogCategory = {
  id: string
  title: string
  description: string
  blocks: { name: string; title: string; description: string }[]
}

export function BlockCatalog({
  categories,
  active,
}: {
  categories: CatalogCategory[]
  active?: string
}) {
  const [query, setQuery] = React.useState("")
  const needle = query.trim().toLowerCase()
  const results = categories
    .filter((category) => !active || category.id === active)
    .flatMap((category) =>
      category.blocks.filter((block) =>
        `${block.title} ${block.description} ${category.title}`.toLowerCase().includes(needle)
      )
    )

  return (
    <>
      <div className="mt-9 flex flex-col gap-4">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search blocks"
          placeholder="Search blocks"
          leading={<Search aria-hidden />}
          className="max-w-md"
        />
        <nav aria-label="Block categories">
          <ul className="flex flex-wrap gap-1.5">
            {[{ id: undefined, title: "All" }, ...categories].map(({ id, title }) => (
              <li key={title}>
                <Link
                  href={id ? `/blocks/${id}` : "/blocks"}
                  scroll={false}
                  aria-current={id === active ? "page" : undefined}
                  className="flex h-10 items-center rounded-full border bg-card px-4 text-sm font-medium transition-colors hover:border-foreground/35 aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p role="status" className="sr-only">
        {needle && `${results.length} blocks found`}
      </p>
      {results.length === 0 && (
        <p className="mt-10 text-lg text-muted-foreground">
          No block matches “{query}”.{" "}
          <button
            type="button"
            onClick={() => setQuery("")}
            className="cursor-pointer font-medium text-primary underline underline-offset-4"
          >
            Clear the search
          </button>
        </p>
      )}
      <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
        {results.map((block) => (
          <li key={block.name} className="group relative min-w-0">
            <BlockThumbnail name={block.name} />
            <h2 className="mt-3.5 text-lg font-semibold">
              <Link
                href={`/blocks/${block.name}`}
                className="after:absolute after:inset-0 after:rounded-2xl"
              >
                {block.title}
              </Link>
            </h2>
            <p className="mt-0.5 max-w-[56ch] text-pretty text-muted-foreground">
              {block.description}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
