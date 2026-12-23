import { KpiCards, type Kpi } from "./kpi-cards"

const items: Kpi[] = [
  {
    id: "revenue",
    label: "Mooring revenue",
    value: 48260,
    previous: 42910,
    format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 },
    trend: [31, 33, 32, 36, 35, 39, 41, 40, 43, 44, 46, 48],
  },
  {
    id: "occupancy",
    label: "Berths occupied",
    value: 0.874,
    previous: 0.831,
    format: { style: "percent", maximumFractionDigits: 1 },
    trend: [78, 80, 79, 81, 83, 82, 84, 83, 85, 86, 86, 87],
  },
  {
    id: "arrivals",
    label: "Visiting boats",
    value: 312,
    previous: 338,
    trend: [36, 34, 35, 31, 33, 30, 29, 31, 28, 27, 29, 26],
  },
  {
    id: "unpaid",
    label: "Unpaid invoices",
    value: 9,
    previous: 14,
    goodWhen: "down",
    trend: [18, 17, 17, 16, 15, 16, 14, 13, 13, 11, 10, 9],
  },
]

export default function KpiCardsDemo() {
  return (
    <div className="mx-auto w-full max-w-6xl p-5 sm:p-8">
      <h1 className="mb-5 text-xl font-semibold tracking-tight">June at Saltholm Marina</h1>
      <KpiCards items={items} comparison="vs May" />
    </div>
  )
}
