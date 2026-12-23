import { GlassDescriptions } from "./glass-descriptions"

export default function GlassDescriptionsDemo() {
  return (
    <GlassDescriptions
      className="max-w-xl"
      title="Booking FN-2048"
      actions={
        <button type="button" className="glass-hover h-9 rounded-full px-4 text-sm font-medium">
          Edit
        </button>
      }
      items={[
        { label: "Guest", value: "Mai Tran" },
        { label: "Room", value: "Garden, first floor" },
        { label: "Check in", value: "12 May 2026, 15:00" },
        { label: "Check out", value: "17 May 2026, 11:00" },
        { label: "Request", value: "A quiet room away from the lift, and a cot.", wide: true },
      ]}
    />
  )
}
