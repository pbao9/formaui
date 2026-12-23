import { RevenueAnalytics } from "./revenue-analytics"

const lastDay = Date.UTC(2026, 5, 30)

const takings = (day: number, base: number) => {
  const weekday = new Date(lastDay - (89 - day) * 86_400_000).getUTCDay()
  const weekend = weekday === 0 || weekday >= 5 ? 460 : 0
  return Math.round(base + day * 7 + weekend + Math.sin(day * 1.7) * 120 + Math.cos(day / 5) * 160)
}

const data = Array.from({ length: 90 }, (_, day) => ({
  date: new Date(lastDay - (89 - day) * 86_400_000).toISOString().slice(0, 10),
  value: takings(day, 720),
  previous: takings(day + 3, 560),
}))

export default function RevenueAnalyticsDemo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-8">
      <h1 className="sr-only">Harbour revenue</h1>
      <RevenueAnalytics
        title="Mooring revenue"
        data={data}
        currency="EUR"
        currentLabel="This year"
        previousLabel="Last year"
      />
    </div>
  )
}
