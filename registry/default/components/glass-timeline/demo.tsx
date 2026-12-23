import { GlassTimeline } from "./glass-timeline"

export default function GlassTimelineDemo() {
  return (
    <GlassTimeline
      layout="alternate"
      className="max-w-xl"
      items={[
        { time: "08:10", title: "Picked up", description: "Rotterdam depot", tone: "success" },
        { time: "11:45", title: "Crossed the border", description: "Bad Bentheim" },
        {
          time: "14:20",
          title: "Held for inspection",
          description: "Paperwork missing a stamp",
          tone: "warning",
        },
        {
          time: "17:30",
          title: "Out for delivery",
          description: "Berlin",
          pending: true,
          tone: "primary",
        },
      ]}
    />
  )
}
