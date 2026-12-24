import { BlockCatalog } from "@/components/blocks/block-catalog"
import { CopyMarkdownButton } from "@/components/documentation/copy-markdown-button"
import { blockCategories, getBlockCategory, getItemsByCategory } from "@/lib/registry"

const categories = blockCategories.map((category) => ({
  ...category,
  blocks: getItemsByCategory(category.id).map(({ name, title, description }) => ({
    name,
    title,
    description,
  })),
}))

export function BlocksPage({ category }: { category?: string }) {
  const active = category ? getBlockCategory(category) : undefined

  return (
    <div className="mx-auto max-w-6xl px-5 pt-16 pb-16 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-5xl font-semibold tracking-tight">{active?.title ?? "Blocks"}</h1>
        <CopyMarkdownButton
          mdPath={active ? `/md/blocks-${active.id}.md` : "/md/blocks.md"}
          className="mt-1.5"
        />
      </div>
      <p className="mt-4 max-w-[56ch] text-lg text-pretty text-muted-foreground">
        {active?.description ??
          "Whole sections and page frames, ready for your own data. Install one, then swap any part of it."}
      </p>
      <BlockCatalog categories={categories} active={active?.id} />
    </div>
  )
}
