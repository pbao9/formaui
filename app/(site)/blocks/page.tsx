import type { Metadata } from "next"

import { BlocksPage } from "@/components/blocks/blocks-page"

export const metadata: Metadata = {
  title: "Blocks",
  description: "Application shells, navigation, dashboards and marketing sections for React.",
}

export default function Page() {
  return <BlocksPage />
}
