"use client"

import * as React from "react"
import { Download } from "lucide-react"
import { SignaturePad, type SignaturePadVariant } from "./signature-pad"

const PEN_COLORS = [
  { label: "Auto", value: undefined, swatch: "bg-foreground" },
  { label: "Indigo", value: "#4f46e5", swatch: "bg-indigo-600" },
  { label: "Emerald", value: "#059669", swatch: "bg-emerald-600" },
] as const

export default function SignaturePadDemo() {
  const [variant, setVariant] = React.useState<SignaturePadVariant>("solid")
  const [penColor, setPenColor] = React.useState<string | undefined>(undefined)
  const [penWidth, setPenWidth] = React.useState<number>(2.5)
  const [signatureUrl, setSignatureUrl] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div role="radiogroup" aria-label="Pen color" className="inline-flex items-center gap-1 rounded-full border bg-card px-2 py-1">
            {PEN_COLORS.map((item) => (
              <button
                key={item.label}
                type="button"
                role="radio"
                aria-label={item.label}
                aria-checked={penColor === item.value}
                onClick={() => setPenColor(item.value)}
                className={`grid size-5 cursor-pointer place-items-center rounded-full transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  penColor === item.value ? "ring-2 ring-ring ring-offset-1 ring-offset-background" : ""
                }`}
              >
                <span className={`size-3.5 rounded-full ${item.swatch}`} aria-hidden />
              </button>
            ))}
          </div>

          <div role="radiogroup" aria-label="Pen width" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
            {[
              { label: "Fine", width: 1.5 },
              { label: "Medium", width: 2.5 },
              { label: "Bold", width: 4 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                role="radio"
                aria-checked={penWidth === item.width}
                onClick={() => setPenWidth(item.width)}
                className={`cursor-pointer rounded-full px-2.5 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  penWidth === item.width ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950/60"
            : ""
        }
      >
        <SignaturePad
          penColor={penColor}
          penWidth={penWidth}
          height={190}
          variant={variant}
          onChange={setSignatureUrl}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {signatureUrl
            ? `PNG ready (${Math.round((signatureUrl.length * 3) / 4 / 1024)} KB)`
            : "No signature captured yet"}
        </span>
        {signatureUrl && (
          <a
            href={signatureUrl}
            download="signature.png"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Download className="size-3.5" aria-hidden />
            Download PNG
          </a>
        )}
      </div>
    </div>
  )
}
