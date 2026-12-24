import { readFile } from "node:fs/promises"
import path from "node:path"

import { getRegistryItem, registryItems } from "@/lib/registry"
import { readDemoSource } from "@/lib/registry/source"

export const dynamic = "force-static"
export const dynamicParams = false

export const generateStaticParams = () =>
  registryItems.map((item) => ({ file: `${item.name}.md` }))

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const item = getRegistryItem(file.replace(/\.md$/, ""))
  if (!item) return new Response("Not found", { status: 404 })

  const folder = item.type === "registry:block" ? "blocks" : "docs/components"
  const [docs, demo] = await Promise.all([
    readFile(path.join(process.cwd(), "content", folder, `${item.name}.mdx`), "utf8"),
    readDemoSource(item),
  ])

  return new Response(
    [
      `# ${item.title}`,
      item.description,
      docs.replace(/^---\n[\s\S]*?\n---\n/, "").trim(),
      "## Demo",
      `\`\`\`tsx\n${demo.trim()}\n\`\`\``,
      "",
    ].join("\n\n"),
    { headers: { "Content-Type": "text/markdown; charset=utf-8" } }
  )
}
