import { readFile } from "node:fs/promises"
import path from "node:path"

import {
  blockCategories,
  categories,
  getBlockCategory,
  getItemsByCategory,
  getRegistryItem,
  itemHref,
  registryItems,
} from "@/lib/registry"
import { readDemoSource } from "@/lib/registry/source"
import { site } from "@/lib/site"
import { source } from "@/lib/source"

export const dynamic = "force-static"
export const dynamicParams = false

const guidePages = source.getPages().filter((page) => !page.url.startsWith("/docs/components/"))

const guideSlugFor = (slugs: string[]) => (slugs.length === 0 ? "docs" : slugs.join("-"))

const markdownResponse = (content: string) =>
  new Response(content, { headers: { "Content-Type": "text/markdown; charset=utf-8" } })

const stripFrontmatter = (mdx: string) => mdx.replace(/^---\n[\s\S]*?\n---\n/, "").trim()

const normalizeGuideMdx = (mdx: string) =>
  stripFrontmatter(mdx).replace(
    /<InstallationCommand\s+name="([^"]+)"\s*\/>/g,
    (_, name: string) => `\`\`\`bash\nnpx shadcn@latest add ${site.url}/r/${name}.json\n\`\`\``
  )

export const generateStaticParams = () => [
  ...registryItems.map((item) => ({ file: `${item.name}.md` })),
  ...guidePages.map((page) => ({ file: `${guideSlugFor(page.slugs)}.md` })),
  { file: "components.md" },
  { file: "blocks.md" },
  ...blockCategories.map((category) => ({ file: `blocks-${category.id}.md` })),
  { file: "templates.md" },
]

function buildComponentsCatalogMarkdown() {
  const lines: string[] = [
    "# Components",
    "",
    "Every published Forma UI component and hook, grouped by category.",
    "",
    `- Website: ${site.url}/components`,
    `- Registry Index: ${site.url}/r/registry.json`,
    "",
  ]
  for (const category of categories) {
    const items = getItemsByCategory(category.id)
    if (items.length === 0) continue
    lines.push(`## ${category.title}`, "", category.description, "")
    for (const item of items) {
      lines.push(
        `- [${item.title}](${site.url}${itemHref(item.name)}): ${item.description} (\`npx shadcn@latest add ${site.url}/r/${item.name}.json\`)`
      )
    }
    lines.push("")
  }
  return lines.join("\n")
}

function buildBlocksCatalogMarkdown(categoryId?: string) {
  const active = categoryId ? getBlockCategory(categoryId) : undefined
  const selected = active ? [active] : blockCategories
  const lines: string[] = [
    `# ${active ? `${active.title} Blocks` : "Blocks"}`,
    "",
    active?.description ??
      "Whole sections and page frames, ready for your own data. Install one, then swap any part of it.",
    "",
    `- Website: ${site.url}${active ? `/blocks/${active.id}` : "/blocks"}`,
    `- Registry Index: ${site.url}/r/registry.json`,
    "",
  ]
  for (const category of selected) {
    const items = getItemsByCategory(category.id)
    if (items.length === 0) continue
    if (!active) lines.push(`## ${category.title}`, "", category.description, "")
    for (const item of items) {
      lines.push(
        `- [${item.title}](${site.url}${itemHref(item.name)}): ${item.description} (\`npx shadcn@latest add ${site.url}/r/${item.name}.json\`)`
      )
    }
    lines.push("")
  }
  return lines.join("\n")
}

function buildTemplatesMarkdown() {
  return [
    "# Templates",
    "",
    "Complete pages and starter projects built with Forma UI.",
    "",
    "Templates are complete pages and starter projects. None are published yet. They will follow once there are blocks to build them with.",
    "",
    `- Components: ${site.url}/components`,
    `- Blocks: ${site.url}/blocks`,
    `- GitHub: ${site.github}`,
    "",
  ].join("\n")
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const slug = file.replace(/\.md$/, "")

  if (slug === "components") return markdownResponse(buildComponentsCatalogMarkdown())
  if (slug === "blocks") return markdownResponse(buildBlocksCatalogMarkdown())
  if (slug === "templates") return markdownResponse(buildTemplatesMarkdown())

  if (slug.startsWith("blocks-")) {
    const categoryId = slug.slice("blocks-".length)
    if (getBlockCategory(categoryId)) {
      return markdownResponse(buildBlocksCatalogMarkdown(categoryId))
    }
  }

  const guide = guidePages.find((page) => guideSlugFor(page.slugs) === slug)
  if (guide) {
    const fileName = guide.slugs.length === 0 ? "index.mdx" : `${guide.slugs.join("/")}.mdx`
    const raw = await readFile(path.join(process.cwd(), "content", "docs", fileName), "utf8")
    return markdownResponse(
      [
        `# ${guide.data.title}`,
        guide.data.description,
        normalizeGuideMdx(raw),
        "",
      ]
        .filter((part) => part !== undefined)
        .join("\n\n")
    )
  }

  const item = getRegistryItem(slug)
  if (!item) return new Response("Not found", { status: 404 })

  const folder = item.type === "registry:block" ? "blocks" : "docs/components"
  const [docs, demo] = await Promise.all([
    readFile(path.join(process.cwd(), "content", folder, `${item.name}.mdx`), "utf8"),
    readDemoSource(item),
  ])

  return markdownResponse(
    [
      `# ${item.title}`,
      item.description,
      stripFrontmatter(docs),
      "## Demo",
      `\`\`\`tsx\n${demo.trim()}\n\`\`\``,
      "",
    ].join("\n\n")
  )
}
