import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const url = process.argv[2] ?? "http://localhost:8787/mcp"
const { origin } = new URL(url)
const { items } = JSON.parse(readFileSync("registry.json", "utf8"))

async function call(method, params = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": "2025-06-18",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  })
  assert.equal(response.status, 200, `${method} answered ${response.status}`)
  const body = await response.text()
  const data = body.startsWith("{") ? body : body.match(/^data: (\{.*)$/m)[1]
  return JSON.parse(data)
}

const callTool = async (name, args) =>
  (await call("tools/call", { name, arguments: args })).result

const { result: hello } = await call("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "check-mcp", version: "1.0.0" },
})
assert.equal(hello.serverInfo.name, "forma-ui")

const { result: listed } = await call("tools/list")
assert.deepEqual(listed.tools.map((tool) => tool.name).sort(), [
  "get_component",
  "search_components",
])

const search = await callTool("search_components", { query: "glass dock" })
assert.match(search.content[0].text, /found\.\n- glass-dock /)

let total = 0
for (let offset = 0; offset < items.length; offset += 200) {
  const part = await callTool("search_components", { limit: 200, offset })
  total += part.content[0].text.match(/^- /gm).length
}
assert.equal(total, items.length)

const unknown = await callTool("get_component", { name: "../registry" })
assert.equal(unknown.isError, true)

const names = items.map((item) => item.name)
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let name = names.pop(); name; name = names.pop()) {
      const { content, isError } = await callTool("get_component", { name, includeSource: true })
      assert.ok(!isError, `${name}: ${content[0].text}`)
      assert.match(
        content[0].text,
        new RegExp(`npx shadcn@latest add https?://[^/]+/r/${name}\\.json\n`),
        `${name}: missing install command`
      )
      assert.match(content[0].text, /## Demo/, `${name}: missing demo`)
    }
  })
)

const page = await fetch(url, { headers: { Accept: "text/html" }, redirect: "manual" })
assert.equal(page.headers.get("location"), `${origin}/docs/mcp`)

console.log(`${url} serves all ${items.length} items.`)
