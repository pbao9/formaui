import { createMcpHandler, McpServer } from "@modelcontextprotocol/server"
import { z } from "zod"

import {
  blockCategories,
  categories,
  getRegistryItem,
  itemHref,
  registryItems,
  type RegistryItem,
} from "@/lib/registry"

type Env = { ASSETS: { fetch: (request: Request | string) => Promise<Response> } }

const categoryIds = [...categories, ...blockCategories].map((category) => category.id)

const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] })
const failure = (value: string) => ({ ...text(value), isError: true })

const installCommand = (origin: string, name: string) =>
  `npx shadcn@latest add ${origin}/r/${name}.json`

const wordsOf = (value: string): string[] => value.toLowerCase().match(/[a-z0-9]+/g) ?? []

function scoreItem(item: RegistryItem, words: string[]) {
  const name = wordsOf(`${item.name} ${item.title}`)
  const rest = wordsOf(`${item.description} ${item.categories.join(" ")}`)
  return words.reduce((score, word) => {
    if (name.includes(word)) return score + 4
    if (name.some((part) => part.startsWith(word))) return score + 2
    return rest.some((part) => part.startsWith(word)) ? score + 1 : score
  }, 0)
}

function searchItems(query: string, category?: string) {
  const words = wordsOf(query)
  const items = registryItems.filter(
    (item) => !category || item.categories.some((id) => id === category)
  )
  if (words.length === 0) return items
  return items
    .map((item) => ({ item, score: scoreItem(item, words) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item)
}

function createServer(origin: string, env: Env) {
  const server = new McpServer(
    { name: "forma-ui", title: "Forma UI", version: "1.0.0", websiteUrl: origin },
    {
      instructions: [
        "Forma UI is a set of React 19 and Tailwind CSS v4 components, blocks and hooks for shadcn/ui projects.",
        "Find an item with search_components, read it with get_component, then run its install command from the root of the user's project.",
        "The project needs a components.json file. If it is missing, run `npx shadcn@latest init` first.",
        "Components and blocks land in components/forma-ui, imported from @/components/forma-ui/<name>. Hooks land in hooks, imported from @/hooks/<name>.",
      ].join(" "),
    }
  )

  server.registerTool(
    "search_components",
    {
      title: "Search Forma UI",
      description:
        "Search Forma UI components, blocks and hooks. Use English keywords. Leave the query out to list a category or everything.",
      inputSchema: z.object({
        query: z.string().max(200).default("").describe("Keywords such as 'date picker'"),
        category: z.enum(categoryIds).optional(),
        limit: z.number().int().min(1).max(200).default(20),
        offset: z.number().int().min(0).default(0),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query, category, limit, offset }) => {
      const found = searchItems(query, category)
      if (found.length === 0) {
        return text("No items match. Try other keywords, or call again without a query.")
      }
      const page = found.slice(offset, offset + limit)
      const next = offset + page.length
      return text(
        [
          `${found.length} items found.`,
          ...page.map(
            (item) =>
              `- ${item.name} (${item.type.replace("registry:", "")}, ${item.categories.join(", ")}): ${item.description}`
          ),
          ...(next < found.length ? [`More items from offset ${next}.`] : []),
        ].join("\n")
      )
    }
  )

  server.registerTool(
    "get_component",
    {
      title: "Get a Forma UI item",
      description:
        "Get the install command, dependencies, usage, props and demo of one item. Set includeSource to also read the code that gets installed.",
      inputSchema: z.object({
        name: z.string().max(100).describe("Item name from search_components, such as 'glass-dock'"),
        includeSource: z.boolean().default(false),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ name, includeSource }) => {
      const item = getRegistryItem(name)
      if (!item) return failure(`There is no item named "${name}". Find one with search_components.`)

      const docs = await env.ASSETS.fetch(`${origin}/md/${item.name}.md`)
      if (!docs.ok) return failure(`The documentation of ${item.name} could not be read. Try again.`)

      const sections = [
        await docs.text(),
        [
          "## Installation",
          "",
          "Run from the root of the project:",
          "",
          "```bash",
          installCommand(origin, item.name),
          "```",
          "",
          `- Files: ${item.files.map((file) => file.target.replace("@", "")).join(", ")}`,
          `- npm packages: ${item.dependencies.join(", ") || "none"}`,
          `- shadcn/ui components: ${item.registryDependencies.join(", ") || "none"}`,
          `- Live preview: ${origin}${itemHref(item.name)}`,
        ].join("\n"),
      ]

      if (includeSource) {
        const built = await env.ASSETS.fetch(`${origin}/r/${item.name}.json`)
        if (!built.ok) return failure(`The source of ${item.name} could not be read. Try again.`)
        const { files } = (await built.json()) as { files: { target: string; content: string }[] }
        sections.push(
          ...files.map(
            (file) => `## ${file.target.replace("@", "")}\n\n\`\`\`tsx\n${file.content.trim()}\n\`\`\``
          )
        )
      }

      return text(sections.join("\n\n"))
    }
  )

  return server
}

const worker = {
  async fetch(request: Request, env: Env) {
    const { origin, pathname } = new URL(request.url)
    if (pathname !== "/mcp" && pathname !== "/mcp/") return env.ASSETS.fetch(request)

    const wantsPage =
      request.method === "GET" && request.headers.get("accept")?.includes("text/html")
    if (wantsPage) return Response.redirect(`${origin}/docs/mcp`, 302)

    return createMcpHandler(() => createServer(origin, env), {
      maxRequestBodySize: 65536,
    }).fetch(request)
  },
}

export default worker
