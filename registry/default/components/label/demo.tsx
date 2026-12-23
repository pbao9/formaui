import { Label } from "./label"

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring"

export default function LabelDemo() {
  return (
    <div className="w-full max-w-sm space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="label-demo-email" required>
          Email
        </Label>
        <input id="label-demo-email" type="email" required className={inputClass} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="label-demo-company" hint="Optional">
          Company
        </Label>
        <input id="label-demo-company" className={inputClass} />
      </div>
    </div>
  )
}
