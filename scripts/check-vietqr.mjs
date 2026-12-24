import assert from "node:assert/strict"

import { buildVietQr, crc16, toTransferNote } from "../registry/default/components/vietqr-payment/vietqr.ts"

assert.equal(crc16("123456789"), "29B1")
assert.equal(toTransferNote("Đơn hàng #1024"), "Don hang 1024")

const payload = buildVietQr({ bankBin: "970436", account: "0123456789", amount: 50000 })
assert.ok(payload.startsWith("00020101021238"))
assert.ok(payload.includes("0006970436" + "01100123456789"))
assert.ok(payload.includes("5303704" + "540550000" + "5802VN"))
assert.equal(payload.slice(-4), crc16(payload.slice(0, -4)))

console.log("VietQR payload is well formed.")
