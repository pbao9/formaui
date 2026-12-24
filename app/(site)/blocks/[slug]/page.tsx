import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { BlocksPage } from "@/components/blocks/blocks-page"
import { ComponentPreview } from "@/components/component-preview/component-preview"
import { CodeBlock } from "@/components/documentation/code-block"
import { CopyMarkdownButton } from "@/components/documentation/copy-markdown-button"
import { ItemInstallation } from "@/components/documentation/item-installation"
import { ItemSource } from "@/components/documentation/item-source"
import { mdxComponents } from "@/components/documentation/mdx-components"
import { blockCategories, blocks, getBlockCategory, getRegistryItem } from "@/lib/registry"
import { readDemoSource, readItemSource } from "@/lib/registry/source"
import { blockSource } from "@/lib/source"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = () => [
  ...blockCategories.map(({ id }) => ({ slug: id })),
  ...blocks.map(({ name }) => ({ slug: name })),
]

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = getBlockCategory(slug)
  if (category) {
    const title = `${category.title} blocks`
    return {
      title,
      description: category.description,
      alternates: { canonical: `/blocks/${slug}` },
      openGraph: { title, description: category.description, url: `/blocks/${slug}` },
    }
  }
  const block = getRegistryItem(slug)
  return {
    title: block?.title,
    description: block?.description,
    alternates: { canonical: `/blocks/${slug}` },
    openGraph: { title: block?.title, description: block?.description, url: `/blocks/${slug}` },
  }
}

export default async function BlockPage({ params }: Props) {
  const { slug } = await params
  if (getBlockCategory(slug)) return <BlocksPage category={slug} />

  const block = blocks.find(({ name }) => name === slug)
  const page = blockSource.getPage([slug])
  if (!block || !page) notFound()

  const category = getBlockCategory(block.categories[0])
  const [{ body: Body }, files, demo] = await Promise.all([
    page.data.load(),
    readItemSource(block),
    readDemoSource(block),
  ])
  const related = page.data.related.flatMap((name) => getRegistryItem(name) ?? [])

  return (
    <article className="mx-auto max-w-7xl px-5 pt-12 pb-16 sm:px-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap gap-x-2 text-muted-foreground">
          <li>
            <Link href="/blocks" className="underline-offset-4 hover:underline">
              Blocks
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/blocks/${category?.id}`} className="underline-offset-4 hover:underline">
              {category?.title}
            </Link>
          </li>
        </ol>
      </nav>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{block.title}</h1>
        <CopyMarkdownButton mdPath={`/md/${block.name}.md`} className="mt-1" />
      </div>
      <p className="mt-4 max-w-[60ch] text-lg leading-8 text-pretty text-muted-foreground">
        {block.description}
      </p>
      <div className="mt-9">
        <ComponentPreview
          detachedControls
          name={block.name}
          title={block.title}
          height={page.data.previewHeight}
          code={<CodeBlock code={demo} className="max-h-160" />}
        />
      </div>
      <div className="prose-forma mt-12 max-w-4xl">
        <ItemInstallation item={block} />
        <Body components={mdxComponents} />
        <ItemSource files={files} related={related} />
      </div>
    </article>
  )
}
