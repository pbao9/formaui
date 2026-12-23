"use client"

import { FileCode, FileJson } from "lucide-react"

import {
  CodeBlock,
  CodeBlockBody,
  CodeBlockCopyButton,
  CodeBlockFiles,
  CodeBlockHeader,
  type CodeBlockFile,
} from "./code-block"

const files: CodeBlockFile[] = [
  {
    filename: "greeting.tsx",
    language: "tsx",
    icon: <FileCode aria-hidden />,
    code: `import { toLunar } from "@/lib/lunar"

export function Greeting({ date }: { date: Date }) {
  const lunar = toLunar(date)
  const label = date.toLocaleDateString() // [!code --]
  const label = \`\${lunar.day}/\${lunar.month}\` // [!code ++]

  if (lunar.day === 1 && lunar.month === 1) { // [!code highlight]
    return <h1>Chúc mừng năm mới!</h1>
  }

  return <p>Today is {label}</p>
}`,
  },
  {
    filename: "package.json",
    language: "json",
    icon: <FileJson aria-hidden />,
    code: `{
  "name": "greeting",
  "private": true,
  "dependencies": {
    "react": "^19.3.0"
  }
}`,
  },
]

export default function CodeBlockDemo() {
  return (
    <CodeBlock data={files} defaultValue="greeting.tsx" className="max-w-2xl">
      <CodeBlockHeader>
        <CodeBlockFiles />
        <CodeBlockCopyButton />
      </CodeBlockHeader>
      <CodeBlockBody />
    </CodeBlock>
  )
}
