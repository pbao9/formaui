import type { Metadata } from "next"

import { CopyMarkdownButton } from "@/components/documentation/copy-markdown-button"
import { UnreleasedPage } from "@/components/layout/unreleased-page"

export const metadata: Metadata = {
  title: "Templates",
  description: "Complete pages and starter projects built with Forma UI.",
  alternates: { canonical: "/templates" },
  robots: { index: false, follow: true },
}

export default function TemplatesPage() {
  return (
    <UnreleasedPage
      title="Templates"
      actions={<CopyMarkdownButton mdPath="/md/templates.md" className="mt-1.5" />}
    >
      Templates are complete pages and starter projects. None are published yet. They will follow
      once there are blocks to build them with.
    </UnreleasedPage>
  )
}
