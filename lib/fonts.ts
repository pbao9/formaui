import { Funnel_Display, Funnel_Sans, Geist_Mono } from "next/font/google"

const display = Funnel_Display({ variable: "--font-funnel-display", subsets: ["latin"] })
const sans = Funnel_Sans({ variable: "--font-funnel-sans", subsets: ["latin"] })
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const fontVariables = `${display.variable} ${sans.variable} ${mono.variable}`
