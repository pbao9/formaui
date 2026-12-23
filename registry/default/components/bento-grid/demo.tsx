import { CalendarDays, MapPin, Ticket } from "lucide-react"

import { BentoGrid, BentoItem } from "./bento-grid"

const lineup = [
  { time: "18:00", name: "Doors and dinner" },
  { time: "19:30", name: "Mai Tran Quartet" },
  { time: "21:00", name: "Hollow Coast" },
  { time: "22:45", name: "Night Ferry DJ set" },
]

export default function BentoGridDemo() {
  return (
    <BentoGrid className="max-w-4xl">
      <BentoItem
        colSpan={2}
        rowSpan={2}
        title="Harbour Sessions"
        description="Four acts on the old customs pier, one evening in late June."
      >
        <div className="absolute inset-0 min-h-48 overflow-hidden bg-cobalt">
          <div className="absolute right-[12%] bottom-0 h-3/5 w-1/2 rounded-t-full bg-marigold" />
          <div className="absolute bottom-0 left-0 h-1/4 w-full bg-coral" />
        </div>
      </BentoItem>
      <BentoItem
        icon={<CalendarDays />}
        title="Saturday 27 June"
        description="Doors at 18:00, music until midnight."
      />
      <BentoItem
        icon={<MapPin />}
        title="Pier 4"
        description="Six minutes on foot from Central station."
      />
      <BentoItem colSpan={2} title="Running order">
        <dl className="divide-y px-5 pt-4 text-sm">
          {lineup.map((act) => (
            <div key={act.time} className="flex gap-5 py-2">
              <dt className="w-12 text-muted-foreground tabular-nums">{act.time}</dt>
              <dd>{act.name}</dd>
            </div>
          ))}
        </dl>
      </BentoItem>
      <BentoItem
        colSpan={4}
        className="min-h-0"
        icon={<Ticket />}
        title="Tickets from €24"
        description="Under-16s enter free with an adult. Seats on the pier are first come, first served."
      />
    </BentoGrid>
  )
}
