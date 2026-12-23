import {
  blockCategories,
  categories,
  getItemsByCategory,
  itemHref,
  registryItems,
} from "@/lib/registry"
import { site } from "@/lib/site"
import { source } from "@/lib/source"

export const dynamic = "force-static"

export function GET() {
  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `- Website: ${site.url}`,
    `- GitHub: ${site.github}`,
    `- Registry Index: ${site.url}/r/registry.json`,
    `- Full LLM Reference: ${site.url}/llms-full.txt`,
    `- Sitemap: ${site.url}/sitemap.xml`,
    `- Total Registry Items: ${registryItems.length}`,
    "",
    "Install any component, hook, or block using the shadcn CLI:",
    "",
    "```bash",
    `npx shadcn@latest add ${site.url}/r/<name>.json`,
    "```",
    "",
    `To search and install through the shadcn MCP server, add \`"@forma": "${site.url}/r/{name}.json"\` under \`registries\` in \`components.json\`, then run \`npx shadcn@latest mcp init --client claude\`. Setup for other clients: ${site.url}/docs/mcp`,
    "",
    "## Documentation",
    "",
  ]

  const guidePages = source.getPages().filter((page) => !page.url.startsWith("/docs/components/"))
  for (const page of guidePages) {
    const desc = page.data.description ? `: ${page.data.description}` : ""
    lines.push(`- [${page.data.title}](${site.url}${page.url})${desc}`)
  }

  lines.push("", "## Components & Hooks", "")
  for (const category of categories) {
    const items = getItemsByCategory(category.id)
    if (items.length === 0) continue
    lines.push(`### ${category.title}`, "")
    for (const item of items) {
      lines.push(
        `- [${item.title}](${site.url}${itemHref(item.name)}): ${item.description} (Registry: ${site.url}/r/${item.name}.json)`
      )
    }
    lines.push("")
  }

  lines.push("## Blocks", "")
  for (const category of blockCategories) {
    const items = getItemsByCategory(category.id)
    if (items.length === 0) continue
    lines.push(`### ${category.title}`, "")
    for (const item of items) {
      lines.push(
        `- [${item.title}](${site.url}${itemHref(item.name)}): ${item.description} (Registry: ${site.url}/r/${item.name}.json)`
      )
    }
    lines.push("")
  }

  lines.push(
    "## Optional",
    "",
    `- [Full Documentation & Registry Index](${site.url}/llms-full.txt): Complete catalog with dependencies and install commands for every component, hook, and block.`,
    `- [shadcn Registry JSON](${site.url}/r/registry.json): Machine-readable registry manifest.`,
    ""
  )

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
