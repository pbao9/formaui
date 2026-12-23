import { Check } from "lucide-react"

import { Badge } from "./badge"

export default function BadgeDemo() {
  return (
    <div className="flex max-w-md flex-wrap justify-center gap-2.5">
      <Badge>Draft</Badge>
      <Badge tone="info" dot>
        In review
      </Badge>
      <Badge tone="success">
        <Check aria-hidden />
        Paid
      </Badge>
      <Badge tone="warning" dot>
        Expires Friday
      </Badge>
      <Badge tone="danger" dot>
        Overdue
      </Badge>
    </div>
  )
}
