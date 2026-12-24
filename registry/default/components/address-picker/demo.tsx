"use client"

import { AddressPicker } from "./address-picker"

const provinces = [
  { code: "01", name: "Hà Nội" },
  { code: "79", name: "Hồ Chí Minh" },
  { code: "48", name: "Đà Nẵng" },
  { code: "31", name: "Hải Phòng" },
  { code: "92", name: "Cần Thơ" },
  { code: "46", name: "Huế" },
  { code: "56", name: "Khánh Hòa" },
  { code: "68", name: "Lâm Đồng" },
]

const sampleWards: Record<string, { code: string; name: string }[]> = {
  "01": [
    { code: "ba-dinh", name: "Phường Ba Đình" },
    { code: "hoan-kiem", name: "Phường Hoàn Kiếm" },
    { code: "hai-ba-trung", name: "Phường Hai Bà Trưng" },
    { code: "dong-da", name: "Phường Đống Đa" },
    { code: "tay-ho", name: "Phường Tây Hồ" },
    { code: "cau-giay", name: "Phường Cầu Giấy" },
  ],
  "79": [
    { code: "sai-gon", name: "Phường Sài Gòn" },
    { code: "ben-thanh", name: "Phường Bến Thành" },
    { code: "tan-dinh", name: "Phường Tân Định" },
    { code: "xuan-hoa", name: "Phường Xuân Hòa" },
    { code: "cho-lon", name: "Phường Chợ Lớn" },
    { code: "an-khanh", name: "Phường An Khánh" },
  ],
  "48": [
    { code: "hai-chau", name: "Phường Hải Châu" },
    { code: "thanh-khe", name: "Phường Thanh Khê" },
    { code: "son-tra", name: "Phường Sơn Trà" },
    { code: "ngu-hanh-son", name: "Phường Ngũ Hành Sơn" },
  ],
  "31": [
    { code: "hong-bang", name: "Phường Hồng Bàng" },
    { code: "ngo-quyen", name: "Phường Ngô Quyền" },
    { code: "le-chan", name: "Phường Lê Chân" },
  ],
  "92": [
    { code: "ninh-kieu", name: "Phường Ninh Kiều" },
    { code: "cai-rang", name: "Phường Cái Răng" },
    { code: "binh-thuy", name: "Phường Bình Thủy" },
  ],
  "46": [
    { code: "phu-xuan", name: "Phường Phú Xuân" },
    { code: "thuan-hoa", name: "Phường Thuận Hóa" },
    { code: "vy-da", name: "Phường Vỹ Dạ" },
  ],
  "56": [
    { code: "nha-trang", name: "Phường Nha Trang" },
    { code: "bac-nha-trang", name: "Phường Bắc Nha Trang" },
    { code: "cam-ranh", name: "Phường Cam Ranh" },
  ],
  "68": [
    { code: "xuan-huong-da-lat", name: "Phường Xuân Hương - Đà Lạt" },
    { code: "cam-ly-da-lat", name: "Phường Cam Ly - Đà Lạt" },
    { code: "bao-loc", name: "Phường Bảo Lộc" },
  ],
}

export default function AddressPickerDemo() {
  return (
    <AddressPicker
      className="max-w-md"
      provinces={provinces}
      loadWards={(code) => sampleWards[code] ?? []}
    />
  )
}
