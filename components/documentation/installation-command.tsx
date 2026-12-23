"use client"

import { CopyButton } from "@/components/documentation/copy-button"
import { ComponentTabs } from "@/components/documentation/component-tabs"
import { site } from "@/lib/site"

const runners = [
  { value: "pnpm", prefix: "pnpm dlx" },
  { value: "npm", prefix: "npx" },
  { value: "yarn", prefix: "yarn dlx" },
  { value: "bun", prefix: "bunx --bun" },
]

export function InstallationCommand({ name }: { name: string }) {
  return (
    <ComponentTabs
      label="Package manager"
      tabs={runners.map(({ value, prefix }) => {
        const command = `${prefix} shadcn@latest add ${site.url}/r/${name}.json`
        return {
          value,
          label: value,
          content: (
            <div className="flex items-center rounded-xl border bg-card pr-1">
              <code
                tabIndex={0}
                className="min-w-0 flex-1 overflow-x-auto px-4 py-3.5 font-mono text-[0.8125rem] whitespace-nowrap"
              >
                {command}
              </code>
              <CopyButton text={command} label="Copy install command" />
            </div>
          ),
        }
      })}
    />
  )
}
