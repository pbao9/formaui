"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, ChevronDown, Search, X } from "lucide-react"
import { Popover as PopoverPrimitive } from "radix-ui"

import {
  phoneCountries,
  phoneCountryList,
  type PhoneCountry,
} from "@/components/forma-ui/phone-countries"

export type { PhoneCountry }

function CountryFlag({
  country,
  baseUrl,
  className,
}: {
  country: PhoneCountry
  baseUrl: string
  className?: string
}) {
  return (
    <img
      src={`${baseUrl}/${country.toLowerCase()}.svg`}
      alt=""
      width={20}
      height={15}
      loading="lazy"
      decoding="async"
      className={cn("h-3.5 w-5 shrink-0 rounded-[2px] object-cover", className)}
    />
  )
}

function group(digits: string, sizes: readonly number[]) {
  const parts: string[] = []
  let rest = digits
  for (const size of sizes) {
    if (!rest) break
    parts.push(rest.slice(0, size))
    rest = rest.slice(size)
  }
  return [...parts, rest].filter(Boolean).join(" ")
}

export type PhoneInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type"
> & {
  defaultCountry?: PhoneCountry
  defaultValue?: string
  flagBaseUrl?: string
  onValueChange?: (value: string, valid: boolean) => void
}

export function PhoneInput({
  defaultCountry = "VN",
  defaultValue = "",
  flagBaseUrl = "/flags",
  onValueChange,
  name,
  placeholder,
  disabled,
  className,
  ...props
}: PhoneInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [country, setCountry] = React.useState<PhoneCountry>(defaultCountry)
  const [digits, setDigits] = React.useState(() => {
    const dial = phoneCountries[defaultCountry].dial
    return defaultValue.startsWith(dial)
      ? `0${defaultValue.slice(dial.length)}`
      : defaultValue.replace(/\D/g, "")
  })

  const toE164 = (nextCountry: PhoneCountry, nextDigits: string) => {
    const national = nextDigits.replace(/^0/, "")
    return {
      value: national ? `${phoneCountries[nextCountry].dial}${national}` : "",
      valid: phoneCountries[nextCountry].valid.test(national),
    }
  }

  const update = (nextCountry: PhoneCountry, nextDigits: string) => {
    setCountry(nextCountry)
    setDigits(nextDigits)
    const { value, valid } = toE164(nextCountry, nextDigits)
    onValueChange?.(value, valid)
  }

  const current = phoneCountries[country]
  const parsed = toE164(country, digits)
  const hasDigits = digits.length > 0

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return phoneCountryList
    return phoneCountryList.filter(
      (item) =>
        item.name.toLowerCase().includes(needle) ||
        item.code.toLowerCase().includes(needle) ||
        item.dial.includes(needle)
    )
  }, [query])

  return (
    <div
      data-slot="phone-input"
      data-valid={hasDigits ? (parsed.valid ? "true" : "false") : undefined}
      className={cn(
        "flex h-11 w-full min-w-0 items-center rounded-lg border border-input bg-card text-card-foreground transition-colors hover:border-foreground/35 focus-within:border-ring has-[input:disabled]:opacity-50 has-[input[aria-invalid=true]]:border-red-600 dark:has-[input[aria-invalid=true]]:border-red-400",
        className
      )}
    >
      <PopoverPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setQuery("")
          else requestAnimationFrame(() => searchRef.current?.focus())
        }}
      >
        <PopoverPrimitive.Trigger
          type="button"
          disabled={disabled}
          aria-label="Country code"
          className="group flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-l-[7px] px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/[0.045] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
        >
          <CountryFlag country={country} baseUrl={flagBaseUrl} />
          <span className="tabular-nums text-xs font-medium text-muted-foreground group-hover:text-foreground">
            {current.dial}
          </span>
          <ChevronDown className="size-3.5 text-muted-foreground/80 transition-transform duration-150 group-data-[state=open]:rotate-180" />
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            side="bottom"
            align="start"
            sideOffset={6}
            collisionPadding={12}
            className="z-50 flex max-h-(--radix-popover-content-available-height) w-72 flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
          >
            <div className="flex shrink-0 items-center gap-2 border-b border-border/70 px-2.5 py-2">
              <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return
                  if (e.key === "Enter" && filtered.length > 0) {
                    e.preventDefault()
                    update(filtered[0].code as PhoneCountry, digits)
                    setOpen(false)
                    setQuery("")
                    requestAnimationFrame(() => inputRef.current?.focus())
                  }
                }}
                placeholder="Search country or code..."
                aria-label="Search country"
                className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("")
                    searchRef.current?.focus()
                  }}
                  className="grid size-5 place-items-center rounded text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>

            <div role="listbox" aria-label="Countries" className="min-h-0 max-h-60 flex-1 overflow-y-auto p-1">
              {filtered.length === 0 ? (
                <div className="px-2.5 py-6 text-center text-xs text-muted-foreground">
                  No matching country
                </div>
              ) : (
                filtered.map((item) => {
                  const code = item.code as PhoneCountry
                  const selected = code === country
                  return (
                    <button
                      key={code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        update(code, digits)
                        setOpen(false)
                        setQuery("")
                        requestAnimationFrame(() => inputRef.current?.focus())
                      }}
                      className={cn(
                        "flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                        selected && "bg-accent/70 text-accent-foreground"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <CountryFlag country={code} baseUrl={flagBaseUrl} />
                        <span className="truncate font-medium">{item.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-xs tabular-nums text-muted-foreground">
                          {item.dial}
                        </span>
                        <span className="grid size-4 place-items-center">
                          {selected && <Check className="size-3.5 text-foreground" />}
                        </span>
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border" />

      <input
        ref={inputRef}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        disabled={disabled}
        placeholder={placeholder ?? current.placeholder}
        value={group(digits, current.groups)}
        onChange={(event) =>
          update(country, event.target.value.replace(/\D/g, "").slice(0, 15))
        }
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base tabular-nums tracking-[0.01em] outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed sm:text-sm"
        {...props}
      />

      {hasDigits && (
        <div className="flex shrink-0 items-center gap-0.5 pr-2">
          {parsed.valid && (
            <span
              aria-label="Valid phone number"
              className="grid size-5 place-items-center rounded-full bg-emerald-500/14 text-emerald-600 dark:text-emerald-400"
            >
              <Check className="size-3" strokeWidth={2.5} />
            </span>
          )}
          {!disabled && (
            <button
              type="button"
              aria-label="Clear phone number"
              onClick={() => {
                update(country, "")
                inputRef.current?.focus()
              }}
              className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {name && <input type="hidden" name={name} value={parsed.value} />}
    </div>
  )
}
