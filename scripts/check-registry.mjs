import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { builtinModules } from "node:module"

const read = (path) => JSON.parse(readFileSync(path, "utf8"))
const registry = read("registry.json")
const names = registry.items.map((item) => item.name)

assert.equal(new Set(names).size, names.length, "duplicate item names")

const demos = readFileSync("components/component-preview/demos.ts", "utf8")
const blockCategories = readFileSync("lib/registry/index.ts", "utf8")
  .split("export const blockCategories")[1]
  .split("] as const")[0]
const blockCategoryIds = [...blockCategories.matchAll(/id: "([^"]+)"/g)].map(([, id]) => id)

for (const item of registry.items) {
  const fail = (message) => `${item.name}: ${message}`
  for (const field of ["title", "description", "type", "files", "categories"]) {
    assert.ok(item[field]?.length, fail(`missing ${field}`))
  }

  assert.match(
    demos,
    new RegExp(`^\\s*"?${item.name}"?: \\(\\) =>`, "m"),
    fail("demo is not registered in demos.ts")
  )

  const built = read(`public/r/${item.name}.json`)
  const packages = new Set()
  const uiImports = new Set()
  const bundled = item.files.map((file) => file.target.replace(/^@(.*)\.tsx?$/, "@/$1"))

  for (const [index, file] of item.files.entries()) {
    const source = readFileSync(file.path, "utf8")
    assert.equal(
      built.files[index].content,
      source,
      fail("public/r is out of date, run registry:build")
    )
    assert.doesNotMatch(
      source,
      /<[A-Z][\w.]*[^<>]*\sasChild[\s>]/,
      fail("uses asChild in JSX, which the CLI rewrites in Base UI projects")
    )
    for (const [, specifier] of source.matchAll(/from "([^"]+)"/g)) {
      if (bundled.includes(specifier)) continue
      if (specifier.startsWith("@/components/ui/")) uiImports.add(specifier.split("/").at(-1))
      else if (specifier.startsWith("@/") || specifier.startsWith(".")) {
        assert.fail(fail(`imports ${specifier}, which the CLI would not install`))
      } else if (!builtinModules.includes(specifier)) {
        packages.add(
          specifier
            .split("/")
            .slice(0, specifier.startsWith("@") ? 2 : 1)
            .join("/")
        )
      }
    }
  }
  packages.delete("react")
  packages.delete("react-dom")

  assert.deepEqual(
    [...packages].sort(),
    [...item.dependencies].sort(),
    fail("dependencies differ from imports")
  )
  assert.deepEqual(
    [...uiImports].sort(),
    [...item.registryDependencies].sort(),
    fail("registryDependencies differ from imports")
  )
  assert.deepEqual(built.css, item.css, fail("css is out of date"))
  assert.ok(existsSync(item.files[0].path.replace(/[^/]+$/, "demo.tsx")), fail("missing demo.tsx"))
  const isBlock = item.type === "registry:block"
  const docs = isBlock ? "content/blocks" : "content/docs/components"
  assert.ok(existsSync(`${docs}/${item.name}.mdx`), fail("missing docs page"))
  if (isBlock) {
    assert.ok(
      blockCategoryIds.includes(item.categories[0]),
      fail("its first category is not a block category")
    )
    assert.ok(
      !blockCategoryIds.includes(item.name),
      fail("shares its name with a block category, so /blocks can't route to it")
    )
  }
}

console.log(`${names.length} registry items are complete and up to date.`)
