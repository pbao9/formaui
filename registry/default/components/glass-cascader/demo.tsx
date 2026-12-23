"use client"

import { GlassCascader } from "./glass-cascader"

const places = [
  {
    value: "vietnam",
    label: "Vietnam",
    children: [
      {
        value: "hanoi",
        label: "Hanoi",
        children: [
          { value: "hoan-kiem", label: "Hoàn Kiếm" },
          { value: "tay-ho", label: "Tây Hồ" },
          { value: "ba-dinh", label: "Ba Đình" },
        ],
      },
      {
        value: "da-nang",
        label: "Da Nang",
        children: [
          { value: "hai-chau", label: "Hải Châu" },
          { value: "son-tra", label: "Sơn Trà" },
        ],
      },
    ],
  },
  {
    value: "japan",
    label: "Japan",
    children: [
      {
        value: "tokyo",
        label: "Tokyo",
        children: [
          { value: "shibuya", label: "Shibuya" },
          { value: "taito", label: "Taitō" },
        ],
      },
      { value: "kyoto", label: "Kyoto" },
    ],
  },
  { value: "iceland", label: "Iceland", disabled: true },
]

export default function GlassCascaderDemo() {
  return (
    <div className="glass w-full max-w-xs space-y-1.5 rounded-3xl p-6">
      <label htmlFor="district" className="text-sm font-medium">
        District
      </label>
      <GlassCascader
        id="district"
        options={places}
        defaultValue={["vietnam", "hanoi", "tay-ho"]}
        placeholder="Choose a district"
      />
    </div>
  )
}
