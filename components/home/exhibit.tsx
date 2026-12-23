import { cn } from "cn"
import Link from "next/link"

import { DemoStage } from "@/components/component-preview/demo-stage"
import { getRegistryItem, itemHref } from "@/lib/registry"

export function Exhibit({
  name,
  className,
  stageClassName,
}: {
  name: string
  className?: string
  stageClassName?: string
}) {
  const item = getRegistryItem(name)
  if (!item) throw new Error(`Unknown registry item: ${name}`)

  return (
    <section className={cn("flex min-w-0 flex-col", className)}>
      <DemoStage
        item={item}
        className={cn("flex-1 rounded-3xl bg-muted px-4 py-10 sm:px-8", stageClassName)}
      />
      <h3 className="mt-4 text-lg font-semibold">
        <Link href={itemHref(name)} className="underline-offset-4 hover:underline">
          {item.title}
        </Link>
      </h3>
      <p className="mt-1 max-w-[52ch] lg:min-h-12 text-muted-foreground">{item.description}</p>
    </section>
  )
}
