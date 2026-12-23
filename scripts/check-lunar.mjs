import assert from "node:assert/strict"

import {
  canChiDay,
  canChiYear,
  fromLunar,
  toLunar,
  vietnameseHoliday,
} from "../registry/default/components/calendar/vietnamese-lunar.ts"

const day = (text) => {
  const [year, month, date] = text.split("-").map(Number)
  return new Date(year, month - 1, date)
}
const lunarText = (text) => {
  const { day: date, month, year, leap } = toLunar(day(text))
  return `${date}/${month}${leap ? "+" : ""}/${year}`
}

const known = {
  "1968-01-29": "1/1/1968",
  "1985-01-21": "1/1/1985",
  "2007-02-17": "1/1/2007",
  "2023-03-22": "1/2+/2023",
  "2024-02-10": "1/1/2024",
  "2025-01-29": "1/1/2025",
  "2025-07-25": "1/6+/2025",
  "2026-02-17": "1/1/2026",
  "2030-02-02": "1/1/2030",
}
for (const [solar, lunar] of Object.entries(known)) assert.equal(lunarText(solar), lunar, solar)

assert.equal(canChiYear(2024), "Giáp Thìn")
assert.equal(canChiYear(2026), "Bính Ngọ")
assert.equal(canChiDay(day("2000-01-01")), "Mậu Ngọ")
assert.equal(vietnameseHoliday(day("2025-01-28")), "Giao thừa")
assert.equal(vietnameseHoliday(day("2026-04-26")), "Giỗ Tổ Hùng Vương")
assert.equal(vietnameseHoliday(day("2025-08-08")), undefined)
assert.equal(fromLunar({ day: 1, month: 5, year: 2025, leap: true }), null)
assert.equal(fromLunar({ day: 31, month: 1, year: 2025 }), null)

const chinese = new Intl.DateTimeFormat("en-u-ca-chinese", { day: "numeric", month: "numeric" })
let total = 0
let different = 0
for (let date = day("1970-01-01"); date.getFullYear() < 2051; date.setDate(date.getDate() + 1)) {
  const lunar = toLunar(date)
  assert.equal(fromLunar(lunar)?.toDateString(), date.toDateString())
  const parts = Object.fromEntries(chinese.formatToParts(date).map((part) => [part.type, part.value]))
  total += 1
  if (Number(parts.day) !== lunar.day || parseInt(parts.month) !== lunar.month) different += 1
}
assert.ok(different / total < 0.05, `${different} of ${total} days differ from the Chinese calendar`)

console.log(`${total} lunar dates round-trip, ${different} differ from the UTC+8 Chinese calendar.`)
