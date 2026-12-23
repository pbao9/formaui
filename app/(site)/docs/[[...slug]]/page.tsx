import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ComponentPreview } from "@/components/component-preview/component-preview"
import { DemoStage } from "@/components/component-preview/demo-stage"
import { CodeBlock } from "@/components/documentation/code-block"
import { ComponentNavigation } from "@/components/documentation/component-navigation"
import { ComponentTabs } from "@/components/documentation/component-tabs"
import { InstallationCommand } from "@/components/documentation/installation-command"
import { mdxComponents } from "@/components/documentation/mdx-components"
import { TableOfContents } from "@/components/navigation/table-of-contents"
import { getRegistryItem, itemHref } from "@/lib/registry"
import { readDemoSource, readItemSource } from "@/lib/registry/source"
import { source } from "@/lib/source"

type Props = { params: Promise<{ slug?: string[] }> }

export const dynamicParams = false

export const generateStaticParams = () => source.generateParams()

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug)
  return { title: page?.data.title, description: page?.data.description }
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

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_10rem] xl:gap-10">
      <article className="min-w-0 pb-16 lg:pt-10">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{page.data.title}</h1>
        <p className="mt-4 max-w-[60ch] text-lg leading-8 text-pretty text-muted-foreground">
          {page.data.description}
        </p>

        {item && (
          <div className="mt-9">
            <ComponentPreview
              name={item.name}
              title={item.title}
              height={page.data.previewHeight}
              inline={
                page.data.inlinePreview && (
                  <DemoStage item={item} className="size-full px-4 pt-20 pb-10" />
                )
              }
              code={<CodeBlock code={demo} className="max-h-136" />}
            />
          </div>
        )}

        <div className="prose-forma mt-10">
          {item && (
            <>
              <h2 id="installation">Installation</h2>
              <InstallationCommand name={item.name} />
              <p>
                The command writes{" "}
                {files.map((file, index) => (
                  <span key={file.title}>
                    {index > 0 && " and "}
                    <code>{file.title}</code>
                  </span>
                ))}{" "}
                and adds what it needs
                {item.dependencies.length > 0 && (
                  <>
                    :{" "}
                    {item.dependencies.map((dependency, index) => (
                      <span key={dependency}>
                        {index > 0 && ", "}
                        <code>{dependency}</code>
                      </span>
                    ))}
                  </>
                )}
                {item.registryDependencies.length > 0 && (
                  <> and shadcn/ui’s {item.registryDependencies.join(" and ")}</>
                )}
                {"css" in item && ", and the glass utilities in your global stylesheet"}. To install
                by hand, copy the source at the end of this page.
              </p>
            </>
          )}
          <Body components={mdxComponents} />
          {item && (
            <>
              <h2 id="source-code">Source code</h2>
              {files.length > 1 ? (
                <ComponentTabs
                  label="Source files"
                  tabs={files.map((file) => ({
                    value: file.title,
                    label: file.title.split("/").at(-1) ?? file.title,
                    content: (
                      <CodeBlock title={file.title} code={file.code} className="max-h-136" />
                    ),
                  }))}
                />
              ) : (
                <CodeBlock
                  title={files[0].title}
                  lang={files[0].title.endsWith(".ts") ? "ts" : "tsx"}
                  code={files[0].code}
                  className="max-h-136"
                />
              )}
            </>
          )}
          {related.length > 0 && (
            <>
              <h2 id="related">Related</h2>
              <ul className="list-none! divide-y border-y pl-0!">
                {related.map((entry) => (
                  <li key={entry.name} className="py-3.5">
                    <Link href={itemHref(entry.name)}>{entry.title}</Link>
                    <span className="block text-base leading-6 text-muted-foreground">
                      {entry.description}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <ComponentNavigation href={page.url} />
      </article>
      <TableOfContents entries={entries} />
    </div>
  )
}
