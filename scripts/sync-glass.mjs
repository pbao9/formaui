import { readFileSync, writeFileSync } from "node:fs"
import postcss from "postcss"

const toObject = (container) => {
  const result = {}
  container.each((node) => {
    if (node.type === "decl") result[node.prop] = node.value.replace(/\s+/g, " ")
    if (node.type === "rule") result[node.selector.replace(/\s+/g, " ")] = toObject(node)
    if (node.type === "atrule") result[`@${node.name} ${node.params}`] = toObject(node)
  })
  return result
}

const utilities = toObject(postcss.parse(readFileSync("registry/default/styles/glass.css", "utf8")))
const registry = JSON.parse(readFileSync("registry.json", "utf8"))

for (const item of registry.items) {
  const source = (item.files ?? []).map((file) => readFileSync(file.path, "utf8")).join("\n")
  const css = Object.fromEntries(
    Object.entries(utilities).filter(([key]) =>
      new RegExp(`(?<![\\w-])${key.replace("@utility ", "")}(?![\\w-])`).test(
        source.replace(/from\s+".*?"/g, "")
      )
    )
  )
  if (Object.keys(css).length) item.css = css
  else delete item.css
}

writeFileSync("registry.json", `${JSON.stringify(registry, null, 2)}\n`)
