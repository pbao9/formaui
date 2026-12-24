import type { Metadata } from "next"
import Link from "next/link"

import { DemoStage } from "@/components/component-preview/demo-stage"
import { CopyMarkdownButton } from "@/components/documentation/copy-markdown-button"
import { categories, getItemsByCategory, itemHref } from "@/lib/registry"

export const metadata: Metadata = {
  title: "Components",
  description: "Every published Forma UI component, grouped by what it’s for.",
  alternates: { canonical: "/components" },
  openGraph: {
    title: "Components",
    description: "Every published Forma UI component, grouped by what it’s for.",
    url: "/components",
  },
}

export default function ComponentsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-16 pb-16 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-5xl font-semibold tracking-tight">Components</h1>
        <CopyMarkdownButton mdPath="/md/components.md" className="mt-1.5" />
      </div>
      <p className="mt-4 max-w-[56ch] text-lg text-muted-foreground">
        Open one to use the live preview, read the source and copy its install command.
      </p>
      {categories.map((category) => (
        <section key={category.id} id={category.id} className="scroll-mt-20 pt-16">
          <h2 className="text-2xl font-semibold tracking-tight">{category.title}</h2>
          <p className="mt-1.5 text-muted-foreground">{category.description}</p>
          <ul className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {getItemsByCategory(category.id).map((item) => (
              <li key={item.name} className="group relative">
                <div
                  inert
                  className="relative h-56 overflow-hidden rounded-2xl border bg-muted transition-colors [contain:paint] group-hover:border-foreground/30"
                >
                  <DemoStage
                    item={item}
                    className="absolute top-1/2 left-1/2 h-[175%] w-[175%] -translate-1/2 scale-[0.572] p-8"
                  />
                </div>
                <h3 className="mt-3.5 font-semibold">
                  <Link
                    href={itemHref(item.name)}
                    className="after:absolute after:inset-0 after:rounded-2xl"
                  >
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-0.5 text-[0.9375rem] leading-6 text-pretty text-muted-foreground">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
