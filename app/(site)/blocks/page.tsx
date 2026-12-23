import type { Metadata } from "next"

import { UnreleasedPage } from "@/components/layout/unreleased-page"

export const metadata: Metadata = { title: "Blocks" }

export default function BlocksPage() {
  return (
    <UnreleasedPage title="Blocks">
      Blocks combine several components into a full section, such as a settings screen or a pricing
      page. None are published yet. The first release covers the components they will be built from.
    </UnreleasedPage>
  )
}
