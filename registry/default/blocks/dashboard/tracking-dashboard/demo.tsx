"use client"

import * as React from "react"

import { TrackingDashboard, type TrackingDashboardProps } from "./tracking-dashboard"

const brand = {
  name: "Waybill",
  detail: "Logistics",
  logo: "tabler:truck-delivery",
  logoClassName: "bg-sky-500 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Shipments", href: "#shipments", icon: "solar:box-linear", badge: "1,286" },
      { label: "Live map", href: "#live-map", icon: "solar:map-point-linear" },
      { label: "Drivers", href: "#drivers", icon: "solar:user-rounded-linear", dot: true },
      { label: "Warehouses", href: "#warehouses", icon: "solar:buildings-2-linear" },
      { label: "Returns", href: "#returns", icon: "solar:restart-linear", badge: 18 },
    ],
  },
]

const user = { name: "Minh Đức", email: "duc@waybill.example", avatar: "/avatars/minhduc.svg" }

const kpis = [
  { id: "transit", label: "In transit", value: 1286, previous: 1204, trend: [1100, 1140, 1180, 1160, 1190, 1204, 1250, 1286] },
  { id: "delivered", label: "Delivered", value: 942, previous: 876 },
  { id: "delayed", label: "Delayed", value: 27, previous: 41, goodWhen: "down" as const },
  { id: "time", label: "Days to deliver", value: 2.4, previous: 2.7, goodWhen: "down" as const },
]

const data = {
  shipments: [
    {
      id: "WB-58213",
      destination: "Đà Nẵng",
      carrier: "North line",
      eta: "Today, 16:00",
      status: "transit" as const,
      events: [
        { title: "Order packed", time: "Mon, 08:10", tone: "success" as const },
        { title: "Left Hà Nội hub", time: "Mon, 21:35", tone: "success" as const },
        { title: "Arrived in Huế", time: "Today, 06:50", tone: "primary" as const },
        { title: "Out for delivery", pending: true },
      ],
    },
    {
      id: "WB-58190",
      destination: "Cần Thơ",
      carrier: "Delta cargo",
      eta: "Tomorrow",
      status: "delayed" as const,
      events: [
        { title: "Order packed", time: "Sun, 14:00", tone: "success" as const },
        { title: "Held at Bình Dương hub", time: "Today, 07:20", description: "Truck breakdown.", tone: "danger" as const },
        { title: "Out for delivery", pending: true },
      ],
    },
    {
      id: "WB-58144",
      destination: "Hải Phòng",
      carrier: "North line",
      eta: "Delivered",
      status: "delivered" as const,
      events: [
        { title: "Order packed", time: "Mon, 07:00", tone: "success" as const },
        { title: "Delivered", time: "Today, 10:05", description: "Signed by the recipient.", tone: "success" as const },
      ],
    },
  ],
  deliveries: {
    title: "Deliveries this week",
    mode: "stacked" as const,
    series: [
      { key: "onTime", label: "On time", color: "#2a78d6" },
      { key: "late", label: "Late", color: "#eb6834" },
    ],
    data: [
      { label: "Mon", values: { onTime: 812, late: 38 } },
      { label: "Tue", values: { onTime: 874, late: 29 } },
      { label: "Wed", values: { onTime: 901, late: 44 } },
      { label: "Thu", values: { onTime: 856, late: 51 } },
      { label: "Fri", values: { onTime: 942, late: 27 } },
    ],
  },
  onTime: {
    title: "On-time rate",
    value: 94,
    unit: "%",
    zones: [
      { from: 0, to: 80, color: "#ef4444", label: "Poor" },
      { from: 80, to: 92, color: "#f59e0b", label: "Watch" },
      { from: 92, to: 100, color: "#10b981", label: "Good" },
    ],
  },
}

export default function TrackingDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Select a tracking number to see its journey.")

  const sidebar: TrackingDashboardProps["sidebar"] = {
    brand,
    sections,
    fleet: [
      { label: "On route", count: 42, color: "#2a78d6" },
      { label: "Loading", count: 11, color: "#eda100" },
      { label: "Idle", count: 6, color: "#94a3b8" },
    ],
    onTrack: () => setMessage("Parcel search is open."),
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    activeHref,
    onNavigate: (item, event) => {
      event.preventDefault()
      if (item.href) setActiveHref(item.href)
      setMessage(`${item.label} is open.`)
    },
  }

  return (
    <TrackingDashboard
      storageKey="tracking-sidebar"
      sidebar={sidebar}
      title="Shipments today"
      description={message}
      kpis={kpis}
      comparison="vs yesterday"
      {...data}
    />
  )
}
