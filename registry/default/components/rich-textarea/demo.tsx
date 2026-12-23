import { RichTextarea } from "./rich-textarea"

const note = `We land at **21:40**, so we should reach the house around eleven.

- Is there a key box?
- Can we park *inside* the gate?`

export default function RichTextareaDemo() {
  return (
    <div className="w-full max-w-2xl space-y-1.5">
      <p id="rich-textarea-demo" className="text-sm font-medium">
        Message to the host
      </p>
      <RichTextarea
        aria-labelledby="rich-textarea-demo"
        name="message"
        placeholder="Write a message"
        defaultValue={note}
        showCount
      />
    </div>
  )
}
