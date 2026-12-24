"use client"

import * as React from "react"
import { cn } from "cn"
import { encode } from "uqr"

import { CopyButton } from "@/components/forma-ui/copy-button"
import { buildVietQr, toTransferNote } from "@/components/forma-ui/vietqr"

export type VietQrPaymentProps = React.ComponentProps<"div"> & {
  bankBin: string
  bankName: string
  account: string
  accountName: string
  amount?: number
  note?: string
}

export function VietQrPayment({
  bankBin,
  bankName,
  account,
  accountName,
  amount,
  note,
  className,
  ...props
}: VietQrPaymentProps) {
  const { data, size } = encode(buildVietQr({ bankBin, account, amount, note }), {
    ecc: "M",
    border: 2,
  })
  const path = data
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")))
    .join("")

  const rows = [
    { label: "Chủ tài khoản", value: accountName },
    { label: "Số tài khoản", value: account, copy: account },
    note ? { label: "Nội dung", value: toTransferNote(note), copy: toTransferNote(note) } : null,
  ].filter((row) => row !== null)

  return (
    <div
      data-slot="vietqr-payment"
      className={cn(
        "w-full max-w-xs overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]",
        className
      )}
      {...props}
    >
      <div className="flex flex-col items-center gap-3 bg-primary/8 px-5 pt-5 pb-4 text-center">
        <p className="text-sm font-medium text-muted-foreground">{bankName}</p>
        {amount !== undefined && (
          <div className="flex items-center gap-1">
            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {new Intl.NumberFormat("vi-VN").format(amount)} ₫
            </p>
            <CopyButton
              value={String(amount)}
              label="Sao chép số tiền"
              className="border-0 bg-transparent"
            />
          </div>
        )}
        <svg
          role="img"
          aria-label={`Mã VietQR chuyển khoản tới ${accountName}`}
          viewBox={`0 0 ${size} ${size}`}
          shapeRendering="crispEdges"
          className="w-full max-w-52 rounded-2xl bg-white p-1 text-black"
        >
          <path d={path} fill="currentColor" />
        </svg>
      </div>
      <dl className="divide-y px-5 py-1 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex min-h-11 items-center gap-2 py-1">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 flex-1 text-right font-medium break-words">{row.value}</dd>
            {"copy" in row && row.copy && (
              <CopyButton value={row.copy} label={`Sao chép ${row.label.toLowerCase()}`} />
            )}
          </div>
        ))}
      </dl>
    </div>
  )
}
