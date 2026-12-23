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
    `# ${site.name} — Full Reference`,
    "",
    `> ${site.description}`,
    "",
    `- Website: ${site.url}`,
    `- GitHub: ${site.github}`,
    `- Registry Index: ${site.url}/r/registry.json`,
    `- Compact Index: ${site.url}/llms.txt`,
    `- Total Items: ${registryItems.length}`,
    "",
    "## Installation",
    "",
    "Forma UI distributes every component, hook, and block as a shadcn/ui registry item.",
    "",
    "```bash",
    `npx shadcn@latest add ${site.url}/r/<name>.json`,
    "```",
    "",
    `To search and install through the shadcn MCP server, add \`"@forma": "${site.url}/r/{name}.json"\` under \`registries\` in \`components.json\`, then run \`npx shadcn@latest mcp init --client claude\`. Setup for other clients: ${site.url}/docs/mcp`,
    "",
    "## Guides",
    "",
  ]

  const guidePages = source.getPages().filter((page) => !page.url.startsWith("/docs/components/"))
  for (const page of guidePages) {
    lines.push(`### ${page.data.title}`)
    lines.push(`- URL: ${site.url}${page.url}`)
    if (page.data.description) lines.push(`- Description: ${page.data.description}`)
    lines.push("")
  }

  lines.push("## Components & Hooks", "")
  for (const category of categories) {
    const items = getItemsByCategory(category.id)
    if (items.length === 0) continue
    lines.push(`### ${category.title}`, "", category.description, "")
    for (const item of items) {
      lines.push(`#### ${item.title} (\`${item.name}\`)`)
      lines.push(`- Type: ${item.type}`)
      lines.push(`- Description: ${item.description}`)
      lines.push(`- Docs: ${site.url}${itemHref(item.name)}`)
      lines.push(`- Registry JSON: ${site.url}/r/${item.name}.json`)
      lines.push(`- Install: \`npx shadcn@latest add ${site.url}/r/${item.name}.json\``)
      if (item.dependencies?.length) {
        lines.push(`- Dependencies: ${item.dependencies.join(", ")}`)
      }
      if (item.registryDependencies?.length) {
        lines.push(`- Registry Dependencies: ${item.registryDependencies.join(", ")}`)
      }
      lines.push("")
    }
  }

  lines.push("## Blocks", "")
  for (const category of blockCategories) {
    const items = getItemsByCategory(category.id)
    if (items.length === 0) continue
    lines.push(`### ${category.title}`, "", category.description, "")
    for (const item of items) {
      lines.push(`#### ${item.title} (\`${item.name}\`)`)
      lines.push(`- Type: ${item.type}`)
      lines.push(`- Description: ${item.description}`)
      lines.push(`- Docs: ${site.url}${itemHref(item.name)}`)
      lines.push(`- Registry JSON: ${site.url}/r/${item.name}.json`)
      lines.push(`- Install: \`npx shadcn@latest add ${site.url}/r/${item.name}.json\``)
      if (item.dependencies?.length) {
        lines.push(`- Dependencies: ${item.dependencies.join(", ")}`)
      }
      if (item.registryDependencies?.length) {
        lines.push(`- Registry Dependencies: ${item.registryDependencies.join(", ")}`)
      }
      lines.push("")
    }
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
