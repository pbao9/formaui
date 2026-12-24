export type VietQrInput = {
  bankBin: string
  account: string
  amount?: number
  note?: string
}

const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`

export function crc16(text: string) {
  let crc = 0xffff
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = ((crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff) >>> 0
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0")
}

export function toTransferNote(note: string) {
  return note
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9 .,-]/g, "")
    .trim()
    .slice(0, 25)
}

export function buildVietQr({ bankBin, account, amount, note }: VietQrInput) {
  const beneficiary = field("00", bankBin) + field("01", account)
  const merchant =
    field("00", "A000000727") + field("01", beneficiary) + field("02", "QRIBFTTA")
  const description = note ? toTransferNote(note) : ""
  const payload = [
    field("00", "01"),
    field("01", amount ? "12" : "11"),
    field("38", merchant),
    field("53", "704"),
    amount ? field("54", String(Math.round(amount))) : "",
    field("58", "VN"),
    description ? field("62", field("08", description)) : "",
    "6304",
  ].join("")
  return payload + crc16(payload)
}
