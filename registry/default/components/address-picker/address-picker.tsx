"use client"

import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/forma-ui/input"
import { Label } from "@/components/forma-ui/label"
import { SelectSearch, type SelectSearchGroup } from "@/components/forma-ui/select-search"

export type AddressUnit = { code: string; name: string }

export type Address = { provinceCode: string; wardCode: string; street: string }

const emptyAddress: Address = { provinceCode: "", wardCode: "", street: "" }
const emptyWards: AddressUnit[] = []

const defaultLabels = {
  province: "Tỉnh / Thành phố",
  ward: "Phường / Xã",
  street: "Số nhà, đường",
}

const defaultPlaceholders = {
  province: "Chọn tỉnh / thành phố",
  provinceSearch: "Tìm tỉnh / thành phố...",
  ward: "Chọn phường / xã",
  wardSearch: "Tìm phường / xã...",
  street: "Số nhà, tên đường",
  empty: "Không tìm thấy kết quả.",
  loading: "Đang tải...",
}

export type AddressPickerProps = {
  provinces: AddressUnit[]
  loadWards: (provinceCode: string) => AddressUnit[] | Promise<AddressUnit[]>
  value?: Address
  defaultValue?: Address
  onValueChange?: (address: Address) => void
  labels?: Partial<typeof defaultLabels>
  placeholders?: Partial<typeof defaultPlaceholders>
  disabled?: boolean
  className?: string
}

export function AddressPicker({
  provinces,
  loadWards,
  value,
  defaultValue = emptyAddress,
  onValueChange,
  labels,
  placeholders,
  disabled,
  className,
}: AddressPickerProps) {
  const id = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  const address = value ?? internal
  const [retryCount, setRetryCount] = React.useState(0)
  const [loaded, setLoaded] = React.useState<{
    code: string
    wards: AddressUnit[]
    failed?: boolean
  }>({ code: "", wards: [] })
  const loader = React.useRef(loadWards)

  const fieldLabels = { ...defaultLabels, ...labels }
  const fieldPlaceholders = { ...defaultPlaceholders, ...placeholders }
  const pending = address.provinceCode !== "" && loaded.code !== address.provinceCode

  React.useEffect(() => {
    loader.current = loadWards
  }, [loadWards])

  React.useEffect(() => {
    const code = address.provinceCode
    if (!code) return
    let stale = false
    Promise.resolve()
      .then(() => loader.current(code))
      .then(
        (wards) => !stale && setLoaded({ code, wards }),
        () => !stale && setLoaded({ code, wards: [], failed: true })
      )
    return () => {
      stale = true
    }
  }, [address.provinceCode, retryCount])

  const change = (patch: Partial<Address>) => {
    const next = { ...address, ...patch }
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  const wards = loaded.code === address.provinceCode ? loaded.wards : emptyWards
  const failed = Boolean(loaded.failed && loaded.code === address.provinceCode)

  const provinceGroups = React.useMemo<SelectSearchGroup[]>(
    () => [
      {
        options: provinces.map((province) => ({
          value: province.code,
          label: province.name,
          keywords: [province.code],
        })),
      },
    ],
    [provinces]
  )

  const wardGroups = React.useMemo<SelectSearchGroup[]>(
    () => [
      {
        options: wards.map((ward) => ({
          value: ward.code,
          label: ward.name,
          keywords: [ward.code],
        })),
      },
    ],
    [wards]
  )

  return (
    <div
      data-slot="address-picker"
      className={cn("grid w-full gap-x-3 gap-y-4 sm:grid-cols-2", className)}
    >
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-province`}>{fieldLabels.province}</Label>
        <SelectSearch
          id={`${id}-province`}
          groups={provinceGroups}
          value={address.provinceCode}
          disabled={disabled}
          placeholder={fieldPlaceholders.province}
          searchPlaceholder={fieldPlaceholders.provinceSearch}
          emptyMessage={fieldPlaceholders.empty}
          onValueChange={(nextCode) => {
            if (nextCode === address.provinceCode) return
            change({ provinceCode: nextCode, wardCode: "" })
          }}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${id}-ward`}>{fieldLabels.ward}</Label>
        <SelectSearch
          id={`${id}-ward`}
          groups={wardGroups}
          value={address.wardCode}
          disabled={disabled || !address.provinceCode || pending || wards.length === 0}
          aria-busy={pending}
          aria-invalid={failed || undefined}
          placeholder={pending ? fieldPlaceholders.loading : fieldPlaceholders.ward}
          searchPlaceholder={fieldPlaceholders.wardSearch}
          emptyMessage={fieldPlaceholders.empty}
          onValueChange={(nextCode) => change({ wardCode: nextCode })}
        />
      </div>

      {failed && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 text-xs text-destructive sm:col-span-2"
        >
          <span>Không tải được danh sách phường / xã.</span>
          <button
            type="button"
            onClick={() => {
              setLoaded({ code: "", wards: [] })
              setRetryCount((count) => count + 1)
            }}
            className="cursor-pointer font-medium underline underline-offset-4 hover:text-destructive/80"
          >
            Thử lại
          </button>
        </div>
      )}

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${id}-street`}>{fieldLabels.street}</Label>
        <Input
          id={`${id}-street`}
          autoComplete="street-address"
          disabled={disabled}
          placeholder={fieldPlaceholders.street}
          value={address.street}
          onChange={(event) => change({ street: event.target.value })}
        />
      </div>
    </div>
  )
}
