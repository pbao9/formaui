import * as React from "react"
import type { MDXComponents } from "mdx/types"
import Link from "next/link"

import { CodeFrame, codeScrollClass } from "@/components/documentation/code-block"
import { InstallationCommand } from "@/components/documentation/installation-command"
import { PropsTable } from "@/components/documentation/props-table"

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

export const mdxComponents: MDXComponents = {
  InstallationCommand,
  PropsTable,
  a: ({ href = "", ...props }) =>
    href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />,
  pre: ({ title, children, className, style }) => (
    <CodeFrame title={title} copyText={textOf(children)}>
      <div className={codeScrollClass}>
        <pre className={className} style={style} tabIndex={0}>
          {children}
        </pre>
      </div>
    </CodeFrame>
  ),
}
