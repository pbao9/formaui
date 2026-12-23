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
  const folder = item.type === "registry:hook" ? "hooks" : "components"
  const alias = item.type === "registry:hook" ? "@/hooks" : "@/components/forma-ui"
  const code = await readRegistryFile(`${folder}/${item.name}/demo.tsx`)
  return item.files.reduce((result, file) => {
    const name = path.parse(file.path).name
    return result.replace(`"./${name}"`, `"${alias}/${name}"`)
  }, code)
}
