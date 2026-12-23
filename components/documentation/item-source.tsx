import Link from "next/link"

import { CodeBlock } from "@/components/documentation/code-block"
import { ComponentTabs } from "@/components/documentation/component-tabs"
import { itemHref, type RegistryItem } from "@/lib/registry"

export function ItemSource({
  files,
  related,
}: {
  files: { title: string; code: string }[]
  related: RegistryItem[]
}) {
  return (
    <>
      <h2 id="source-code">Source code</h2>
      {files.length > 1 ? (
        <ComponentTabs
          label="Source files"
          tabs={files.map((file) => ({
            value: file.title,
            label: file.title.split("/").at(-1) ?? file.title,
            content: <CodeBlock title={file.title} code={file.code} className="max-h-136" />,
          }))}
        />
      ) : (
        <CodeBlock
          title={files[0].title}
          lang={files[0].title.endsWith(".ts") ? "ts" : "tsx"}
          code={files[0].code}
          className="max-h-136"
        />
      )}
      {related.length > 0 && (
        <>
          <h2 id="related">Related</h2>
          <ul className="list-none! divide-y border-y pl-0!">
            {related.map((entry) => (
              <li key={entry.name} className="py-3.5">
                <Link href={itemHref(entry.name)}>{entry.title}</Link>
                <span className="block text-base leading-6 text-muted-foreground">
                  {entry.description}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
