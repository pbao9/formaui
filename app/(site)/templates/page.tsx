import type { Metadata } from "next"

import { UnreleasedPage } from "@/components/layout/unreleased-page"

export const metadata: Metadata = { title: "Templates" }

export default function TemplatesPage() {
  return (
    <UnreleasedPage title="Templates">
      Templates are complete pages and starter projects. None are published yet. They will follow
      once there are blocks to build them with.
    </UnreleasedPage>
  )
}
