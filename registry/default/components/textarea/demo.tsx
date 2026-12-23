import { Textarea } from "./textarea"

export default function TextareaDemo() {
  return (
    <div className="w-full max-w-md space-y-1.5">
      <label htmlFor="textarea-demo" className="block text-sm font-medium">
        Message to the host
      </label>
      <Textarea
        id="textarea-demo"
        showCount
        maxLength={280}
        defaultValue="We land at 21:40, so we should reach the house around eleven. Is there a key box, or will someone be in?"
      />
    </div>
  )
}
