"use client"

import * as React from "react"
import { cn } from "cn"
import { AlertTriangle, Building2, CheckCircle2, CreditCard, Plus, ShieldCheck, Star, Trash2 } from "lucide-react"

export type PaymentMethodSurfaceVariant = "solid" | "glass"
export type PaymentMethodType = "card" | "bank"
export type PaymentMethodBrand = "visa" | "mastercard" | "amex" | "discover" | "ach" | "sepa"
export type PaymentMethodStatus = "active" | "expiring" | "expired"

export type PaymentMethodItem = {
  id: string
  type: PaymentMethodType
  brand: PaymentMethodBrand
  label: string
  last4: string
  expiry?: string
  status?: PaymentMethodStatus
  isDefault?: boolean
  holderName?: string
}

export type PaymentMethodCardProps = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  title?: string
  subtitle?: string
  methods: PaymentMethodItem[]
  selectedId?: string
  onSelect?: (id: string) => void
  onSetDefault?: (id: string) => void
  onRemove?: (id: string) => void
  onAddMethod?: () => void
  variant?: PaymentMethodSurfaceVariant
}

const brandConfig: Record<PaymentMethodBrand, { text: string; cls: string }> = {
  visa: { text: "VISA", cls: "bg-blue-500/12 text-blue-700 dark:text-blue-300" },
  mastercard: { text: "MC", cls: "bg-orange-500/12 text-orange-700 dark:text-orange-300" },
  amex: { text: "AMEX", cls: "bg-sky-500/12 text-sky-700 dark:text-sky-300" },
  discover: { text: "DISC", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  ach: { text: "ACH", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  sepa: { text: "SEPA", cls: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300" },
}

const expiryStatusConfig: Record<PaymentMethodStatus, { label: string; cls: string }> = {
  active: { label: "Active", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  expiring: { label: "Expiring soon", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  expired: { label: "Expired", cls: "bg-red-500/12 text-red-700 dark:text-red-300" },
}

export function PaymentMethodCard({
  title = "Payment methods",
  subtitle,
  methods,
  selectedId,
  onSelect,
  onSetDefault,
  onRemove,
  onAddMethod,
  variant = "solid",
  className,
  ...props
}: PaymentMethodCardProps) {
  const isGlass = variant === "glass"

  return (
    <div
      data-slot="payment-method-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{title}</h3>
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {onAddMethod && (
          <button
            type="button"
            onClick={onAddMethod}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
            )}
          >
            <Plus className="size-3.5" aria-hidden />
            Add method
          </button>
        )}
      </div>

      {methods.length === 0 ? (
        <div
          className={cn(
            "mt-4 rounded-xl p-6 text-center text-xs text-muted-foreground",
            isGlass ? "glass glass-soft" : "bg-muted/40"
          )}
        >
          No payment methods saved yet.
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {methods.map((method) => {
            const brand = brandConfig[method.brand]
            const status = expiryStatusConfig[method.status ?? "active"]
            const isSelected = selectedId === method.id
            const showWarning = method.status === "expiring" || method.status === "expired"

            return (
              <div
                key={method.id}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5 transition-colors",
                  isGlass
                    ? cn("glass glass-soft", isSelected && "ring-1 ring-primary/60")
                    : cn("border bg-muted/30", isSelected ? "border-primary bg-primary/5" : "border-border/70")
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelect?.(method.id)}
                  aria-pressed={onSelect ? isSelected : undefined}
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    onSelect ? "cursor-pointer" : "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold tracking-wider",
                      brand.cls
                    )}
                  >
                    {brand.text}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-xs font-semibold">{method.label}</span>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        •••• {method.last4}
                      </span>
                      {method.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[10px] font-medium text-primary">
                          <Star className="size-2.5 fill-current" aria-hidden />
                          Default
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        {method.type === "bank" ? (
                          <Building2 className="size-3" aria-hidden />
                        ) : (
                          <CreditCard className="size-3" aria-hidden />
                        )}
                        <span>{method.expiry ? `Expires ${method.expiry}` : "Verified bank account"}</span>
                      </span>
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.2 text-[10px] font-medium", status.cls)}>
                        {showWarning ? (
                          <AlertTriangle className="size-2.5" aria-hidden />
                        ) : (
                          <CheckCircle2 className="size-2.5" aria-hidden />
                        )}
                        {status.label}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5">
                  {onSetDefault && !method.isDefault && method.status !== "expired" && (
                    <button
                      type="button"
                      onClick={() => onSetDefault(method.id)}
                      className={cn(
                        "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
                      )}
                    >
                      Set default
                    </button>
                  )}
                  {onRemove && (
                    <button
                      type="button"
                      onClick={() => onRemove(method.id)}
                      aria-label={`Remove ${method.label} ending in ${method.last4}`}
                      className={cn(
                        "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-red-600 dark:hover:text-red-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        isGlass ? "glass glass-soft glass-hover" : "hover:bg-muted"
                      )}
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4 flex items-center gap-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
        <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
        <span>Encrypted with PCI-DSS Level 1 vault tokenization</span>
      </div>
    </div>
  )
}
