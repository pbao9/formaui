"use client"

import * as React from "react"

import { HmisDashboard, type HmisDashboardProps } from "./hmis-dashboard"

const brand = {
  name: "St. Alban’s",
  detail: "Hospital operations",
  logo: "solar:health-bold",
  logoClassName: "bg-teal-700 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Patients", href: "#patients", icon: "solar:users-group-rounded-linear", badge: 214 },
      { label: "Appointments", href: "#appointments", icon: "solar:calendar-linear", badge: 38 },
      { label: "Laboratory", href: "#laboratory", icon: "solar:test-tube-linear", dot: true },
      { label: "Pharmacy", href: "#pharmacy", icon: "solar:pill-linear" },
      { label: "Theatres", href: "#theatres", icon: "solar:stethoscope-linear" },
      { label: "Billing", href: "#billing", icon: "solar:bill-list-linear" },
    ],
  },
]

const wards = [
  { name: "Intensive care", href: "#icu", occupied: 11, beds: 12 },
  { name: "Cardiology", href: "#cardiology", occupied: 19, beds: 24 },
  { name: "Maternity", href: "#maternity", occupied: 9, beds: 18 },
  { name: "Paediatrics", href: "#paediatrics", occupied: 13, beds: 20 },
]

const user = { name: "Dr. Priya Raman", email: "priya@stalbans.example", avatar: "/avatars/priyar.svg" }

const kpis = [
  { id: "inpatients", label: "Inpatients", value: 214, previous: 208 },
  { id: "beds", label: "Beds in use", value: 0.82, previous: 0.79, format: { style: "percent", maximumFractionDigits: 1 } as const, goodWhen: "down" as const },
  { id: "wait", label: "Emergency wait, minutes", value: 23, previous: 31, goodWhen: "down" as const, trend: [38, 41, 36, 33, 35, 29, 27, 23] },
  { id: "surgeries", label: "Operations today", value: 17, previous: 15 },
]

const queue = [
  { id: "1", name: "Marta Nowak", age: 67, reason: "Chest pain", triage: "immediate" as const, waitingMinutes: 2, doctor: "Dr. Okafor" },
  { id: "2", name: "Tomás Rivera", age: 9, reason: "Suspected fracture", triage: "urgent" as const, waitingMinutes: 18, doctor: "Dr. Lind" },
  { id: "3", name: "Aiko Tanaka", age: 34, reason: "High fever", triage: "urgent" as const, waitingMinutes: 24 },
  { id: "4", name: "Samuel Osei", age: 41, reason: "Hand laceration", triage: "standard" as const, waitingMinutes: 37 },
]

const beds = [
  { id: "ICU 1", status: "occupied" as const, patient: "H. Berg" },
  { id: "ICU 2", status: "occupied" as const, patient: "L. Costa" },
  { id: "ICU 3", status: "occupied" as const, patient: "P. Singh" },
  { id: "ICU 4", status: "occupied" as const, patient: "R. Meyer" },
  { id: "ICU 5", status: "cleaning" as const },
  { id: "ICU 6", status: "occupied" as const, patient: "A. Haddad" },
  { id: "ICU 7", status: "free" as const },
  { id: "ICU 8", status: "occupied" as const, patient: "J. Novák" },
  { id: "ICU 9", status: "occupied" as const, patient: "E. Sato" },
  { id: "ICU 10", status: "occupied" as const, patient: "M. Dubois" },
  { id: "ICU 11", status: "occupied" as const, patient: "K. Mensah" },
  { id: "ICU 12", status: "occupied" as const, patient: "S. Kaya" },
]

const admissions = [
  { label: "Mon", value: 42 },
  { label: "Tue", value: 38 },
  { label: "Wed", value: 45 },
  { label: "Thu", value: 51 },
  { label: "Fri", value: 47 },
  { label: "Sat", value: 33 },
  { label: "Sun", value: 36 },
]

const onCall = [
  { name: "Dr. Ngozi Okafor", role: "Cardiology", until: "20:00" },
  { name: "Dr. Sara Lind", role: "Paediatrics", until: "22:00" },
  { name: "Dr. Jonas Weber", role: "Anaesthesia", until: "08:00" },
]

export default function HmisDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Intensive care has one bed left.")

  const sidebar: HmisDashboardProps["sidebar"] = {
    brand,
    sections,
    wards,
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    emergency: {
      label: "Emergency admission",
      onSelect: () => setMessage("The emergency admission form is open."),
    },
    activeHref,
    onNavigate: (item, event) => {
      event.preventDefault()
      if (item.href) setActiveHref(item.href)
      setMessage(`${item.label} is open.`)
    },
  }

  return (
    <HmisDashboard
      storageKey="hmis-sidebar"
      sidebar={sidebar}
      title="Hospital overview"
      description={message}
      kpis={kpis}
      comparison="vs yesterday"
      queue={queue}
      ward={{ name: "Intensive care", beds }}
      admissions={{
        title: "Admissions this week",
        value: "292",
        delta: 4.3,
        deltaLabel: "vs last week",
        data: admissions,
        color: "#0f766e",
      }}
      onCall={onCall}
    />
  )
}
