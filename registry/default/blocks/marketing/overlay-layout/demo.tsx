"use client"

import * as React from "react"

import { OverlayLayout, type OverlayItem } from "./overlay-layout"

const groups: { label: string; options: { value: OverlayItem; label: string }[] }[] = [
  {
    label: "Tết",
    options: [
      { value: "mai", label: "Hoa mai" },
      { value: "dao", label: "Hoa đào" },
      { value: "petal", label: "Cánh hoa" },
      { value: "lixi", label: "Lì xì" },
      { value: "lantern", label: "Đèn lồng" },
      { value: "coin", label: "Đồng xu" },
      { value: "ingot", label: "Thỏi vàng" },
      { value: "firecracker", label: "Pháo tép" },
      { value: "banhchung", label: "Bánh chưng" },
      { value: "watermelon", label: "Dưa hấu" },
      { value: "kumquat", label: "Quất" },
      { value: "phuc", label: "Phúc Lộc Thọ" },
      { value: "confetti", label: "Pháo giấy" },
      { value: "fireworks", label: "Pháo hoa" },
    ],
  },
  {
    label: "Winter",
    options: [
      { value: "snow", label: "Bông tuyết" },
      { value: "tree", label: "Cây thông" },
      { value: "gift", label: "Hộp quà" },
      { value: "snowman", label: "Người tuyết" },
      { value: "bell", label: "Chuông" },
      { value: "candy", label: "Kẹo gậy" },
      { value: "bauble", label: "Quả châu" },
      { value: "star", label: "Ngôi sao" },
      { value: "hat", label: "Nón Noel" },
    ],
  },
]

const chipClass =
  "h-9 cursor-pointer rounded-full border bg-card px-4 text-sm font-medium text-card-foreground aria-pressed:bg-foreground aria-pressed:text-background"

function Setting({
  label,
  text,
  onValue,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & { label: string; text: string; onValue: (value: number) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      {label}
      <input type="range" className="accent-foreground" onChange={(event) => onValue(Number(event.target.value))} {...props} />
      <span className="w-24 text-foreground tabular-nums">{text}</span>
    </label>
  )
}

export default function OverlayLayoutDemo() {
  const [items, setItems] = React.useState<OverlayItem[]>(["mai", "lixi", "lantern"])

  const [density, setDensity] = React.useState(1)
  const [fallTime, setFallTime] = React.useState(14)
  const [duration, setDuration] = React.useState(0)
  const [round, setRound] = React.useState(0)

  const toggle = (value: OverlayItem) =>
    setItems((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    )

  return (
    <div className="w-full max-w-4xl self-start px-5 py-10">
      <div className="flex flex-col gap-4">
        {groups.map((group) => {
          const values = group.options.map((option) => option.value)
          const all = values.every((value) => items.includes(value))

          return (
            <div key={group.label} role="group" aria-label={group.label} className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                aria-pressed={all}
                onClick={() =>
                  setItems((current) =>
                    all ? current.filter((item) => !values.includes(item)) : [...new Set([...current, ...values])]
                  )
                }
                className={`${chipClass} font-semibold`}
              >
                {group.label}: tất cả
              </button>
              {group.options.map(({ value, label }) => (
                <button key={value} type="button" aria-pressed={items.includes(value)} onClick={() => toggle(value)} className={chipClass}>
                  {label}
                </button>
              ))}
            </div>
          )
        })}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <Setting label="Mật độ" text={`${density}×`} min={0.3} max={3} step={0.1} value={density} onValue={setDensity} />
          <Setting label="Thời gian rơi" text={`${fallTime} giây`} min={3} max={30} step={1} value={fallTime} onValue={setFallTime} />
          <Setting label="Tự dừng" text={duration ? `sau ${duration} giây` : "không"} min={0} max={60} step={5} value={duration} onValue={setDuration} />
          <button type="button" onClick={() => setRound(round + 1)} className={chipClass}>
            Chạy lại
          </button>
        </div>
      </div>
      <h2 className="mt-10 text-3xl font-semibold tracking-tight">Your page stays as it is</h2>
      <p className="mt-2 text-muted-foreground">The pieces fall above it and clicks pass through.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {["Orders", "Revenue", "Visitors"].map((label, index) => (
          <div key={label} className="rounded-2xl border bg-card p-5 text-card-foreground">
            <div className="text-sm text-muted-foreground">{label}</div>
            <div className="mt-2 text-2xl font-semibold tabular-nums">{["128", "42.6M ₫", "3,904"][index]}</div>
          </div>
        ))}
      </div>
      <OverlayLayout key={round} items={items} density={density} fallTime={fallTime} duration={duration} />
    </div>
  )
}
