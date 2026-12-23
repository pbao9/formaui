import "server-only"

import { readFile } from "node:fs/promises"
import path from "node:path"

import type { RegistryItem } from "."

const registryRoot = path.join(process.cwd(), "registry", "default")

const readRegistryFile = (relativePath: string) =>
  readFile(path.join(registryRoot, relativePath), "utf8")

export function readItemSource(item: RegistryItem) {
  return Promise.all(
    item.files.map(async (file) => ({
      title: file.target.replace("@", ""),
      code: await readRegistryFile(file.path.replace("registry/default/", "")),
    }))
  )
}

export async function readDemoSource(item: RegistryItem) {
  const alias = item.type === "registry:hook" ? "@/hooks" : "@/components/forma-ui"
  const demo = path.join(path.dirname(item.files[0].path), "demo.tsx")
  const code = await readRegistryFile(demo.replace("registry/default/", ""))
  return item.files.reduce((result, file) => {
    const name = path.parse(file.path).name
    return result.replace(`"./${name}"`, `"${alias}/${name}"`)
  }, code)
}
