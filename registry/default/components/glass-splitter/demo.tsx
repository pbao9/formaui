import { GlassSplitter } from "./glass-splitter"

const letters = ["Invoice from Oslo", "Print proof approved", "Saturday walk", "Lease renewal"]

export default function GlassSplitterDemo() {
  return (
    <GlassSplitter
      className="h-72 max-w-2xl"
      defaultSize={40}
      min={25}
      max={70}
      label="Resize inbox"
      start={
        <ul className="p-3 text-sm">
          {letters.map((letter, index) => (
            <li
              key={letter}
              className={`truncate rounded-xl px-3 py-2.5 ${index === 1 ? "bg-foreground/10 font-medium" : ""}`}
            >
              {letter}
            </li>
          ))}
        </ul>
      }
      end={
        <article className="p-6">
          <h3 className="text-lg font-semibold">Print proof approved</h3>
          <p className="mt-2 text-sm leading-6">
            The second proof is signed off. We start printing on Thursday and ship the first boxes
            on Monday.
          </p>
        </article>
      }
    />
  )
}
