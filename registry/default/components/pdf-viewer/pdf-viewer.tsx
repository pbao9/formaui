import * as React from "react"
import { cn } from "cn"
import { Download, ExternalLink } from "lucide-react"

export type PdfViewerProps = React.ComponentProps<"div"> & {
  src: string
  title: string
  height?: number
}

export function PdfViewer({ src, title, height = 480, className, ...props }: PdfViewerProps) {
  return (
    <div
      data-slot="pdf-viewer"
      className={cn("w-full overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]", className)}
      {...props}
    >
      <div className="flex items-center gap-1 border-b py-1.5 pr-1.5 pl-4">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{title}</p>
        <a href={src} target="_blank" rel="noreferrer" aria-label="Open in a new tab" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <ExternalLink className="size-4" />
        </a>
        <a href={src} download aria-label="Download" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <Download className="size-4" />
        </a>
      </div>
      <iframe src={src} title={title} className="block w-full bg-muted" style={{ height }} />
    </div>
  )
}
