import { ScrollArea } from "./scroll-area"

export default function ScrollAreaDemo() {
  return (
    <ScrollArea type="always" className="h-64 w-56 rounded-2xl border bg-card shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]">
      <ul className="p-4 text-sm">
        {Array.from({ length: 30 }, (_, index) => (
          <li key={index} className="border-b py-2 last:border-0">
            Release 2.{30 - index}
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}
