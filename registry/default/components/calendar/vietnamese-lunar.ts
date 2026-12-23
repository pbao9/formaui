export type LunarDate = { day: number; month: number; year: number; leap: boolean }

const stems = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"]
const branches = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
]

const lunarHolidays: Record<string, string> = {
  "1/1": "Tết Nguyên Đán",
  "2/1": "Mùng 2 Tết",
  "3/1": "Mùng 3 Tết",
  "15/1": "Rằm tháng Giêng",
  "10/3": "Giỗ Tổ Hùng Vương",
  "15/4": "Lễ Phật Đản",
  "5/5": "Tết Đoan Ngọ",
  "15/7": "Lễ Vu Lan",
  "15/8": "Tết Trung Thu",
  "23/12": "Ông Công Ông Táo",
}

const solarHolidays: Record<string, string> = {
  "1/1": "Tết Dương lịch",
  "30/4": "Ngày Giải phóng miền Nam",
  "1/5": "Quốc tế Lao động",
  "2/9": "Quốc khánh",
}

const vietnamOffset = 7 / 24
const synodicMonth = 29.530588853
const firstNewMoon = 2415021.076998695
const unixEpochJulianDay = 2440588

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180)

const julianDay = (year: number, month: number, day: number) =>
  Math.round(Date.UTC(year, month, day) / 864e5) + unixEpochJulianDay

const julianDayOf = (date: Date) => julianDay(date.getFullYear(), date.getMonth(), date.getDate())

const dateOfJulianDay = (day: number) => {
  const utc = new Date((day - unixEpochJulianDay) * 864e5)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

function newMoonDay(k: number) {
  const t = k / 1236.85
  const t2 = t * t
  const t3 = t2 * t
  const mean =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * t2 -
    0.000000155 * t3 +
    0.00033 * sin(166.56 + 132.87 * t - 0.009173 * t2)
  const sun = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3
  const moon = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3
  const node = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3
  const correction =
    (0.1734 - 0.000393 * t) * sin(sun) +
    0.0021 * sin(2 * sun) -
    0.4068 * sin(moon) +
    0.0161 * sin(2 * moon) -
    0.0004 * sin(3 * moon) +
    0.0104 * sin(2 * node) -
    0.0051 * sin(sun + moon) -
    0.0074 * sin(sun - moon) +
    0.0004 * sin(2 * node + sun) -
    0.0004 * sin(2 * node - sun) -
    0.0006 * sin(2 * node + moon) +
    0.001 * sin(2 * node - moon) +
    0.0005 * sin(2 * moon + sun)
  const clockDrift =
    t < -11
      ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
      : -0.000278 + 0.000265 * t + 0.000262 * t2
  return Math.floor(mean + correction - clockDrift + 0.5 + vietnamOffset)
}

function solarTerm(day: number) {
  const t = (day - 2451545.5 - vietnamOffset) / 36525
  const t2 = t * t
  const anomaly = 357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2
  const longitude =
    280.46645 +
    36000.76983 * t +
    0.0003032 * t2 +
    (1.9146 - 0.004817 * t - 0.000014 * t2) * sin(anomaly) +
    (0.019993 - 0.000101 * t) * sin(2 * anomaly) +
    0.00029 * sin(3 * anomaly)
  return Math.floor((((longitude % 360) + 360) % 360) / 30)
}

function eleventhMonthStart(year: number) {
  const k = Math.floor((julianDay(year, 11, 31) - 2415021) / synodicMonth)
  const start = newMoonDay(k)
  return solarTerm(start) >= 9 ? newMoonDay(k - 1) : start
}

function leapMonthIndex(eleventhMonth: number) {
  const k = Math.floor((eleventhMonth - firstNewMoon) / synodicMonth + 0.5)
  let index = 1
  while (index < 14 && solarTerm(newMoonDay(k + index)) !== solarTerm(newMoonDay(k + index + 1))) {
    index += 1
  }
  return index
}

export function toLunar(date: Date): LunarDate {
  const day = julianDayOf(date)
  const solarYear = date.getFullYear()
  const k = Math.floor((day - firstNewMoon) / synodicMonth)
  const nextMonth = newMoonDay(k + 1)
  const monthStart = nextMonth > day ? newMoonDay(k) : nextMonth

  const thisEleventh = eleventhMonthStart(solarYear)
  const beforeEleventh = thisEleventh >= monthStart
  const from = beforeEleventh ? eleventhMonthStart(solarYear - 1) : thisEleventh
  const to = beforeEleventh ? thisEleventh : eleventhMonthStart(solarYear + 1)

  const elapsed = Math.floor((monthStart - from) / 29)
  const leapIndex = to - from > 365 ? leapMonthIndex(from) : Infinity
  const ordinal = elapsed + 11 - (elapsed >= leapIndex ? 1 : 0)
  const month = ordinal > 12 ? ordinal - 12 : ordinal
  const year = (beforeEleventh ? solarYear : solarYear + 1) - (month >= 11 && elapsed < 4 ? 1 : 0)

  return { day: day - monthStart + 1, month, year, leap: elapsed === leapIndex }
}

export function fromLunar({
  day,
  month,
  year,
  leap = false,
}: Omit<LunarDate, "leap"> & { leap?: boolean }): Date | null {
  let start = julianDay(year, 0, 20)
  for (let step = 0; step < 15; step += 1) {
    const lunar = toLunar(dateOfJulianDay(start))
    start -= lunar.day - 1
    if (lunar.year === year && lunar.month === month && lunar.leap === leap) {
      const date = dateOfJulianDay(start + day - 1)
      return toLunar(date).day === day ? date : null
    }
    start += 31
  }
  return null
}

export const canChiYear = (year: number) => `${stems[(year + 6) % 10]} ${branches[(year + 8) % 12]}`

export const canChiDay = (date: Date) => {
  const day = julianDayOf(date)
  return `${stems[(day + 9) % 10]} ${branches[(day + 1) % 12]}`
}

export function vietnameseHoliday(date: Date, lunar = toLunar(date)) {
  const solar = solarHolidays[`${date.getDate()}/${date.getMonth() + 1}`]
  if (solar) return solar
  if (!lunar.leap && lunarHolidays[`${lunar.day}/${lunar.month}`]) {
    return lunarHolidays[`${lunar.day}/${lunar.month}`]
  }
  if (lunar.month !== 12 || lunar.day < 29) return undefined
  const tomorrow = toLunar(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1))
  return tomorrow.month === 1 ? "Giao thừa" : undefined
}
