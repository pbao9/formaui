import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ComponentPreview } from "@/components/component-preview/component-preview"
import { DemoStage } from "@/components/component-preview/demo-stage"
import { CodeBlock } from "@/components/documentation/code-block"
import { ComponentNavigation } from "@/components/documentation/component-navigation"
import { CopyMarkdownButton } from "@/components/documentation/copy-markdown-button"
import { ItemInstallation } from "@/components/documentation/item-installation"
import { ItemSource } from "@/components/documentation/item-source"
import { mdxComponents } from "@/components/documentation/mdx-components"
import { TableOfContents } from "@/components/navigation/table-of-contents"
import { getRegistryItem } from "@/lib/registry"
import { readDemoSource, readItemSource } from "@/lib/registry/source"
import { source } from "@/lib/source"

type Props = { params: Promise<{ slug?: string[] }> }

export const dynamicParams = false

export const generateStaticParams = () => source.generateParams()

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug)
  if (!page) return {}
  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: page.url },
    openGraph: {
      type: "article",
      title: page.data.title,
      description: page.data.description,
      url: page.url,
    },
  }
}

export default async function DocsPage({ params }: Props) {
  const { slug } = await params
  const page = source.getPage(slug)
  if (!page) notFound()

  const { body: Body, toc } = await page.data.load()
  const item = slug?.[0] === "components" ? getRegistryItem(slug[1]) : undefined
  const [files, demo] = item
    ? await Promise.all([readItemSource(item), readDemoSource(item)])
    : [[], ""]
  const related = page.data.related.flatMap((name) => getRegistryItem(name) ?? [])

  const entries = item
    ? [
        { title: "Installation", url: "#installation", depth: 2 },
        ...toc,
        { title: "Source code", url: "#source-code", depth: 2 },
        ...(related.length ? [{ title: "Related", url: "#related", depth: 2 }] : []),
      ]
    : toc

  const previewHeight = Math.max(page.data.previewHeight + 140, 480)
  const mdPath = item
    ? `/md/${item.name}.md`
    : !slug || slug.length === 0
      ? "/md/docs.md"
      : `/md/${slug.join("-")}.md`

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_10rem] xl:gap-8">
      <article className="min-w-0 pb-16 lg:pt-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{page.data.title}</h1>
          <CopyMarkdownButton mdPath={mdPath} className="mt-1" />
        </div>
        <p className="mt-4 max-w-[60ch] text-lg leading-8 text-pretty text-muted-foreground">
          {page.data.description}
        </p>

        {item && (
          <div className="mt-9">
            <ComponentPreview
              name={item.name}
              title={item.title}
              height={previewHeight}
              inline={
                page.data.inlinePreview && (
                  <DemoStage item={item} className="size-full px-4 pt-20 pb-10" />
                )
              }
              code={<CodeBlock code={demo} className="max-h-160" />}
            />
          </div>
        )}

        <div className="prose-forma mt-10">
          {item && <ItemInstallation item={item} />}
          <Body components={mdxComponents} />
          {item && <ItemSource files={files} related={related} />}
        </div>
        <ComponentNavigation href={page.url} />
      </article>
      <TableOfContents entries={entries} />
    </div>
  )
}
