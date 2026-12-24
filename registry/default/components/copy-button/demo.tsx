import { CopyButton } from "./copy-button"

export default function CopyButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3 rounded-xl border bg-card py-2 pr-2 pl-4 shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]">
        <code className="text-sm">pnpm dlx shadcn@latest init</code>
        <CopyButton value="pnpm dlx shadcn@latest init" />
      </div>
      <CopyButton value="https://example.com/invite/abc">Copy invite link</CopyButton>
    </div>
  )
}
