"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Mail,
  Monitor,
  Smartphone,
  Sparkles,
} from "lucide-react"

export type EmailTemplateSurfaceVariant = "solid" | "glass"
export type EmailExportFormat = "html" | "jsx" | "tsx"
export type EmailTemplateCategory = "promo" | "invoice" | "otp" | "marketing" | "onboarding"

export type EmailFooterLink = {
  label: string
  href: string
}

export type EmailTemplateConfig = {
  brandName: string
  brandUrl: string
  logoUrl: string
  logoAlt: string
  bannerUrl?: string
  bannerAlt?: string
  accentColor?: string
  accentSoftBg?: string
  footerTheme?: "dark" | "light" | "brand"
  title: string
  greetingPrefix?: string
  recipientPlaceholder?: string
  bodyHtml: string
  promoCode?: string
  ctaLabel?: string
  ctaUrl?: string
  footerLinks?: EmailFooterLink[]
  companyName: string
  address?: string
  hotline?: string
  phone?: string
  taxId?: string
  supportEmail?: string
  tagline?: string
  unsubscribeUrl?: string
  privacyUrl?: string
  sampleVariables?: Record<string, string>
}

export type EmailTemplatePreset = {
  id: string
  name: string
  componentName: string
  category: EmailTemplateCategory
  themeLabel: string
  accentColor: string
  html: string
  sampleVariables?: Record<string, string>
}

export type EmailTemplateProps = Omit<React.ComponentProps<"div">, "children"> & {
  config?: EmailTemplateConfig
  presets?: EmailTemplatePreset[]
  defaultPresetId?: string
  variant?: EmailTemplateSurfaceVariant
  defaultTab?: "preview" | EmailExportFormat
}

const FORMA_LOGO_LIGHT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 40" width="180" height="40" fill="none"><g transform="translate(8, 6)"><path d="M0 0h14v14H0z" fill="#2f55f5"/><path d="M14 14V0a14 14 0 0 1 14 14z" fill="#ffb52e"/><path d="M0 14h14v14A14 14 0 0 1 0 14z" fill="#f4604f"/></g><text x="48" y="27" fill="#111827" font-family="Google Sans, Inter, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="-0.4">Forma UI</text></svg>'
  )

const FORMA_LOGO_DARK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 40" width="180" height="40" fill="none"><g transform="translate(8, 6)"><path d="M0 0h14v14H0z" fill="#6084ff"/><path d="M14 14V0a14 14 0 0 1 14 14z" fill="#ffb52e"/><path d="M0 14h14v14A14 14 0 0 1 0 14z" fill="#f4604f"/></g><text x="48" y="27" fill="#f8fafc" font-family="Google Sans, Inter, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="-0.4">Forma UI</text></svg>'
  )

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function interpolateVars(input: string, vars?: Record<string, string>) {
  if (!vars) return input
  return input.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
    key in vars ? vars[key] : match
  )
}

function toCamel(prop: string) {
  return prop.trim().replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())
}

function styleStringToObject(styleStr: string) {
  const entries = styleStr
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((decl) => {
      const colonIdx = decl.indexOf(":")
      if (colonIdx === -1) return null
      const key = toCamel(decl.slice(0, colonIdx))
      const value = decl.slice(colonIdx + 1).trim()
      return `${key}: ${JSON.stringify(value)}`
    })
    .filter(Boolean)
  return `{{ ${entries.join(", ")} }}`
}

function snakeToCamel(name: string) {
  return name.replace(/_([a-z])/g, (_, ch: string) => ch.toUpperCase())
}

function convertHtmlToReactComponent(html: string, componentName: string, typed: boolean): string {
  const varMatches = [...html.matchAll(/\{\{(\w+)\}\}/g)]
  const uniqueVars = Array.from(new Set(varMatches.map((m) => m[1])))

  let body = html
    .replace(/\bclass="/g, 'className="')
    .replace(/\bcellspacing="(\d+)"/g, "cellSpacing={$1}")
    .replace(/\bcellpadding="(\d+)"/g, "cellPadding={$1}")
    .replace(/\bborder="(\d+)"/g, "border={$1}")
    .replace(/\bwidth="(\d+)"/g, "width={$1}")
    .replace(/\bheight="(\d+)"/g, "height={$1}")
    .replace(/\bcolspan="(\d+)"/g, "colSpan={$1}")
    .replace(/\bvalign="/g, 'vAlign="')
    .replace(/\bbgcolor="[^"]*"/g, "")
    .replace(/\brel="noopener"/g, 'rel="noopener noreferrer"')
    .replace(/style="([^"]*)"/g, (_, s: string) => `style=${styleStringToObject(s)}`)
    .replace(/&nbsp;/g, '{"\\u00A0"}')
    .replace(/&middot;/g, '{"\\u00B7"}')
    .replace(/href="\{\{(\w+)\}\}"/g, (_, v: string) => `href={${snakeToCamel(v)}}`)
    .replace(/\{\{(\w+)\}\}/g, (_, v: string) => `{${snakeToCamel(v)}}`)

  body = body
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n")

  const propDefs = uniqueVars.map((v) => ({
    prop: snakeToCamel(v),
    placeholder: `{{${v}}}`,
  }))

  const propsTypeBlock =
    typed && propDefs.length
      ? `export type ${componentName}Props = {\n${propDefs.map((p) => `  ${p.prop}?: string`).join("\n")}\n}\n\n`
      : ""

  const paramsBlock = propDefs.length
    ? `{\n${propDefs.map((p) => `  ${p.prop} = "${p.placeholder}",`).join("\n")}\n}${typed ? `: ${componentName}Props` : ""}`
    : ""

  return `import * as React from "react"\n\n${propsTypeBlock}export function ${componentName}(${paramsBlock}) {\n  return (\n${body}\n  )\n}`
}

export function generateEmailHtml(
  config: EmailTemplateConfig,
  options?: { interpolate?: boolean }
): string {
  const accent = config.accentColor ?? "#2f55f5"
  const accentSoft = config.accentSoftBg ?? "#eef2ff"
  const footerTheme = config.footerTheme ?? "dark"
  const greetingPrefix = config.greetingPrefix ?? "Kính chào"
  const recipient = config.recipientPlaceholder ?? "{{client_name}}"
  const ctaUrl = config.ctaUrl ?? "{{frontend_url}}"
  const footerLinks = config.footerLinks ?? []

  const ft =
    footerTheme === "light"
      ? {
          bg: "#f8fafc",
          borderTop: "1px solid #e2e8f0",
          heading: "#0f172a",
          text: "#475569",
          muted: "#64748b",
          linkBg: "#ffffff",
          linkBorder: "1px solid #e2e8f0",
          linkColor: "#0f172a",
          divider: "#e2e8f0",
        }
      : footerTheme === "brand"
        ? {
            bg: accent,
            borderTop: "none",
            heading: "#ffffff",
            text: "rgba(255,255,255,0.9)",
            muted: "rgba(255,255,255,0.75)",
            linkBg: "rgba(255,255,255,0.14)",
            linkBorder: "1px solid rgba(255,255,255,0.22)",
            linkColor: "#ffffff",
            divider: "rgba(255,255,255,0.2)",
          }
        : {
            bg: "#0f172a",
            borderTop: `3px solid ${accent}`,
            heading: "#f8fafc",
            text: "#cbd5e1",
            muted: "#94a3b8",
            linkBg: "#1e293b",
            linkBorder: "1px solid #334155",
            linkColor: "#f8fafc",
            divider: "#1e293b",
          }

  const footerLinksHtml = footerLinks
    .map(
      (link) =>
        `<a style="box-sizing: border-box; display: inline-block; margin: 0 4px 8px 4px; padding: 6px 14px; border-radius: 9999px; background-color: ${ft.linkBg}; border: ${ft.linkBorder}; font-size: 12px; line-height: 16px; font-weight: 500; color: ${ft.linkColor}; text-decoration: none; white-space: nowrap;" href="${escapeHtml(link.href)}" target="_blank" rel="noopener">${escapeHtml(link.label)}</a>`
    )
    .join("")

  const contactParts: string[] = []
  if (config.hotline) {
    const cleanTel = config.hotline.replace(/[^\d+]/g, "")
    contactParts.push(
      `<span style="box-sizing: border-box; white-space: nowrap;">Hotline: <a style="box-sizing: border-box; color: ${ft.heading}; text-decoration: none;" href="tel:${cleanTel}">${escapeHtml(config.hotline)}</a></span>`
    )
  }
  if (config.phone) {
    contactParts.push(
      `<span style="box-sizing: border-box; white-space: nowrap;">Tel: ${escapeHtml(config.phone)}</span>`
    )
  }
  if (config.supportEmail) {
    contactParts.push(
      `<span style="box-sizing: border-box; white-space: nowrap;"><a style="box-sizing: border-box; color: ${ft.heading}; text-decoration: none;" href="mailto:${escapeHtml(config.supportEmail)}">${escapeHtml(config.supportEmail)}</a></span>`
    )
  }
  if (config.taxId) {
    contactParts.push(
      `<span style="box-sizing: border-box; white-space: nowrap;">MST: ${escapeHtml(config.taxId)}</span>`
    )
  }

  const legalParts: string[] = []
  if (config.privacyUrl) {
    legalParts.push(
      `<a style="box-sizing: border-box; color: ${ft.muted}; text-decoration: underline;" href="${escapeHtml(config.privacyUrl)}" target="_blank" rel="noopener">Privacy Policy</a>`
    )
  }
  if (config.unsubscribeUrl) {
    legalParts.push(
      `<a style="box-sizing: border-box; color: ${ft.muted}; text-decoration: underline;" href="${escapeHtml(config.unsubscribeUrl)}" target="_blank" rel="noopener">Unsubscribe</a>`
    )
  }

  const bannerBlock = config.bannerUrl
    ? `
                <table class="tg-banner" style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; margin: 24px auto 0 auto;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" align="center">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; border-radius: 12px; overflow: hidden; font-size: 0; line-height: 0;" align="center">
                        <img class="tg-banner-img" style="box-sizing: border-box; display: block; width: 100%; max-width: 100%; height: auto; border: none; border-radius: 12px;" src="${escapeHtml(config.bannerUrl)}" alt="${escapeHtml(config.bannerAlt ?? config.brandName)}" width="544" />
                      </td>
                    </tr>
                  </tbody>
                </table>`
    : ""

  const promoBlock = config.promoCode
    ? `
                <table style="box-sizing: border-box; margin: 24px auto;" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td class="tg-code" style="box-sizing: border-box; background-color: ${accentSoft}; border: 2px dashed ${accent}; border-radius: 8px; padding: 12px 18px;" align="center" bgcolor="${accentSoft}">
                        <span class="tg-code-t" style="box-sizing: border-box; font-family: 'Courier New', monospace; font-size: 22px; font-weight: bold; letter-spacing: 3px; color: ${accent};">${escapeHtml(config.promoCode)}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>`
    : ""

  const ctaBlock = config.ctaLabel
    ? `
                <table class="tg-btn" style="box-sizing: border-box; margin: 8px auto 24px auto;" role="presentation" cellspacing="0" cellpadding="0" align="center">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; background-color: ${accent}; border-radius: 60px;" align="center" bgcolor="${accent}">
                        <a style="box-sizing: border-box; display: inline-block; padding: 12px 32px; border-radius: 60px; font-family: 'Google Sans', 'Google Sans Text', Roboto, Arial, sans-serif; font-size: 16px; line-height: 24px; font-weight: 500; color: #ffffff; text-align: center; text-decoration: none; word-break: keep-all; width: auto;" href="${escapeHtml(ctaUrl)}" target="_blank" rel="noopener">${escapeHtml(config.ctaLabel)}</a>
                      </td>
                    </tr>
                  </tbody>
                </table>`
    : ""

  const raw = `<table style="box-sizing: border-box; border-collapse: collapse; width: 100%;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
  <tbody>
    <tr>
      <td class="tg-wrap" style="box-sizing: border-box; padding: 32px 16px; font-family: 'Google Sans', 'Google Sans Text', Roboto, Arial, sans-serif;" align="center" valign="top">
        <table class="tg-card" style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e6e6ea; border-radius: 20px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#ffffff">
          <tbody>
            <tr class="Header">
              <td class="tg-hd" style="box-sizing: border-box; padding: 36px 28px 4px 28px; text-align: center;" align="center" valign="top">
                <a style="box-sizing: border-box; display: inline-block;" href="${escapeHtml(config.brandUrl)}" target="_blank" rel="noopener">
                  <img class="tg-logo" style="box-sizing: border-box; display: block; width: 180px; max-width: 100%; height: auto; margin: 0 auto; border: none;" src="${escapeHtml(config.logoUrl)}" alt="${escapeHtml(config.logoAlt)}" width="180" />
                </a>${bannerBlock}
                <table style="box-sizing: border-box; border-collapse: collapse; width: 50%; margin: 20px auto 0 auto;" role="presentation" border="0" width="50%" cellspacing="0" cellpadding="0" align="center">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; height: 1px; font-size: 0; line-height: 0; background-color: #e6e6ea;" height="1">&nbsp;</td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr class="NoiDungKM">
              <td class="tg-body" style="box-sizing: border-box; padding: 24px 28px 32px 28px; background-color: #ffffff; font-family: 'Google Sans', 'Google Sans Text', Roboto, Arial, sans-serif; font-size: 15px; line-height: 24px; color: #1a1a1a;" valign="top" bgcolor="#ffffff">
                <p class="tg-title" style="box-sizing: border-box; margin: 0 0 16px 0; font-size: 24px; line-height: 32px; font-weight: bold; text-align: center; color: #1a1a1a;">${escapeHtml(config.title)}</p>
                <p style="box-sizing: border-box; margin: 0 0 16px 0;">${escapeHtml(greetingPrefix)} <strong style="box-sizing: border-box;">${escapeHtml(recipient)}</strong>,</p>
                <p style="box-sizing: border-box; margin: 0 0 16px 0;">${config.bodyHtml}</p>${promoBlock}${ctaBlock}
              </td>
            </tr>
            <tr class="Footer">
              <td class="tg-ft" style="box-sizing: border-box; padding: 32px 28px 28px 28px; background-color: ${ft.bg}; border-top: ${ft.borderTop}; border-radius: 0 0 19px 19px; font-family: 'Google Sans', 'Google Sans Text', Roboto, Arial, sans-serif; text-align: center;" align="center" valign="top" bgcolor="${ft.bg}">
                ${footerLinksHtml ? `<p style="box-sizing: border-box; margin: 0 0 16px 0; font-size: 0; line-height: 0; text-align: center;">${footerLinksHtml}</p>` : ""}
                <p style="box-sizing: border-box; margin: 0 0 6px 0; font-size: 13px; line-height: 20px; font-weight: 600; letter-spacing: 0.2px; color: ${ft.heading}; text-align: center;">${escapeHtml(config.companyName)}</p>
                ${config.address ? `<p style="box-sizing: border-box; margin: 0 0 8px 0; font-size: 12px; line-height: 18px; color: ${ft.muted}; text-align: center;">${escapeHtml(config.address)}</p>` : ""}
                ${contactParts.length ? `<p style="box-sizing: border-box; margin: 0 0 14px 0; font-size: 12px; line-height: 20px; color: ${ft.text}; text-align: center;">${contactParts.join(" &nbsp;&middot;&nbsp; ")}</p>` : ""}
                <table style="box-sizing: border-box; border-collapse: collapse; width: 100%; margin: 0 auto 14px auto;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; height: 1px; font-size: 0; line-height: 0; background-color: ${ft.divider};" height="1">&nbsp;</td>
                    </tr>
                  </tbody>
                </table>
                ${config.tagline ? `<p style="box-sizing: border-box; margin: 0 0 6px 0; font-size: 11px; line-height: 18px; color: ${ft.muted}; text-align: center;">${escapeHtml(config.tagline)}</p>` : ""}
                ${legalParts.length ? `<p style="box-sizing: border-box; margin: 0; font-size: 11px; line-height: 18px; color: ${ft.muted}; text-align: center;">${legalParts.join(" &nbsp;&middot;&nbsp; ")}</p>` : ""}
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>`

  return options?.interpolate ? interpolateVars(raw, config.sampleVariables) : raw
}

export function generateEmailJsx(config: EmailTemplateConfig): string {
  return convertHtmlToReactComponent(generateEmailHtml(config), "PromoEmail", false)
}

export function generateEmailTsx(config: EmailTemplateConfig): string {
  return convertHtmlToReactComponent(generateEmailHtml(config), "PromoEmail", true)
}

const promoClassicHtml = generateEmailHtml({
  brandName: "Forma UI",
  brandUrl: "https://formaui.dev",
  logoUrl: FORMA_LOGO_LIGHT,
  logoAlt: "Forma UI",
  bannerUrl:
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1088&q=80",
  bannerAlt: "Forma UI Enterprise Cloud Infrastructure",
  accentColor: "#2f55f5",
  accentSoftBg: "#eef2ff",
  footerTheme: "dark",
  title: "ƯU ĐÃI THÁNG 10",
  greetingPrefix: "Kính chào",
  recipientPlaceholder: "{{client_name}}",
  bodyHtml:
    "Forma UI gửi tặng Quý khách mã giảm <strong>30%</strong> cho mọi gói Enterprise Cloud đăng ký mới hoặc gia hạn trong tháng 10.",
  promoCode: "{{promo_code}}",
  ctaLabel: "Đăng ký ngay",
  ctaUrl: "{{frontend_url}}",
  footerLinks: [
    { label: "Components", href: "https://formaui.dev/components" },
    { label: "Enterprise Suite", href: "https://formaui.dev/docs" },
    { label: "Blocks", href: "https://formaui.dev/blocks" },
    { label: "Documentation", href: "https://formaui.dev/docs/installation" },
  ],
  companyName: "Forma UI Technologies",
  address: "District 1, Ho Chi Minh City, Vietnam",
  hotline: "0919.768.789",
  supportEmail: "support@formaui.dev",
  tagline: "© 2026 Forma UI. All rights reserved.",
  privacyUrl: "https://formaui.dev/privacy",
  unsubscribeUrl: "{{unsubscribe_url}}",
})

const invoiceReceiptHtml = `<table style="box-sizing: border-box; border-collapse: collapse; width: 100%;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
  <tbody>
    <tr>
      <td style="box-sizing: border-box; padding: 32px 16px; font-family: 'Google Sans', Inter, Roboto, Arial, sans-serif;" align="center" valign="top">
        <table style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#ffffff">
          <tbody>
            <tr>
              <td style="box-sizing: border-box; padding: 28px 28px 20px 28px; border-bottom: 1px solid #e2e8f0;">
                <table style="box-sizing: border-box; border-collapse: collapse; width: 100%;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td align="left" valign="middle">
                        <img style="box-sizing: border-box; display: block; width: 150px; height: auto; border: none;" src="${FORMA_LOGO_LIGHT}" alt="Forma UI" width="150" />
                      </td>
                      <td align="right" valign="middle">
                        <span style="box-sizing: border-box; display: inline-block; padding: 4px 12px; border-radius: 9999px; background-color: #ecfdf5; border: 1px solid #a7f3d0; font-size: 11px; font-weight: 700; letter-spacing: 0.6px; color: #047857;">PAID RECEIPT</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 28px;">
                <p style="box-sizing: border-box; margin: 0 0 6px 0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b;">Invoice {{invoice_number}}</p>
                <p style="box-sizing: border-box; margin: 0 0 20px 0; font-size: 28px; line-height: 36px; font-weight: 700; color: #0f172a;">{{total_amount}}</p>
                <table style="box-sizing: border-box; border-collapse: collapse; width: 100%; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 24px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; padding: 14px 16px; font-size: 12px; color: #64748b;">
                        Billed to<br /><strong style="color: #0f172a; font-size: 13px;">{{client_name}}</strong>
                      </td>
                      <td style="box-sizing: border-box; padding: 14px 16px; font-size: 12px; color: #64748b;" align="right">
                        Payment date<br /><strong style="color: #0f172a; font-size: 13px;">{{payment_date}}</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table style="box-sizing: border-box; border-collapse: collapse; width: 100%; font-size: 13px; color: #334155;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-weight: 600; color: #64748b;">Description</td>
                      <td style="box-sizing: border-box; padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-weight: 600; color: #64748b;" align="right">Amount</td>
                    </tr>
                    <tr>
                      <td style="box-sizing: border-box; padding: 12px 0; border-bottom: 1px solid #f1f5f9;">Enterprise ERP + CRM Suite (40 seats)</td>
                      <td style="box-sizing: border-box; padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #0f172a;" align="right">$3,400.00</td>
                    </tr>
                    <tr>
                      <td style="box-sizing: border-box; padding: 12px 0; border-bottom: 1px solid #f1f5f9;">Priority SLA &amp; Dedicated Support</td>
                      <td style="box-sizing: border-box; padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-weight: 600; color: #0f172a;" align="right">$450.00</td>
                    </tr>
                    <tr>
                      <td style="box-sizing: border-box; padding: 12px 0; color: #64748b;">VAT (8%)</td>
                      <td style="box-sizing: border-box; padding: 12px 0; color: #64748b;" align="right">$308.00</td>
                    </tr>
                    <tr>
                      <td style="box-sizing: border-box; padding: 14px 0 0 0; border-top: 2px solid #0f172a; font-size: 15px; font-weight: 700; color: #0f172a;">Total Paid</td>
                      <td style="box-sizing: border-box; padding: 14px 0 0 0; border-top: 2px solid #0f172a; font-size: 15px; font-weight: 700; color: #059669;" align="right">{{total_amount}}</td>
                    </tr>
                  </tbody>
                </table>
                <table style="box-sizing: border-box; margin: 28px auto 4px auto;" role="presentation" cellspacing="0" cellpadding="0" align="center">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; background-color: #0f172a; border-radius: 10px;" align="center" bgcolor="#0f172a">
                        <a style="box-sizing: border-box; display: inline-block; padding: 12px 28px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none;" href="{{invoice_url}}" target="_blank" rel="noopener">Download PDF Invoice</a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 20px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 15px 15px; text-align: center; font-size: 12px; line-height: 18px; color: #64748b;" align="center" bgcolor="#f8fafc">
                Forma UI Billing Department &nbsp;&middot;&nbsp; <a style="color: #0f172a; text-decoration: none;" href="mailto:billing@formaui.dev">billing@formaui.dev</a><br />
                © 2026 Forma UI Technologies. All rights reserved.
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>`

const otpSecurityHtml = `<table style="box-sizing: border-box; border-collapse: collapse; width: 100%;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
  <tbody>
    <tr>
      <td style="box-sizing: border-box; padding: 36px 16px; font-family: 'Google Sans', Inter, Roboto, Arial, sans-serif;" align="center" valign="top">
        <table style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; max-width: 520px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#ffffff">
          <tbody>
            <tr>
              <td style="box-sizing: border-box; padding: 32px 28px 16px 28px; text-align: center;" align="center">
                <img style="box-sizing: border-box; display: block; width: 156px; height: auto; margin: 0 auto 20px auto; border: none;" src="${FORMA_LOGO_LIGHT}" alt="Forma UI" width="156" />
                <span style="box-sizing: border-box; display: inline-block; padding: 5px 12px; border-radius: 9999px; background-color: #eef2ff; color: #4338ca; font-size: 11px; font-weight: 700; letter-spacing: 0.7px;">SECURITY VERIFICATION</span>
                <p style="box-sizing: border-box; margin: 14px 0 8px 0; font-size: 22px; line-height: 30px; font-weight: 700; color: #0f172a;">Your one-time verification code</p>
                <p style="box-sizing: border-box; margin: 0; font-size: 14px; line-height: 22px; color: #475569;">Hi <strong>{{client_name}}</strong>, enter the 6-digit code below to complete your sign-in. This code expires in <strong>10 minutes</strong>.</p>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 12px 28px 24px 28px;" align="center">
                <table style="box-sizing: border-box; width: 100%; background-color: #f8fafc; border: 1px solid #c7d2fe; border-radius: 14px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f8fafc">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; padding: 22px 16px; text-align: center;" align="center">
                        <span style="box-sizing: border-box; font-family: 'Courier New', monospace; font-size: 34px; font-weight: 700; letter-spacing: 10px; color: #312e81;">{{otp_code}}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table style="box-sizing: border-box; width: 100%; margin-top: 20px; border-top: 1px solid #f1f5f9; padding-top: 16px; font-size: 12px; color: #64748b;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; padding: 14px 0 4px 0;">Device: <strong style="color: #334155;">{{device_info}}</strong></td>
                      <td style="box-sizing: border-box; padding: 14px 0 4px 0;" align="right">IP: <strong style="color: #334155;">{{ip_address}}</strong></td>
                    </tr>
                  </tbody>
                </table>
                <p style="box-sizing: border-box; margin: 16px 0 0 0; padding: 12px 14px; border-radius: 10px; background-color: #fffbeb; border: 1px solid #fde68a; font-size: 12px; line-height: 18px; color: #92400e; text-align: left;">
                  Never share this code with anyone. If you did not request this login, please <a style="color: #92400e; font-weight: 600;" href="{{security_url}}" target="_blank" rel="noopener">secure your account immediately</a>.
                </p>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 18px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 19px 19px; text-align: center; font-size: 11px; color: #94a3b8;" align="center" bgcolor="#f8fafc">
                Sent by Forma UI Security &nbsp;&middot;&nbsp; Automated message, do not reply.
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>`

const marketingLaunchHtml = `<table style="box-sizing: border-box; border-collapse: collapse; width: 100%;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
  <tbody>
    <tr>
      <td style="box-sizing: border-box; padding: 32px 16px; font-family: 'Google Sans', Inter, Roboto, Arial, sans-serif;" align="center" valign="top">
        <table style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; max-width: 600px; margin: 0 auto; background-color: #09090b; border: 1px solid #27272a; border-radius: 20px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#09090b">
          <tbody>
            <tr>
              <td style="box-sizing: border-box; padding: 36px 32px 24px 32px; text-align: left;">
                <img style="box-sizing: border-box; display: block; width: 156px; height: auto; margin-bottom: 24px; border: none;" src="${FORMA_LOGO_DARK}" alt="Forma UI" width="156" />
                <span style="box-sizing: border-box; display: inline-block; padding: 4px 12px; border-radius: 9999px; background-color: #18181b; border: 1px solid #3f3f46; font-size: 11px; font-weight: 600; letter-spacing: 0.6px; color: #ffb52e;">RELEASE 2.4 · NOW LIVE</span>
                <p style="box-sizing: border-box; margin: 16px 0 12px 0; font-size: 30px; line-height: 38px; font-weight: 700; color: #fafafa;">Enterprise UI for ERP, CRM, HRM &amp; LMS.</p>
                <p style="box-sizing: border-box; margin: 0 0 24px 0; font-size: 15px; line-height: 24px; color: #a1a1aa;">Hi {{client_name}}, ship internal tools twice as fast with 20+ production-ready components in both Solid and Frosted Glass finishes.</p>
                <table style="box-sizing: border-box; border-collapse: collapse; width: 100%; margin-bottom: 24px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; padding: 14px 16px; background-color: #18181b; border: 1px solid #27272a; border-radius: 12px;">
                        <p style="box-sizing: border-box; margin: 0 0 4px 0; font-size: 14px; font-weight: 600; color: #fafafa;">01. Approval Chains &amp; Invoices</p>
                        <p style="box-sizing: border-box; margin: 0; font-size: 13px; line-height: 20px; color: #a1a1aa;">Built-in SLA tracking, line-item math, and audit diffs ready for ERP workflows.</p>
                      </td>
                    </tr>
                    <tr><td style="height: 10px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                    <tr>
                      <td style="box-sizing: border-box; padding: 14px 16px; background-color: #18181b; border: 1px solid #27272a; border-radius: 12px;">
                        <p style="box-sizing: border-box; margin: 0 0 4px 0; font-size: 14px; font-weight: 600; color: #fafafa;">02. Dual Surface System</p>
                        <p style="box-sizing: border-box; margin: 0; font-size: 13px; line-height: 20px; color: #a1a1aa;">Switch every widget between crisp solid cards and frosted glass with one prop.</p>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table style="box-sizing: border-box;" role="presentation" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; background-color: #2f55f5; border-radius: 9999px;" bgcolor="#2f55f5">
                        <a style="box-sizing: border-box; display: inline-block; padding: 12px 28px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none;" href="{{release_url}}" target="_blank" rel="noopener">Explore Release Notes &rarr;</a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 20px 32px; border-top: 1px solid #27272a; font-size: 12px; line-height: 18px; color: #71717a;">
                Forma UI Technologies &nbsp;&middot;&nbsp; <a style="color: #a1a1aa; text-decoration: underline;" href="{{unsubscribe_url}}" target="_blank" rel="noopener">Unsubscribe</a>
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>`

const flashSaleHtml = `<table style="box-sizing: border-box; border-collapse: collapse; width: 100%;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
  <tbody>
    <tr>
      <td style="box-sizing: border-box; padding: 32px 16px; font-family: 'Google Sans', Inter, Roboto, Arial, sans-serif;" align="center" valign="top">
        <table style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #fecdd3; border-radius: 20px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#ffffff">
          <tbody>
            <tr>
              <td style="box-sizing: border-box; padding: 32px 28px; background-color: #be123c; border-radius: 19px 19px 0 0; text-align: center;" align="center" bgcolor="#be123c">
                <img style="box-sizing: border-box; display: block; width: 150px; height: auto; margin: 0 auto 18px auto; border: none;" src="${FORMA_LOGO_DARK}" alt="Forma UI" width="150" />
                <span style="box-sizing: border-box; display: inline-block; padding: 4px 12px; border-radius: 9999px; background-color: #fbbf24; color: #18181b; font-size: 11px; font-weight: 800; letter-spacing: 0.8px;">48-HOUR MEGA SALE</span>
                <p style="box-sizing: border-box; margin: 14px 0 8px 0; font-size: 32px; line-height: 38px; font-weight: 800; color: #ffffff;">GIẢM ĐẾN 50% TOÀN BỘ GÓI</p>
                <p style="box-sizing: border-box; margin: 0; font-size: 14px; line-height: 22px; color: #ffe4e6;">Dành riêng cho {{client_name}} — nâng cấp hạ tầng doanh nghiệp trước {{deadline_date}}.</p>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 28px;">
                <table style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; margin-bottom: 20px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; width: 48%; padding: 16px; background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px;" valign="top">
                        <p style="box-sizing: border-box; margin: 0 0 4px 0; font-size: 12px; font-weight: 700; color: #be123c;">PRO TEAM</p>
                        <p style="box-sizing: border-box; margin: 0 0 4px 0; font-size: 22px; font-weight: 800; color: #0f172a;">-35%</p>
                        <p style="box-sizing: border-box; margin: 0; font-size: 12px; color: #64748b;">Cho đội ngũ từ 10–50 nhân sự</p>
                      </td>
                      <td style="width: 4%;">&nbsp;</td>
                      <td style="box-sizing: border-box; width: 48%; padding: 16px; background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 12px;" valign="top">
                        <p style="box-sizing: border-box; margin: 0 0 4px 0; font-size: 12px; font-weight: 700; color: #b45309;">ENTERPRISE</p>
                        <p style="box-sizing: border-box; margin: 0 0 4px 0; font-size: 22px; font-weight: 800; color: #0f172a;">-50%</p>
                        <p style="box-sizing: border-box; margin: 0; font-size: 12px; color: #64748b;">Full ERP, CRM, HRM &amp; LMS</p>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table style="box-sizing: border-box; margin: 0 auto 22px auto;" role="presentation" cellspacing="0" cellpadding="0" align="center">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; padding: 12px 24px; background-color: #18181b; border-radius: 10px; text-align: center;" align="center" bgcolor="#18181b">
                        <span style="box-sizing: border-box; font-size: 11px; color: #a1a1aa; display: block; margin-bottom: 2px;">MÃ KHUYẾN MÃI</span>
                        <span style="box-sizing: border-box; font-family: 'Courier New', monospace; font-size: 22px; font-weight: 700; letter-spacing: 3px; color: #fbbf24;">{{promo_code}}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table style="box-sizing: border-box; margin: 0 auto;" role="presentation" cellspacing="0" cellpadding="0" align="center">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; background-color: #e11d48; border-radius: 9999px;" align="center" bgcolor="#e11d48">
                        <a style="box-sizing: border-box; display: inline-block; padding: 13px 34px; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none;" href="{{campaign_url}}" target="_blank" rel="noopener">Nhận ưu đãi ngay</a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 20px 28px; background-color: #18181b; border-radius: 0 0 19px 19px; text-align: center; font-size: 11px; line-height: 18px; color: #a1a1aa;" align="center" bgcolor="#18181b">
                Forma UI Technologies &nbsp;&middot;&nbsp; <a style="color: #fbbf24; text-decoration: none;" href="mailto:sales@formaui.dev">sales@formaui.dev</a> &nbsp;&middot;&nbsp; <a style="color: #a1a1aa; text-decoration: underline;" href="{{unsubscribe_url}}" target="_blank" rel="noopener">Unsubscribe</a>
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>`

const welcomeOnboardingHtml = `<table style="box-sizing: border-box; border-collapse: collapse; width: 100%;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
  <tbody>
    <tr>
      <td style="box-sizing: border-box; padding: 32px 16px; font-family: 'Google Sans', Inter, Roboto, Arial, sans-serif;" align="center" valign="top">
        <table style="box-sizing: border-box; border-collapse: separate; border-spacing: 0; width: 100%; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #ccfbf1; border-top: 4px solid #0d9488; border-radius: 16px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0" align="center" bgcolor="#ffffff">
          <tbody>
            <tr>
              <td style="box-sizing: border-box; padding: 32px 28px;">
                <img style="box-sizing: border-box; display: block; width: 156px; height: auto; margin-bottom: 24px; border: none;" src="${FORMA_LOGO_LIGHT}" alt="Forma UI" width="156" />
                <p style="box-sizing: border-box; margin: 0 0 10px 0; font-size: 24px; line-height: 32px; font-weight: 700; color: #0f172a;">Welcome to {{workspace_name}}, {{client_name}}</p>
                <p style="box-sizing: border-box; margin: 0 0 22px 0; font-size: 14px; line-height: 22px; color: #475569;">Your organization workspace is ready. Complete these three quick steps to get your team up and running:</p>
                <table style="box-sizing: border-box; border-collapse: collapse; width: 100%; margin-bottom: 24px;" role="presentation" border="0" width="100%" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; padding: 12px 14px; background-color: #f0fdfa; border-radius: 10px; font-size: 13px; color: #134e4a;">
                        <strong>1. Connect your ERP &amp; HRIS data</strong> — Sync departments, cost centers, and employee records.
                      </td>
                    </tr>
                    <tr><td style="height: 8px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                    <tr>
                      <td style="box-sizing: border-box; padding: 12px 14px; background-color: #f0fdfa; border-radius: 10px; font-size: 13px; color: #134e4a;">
                        <strong>2. Invite your managers</strong> — Assign approval chains and role-based permissions.
                      </td>
                    </tr>
                    <tr><td style="height: 8px; font-size: 0; line-height: 0;">&nbsp;</td></tr>
                    <tr>
                      <td style="box-sizing: border-box; padding: 12px 14px; background-color: #f0fdfa; border-radius: 10px; font-size: 13px; color: #134e4a;">
                        <strong>3. Launch your first LMS course</strong> — Enroll new hires in automated onboarding tracks.
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table style="box-sizing: border-box;" role="presentation" cellspacing="0" cellpadding="0">
                  <tbody>
                    <tr>
                      <td style="box-sizing: border-box; background-color: #0d9488; border-radius: 10px;" bgcolor="#0d9488">
                        <a style="box-sizing: border-box; display: inline-block; padding: 12px 26px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none;" href="{{dashboard_url}}" target="_blank" rel="noopener">Open Workspace</a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td style="box-sizing: border-box; padding: 18px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; border-radius: 0 0 15px 15px; font-size: 12px; color: #64748b;">
                Need help? Reply to this email or contact <a style="color: #0d9488; text-decoration: none; font-weight: 600;" href="mailto:onboarding@formaui.dev">onboarding@formaui.dev</a>
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>`

export const emailTemplatePresets: EmailTemplatePreset[] = [
  {
    id: "promo-classic",
    name: "Promo Campaign",
    componentName: "PromoCampaignEmail",
    category: "promo",
    themeLabel: "Cobalt & Dark Slate",
    accentColor: "#2f55f5",
    html: promoClassicHtml,
    sampleVariables: {
      client_name: "Nguyễn Minh Anh",
      promo_code: "FORMA-OCT30",
      frontend_url: "https://formaui.dev",
      unsubscribe_url: "https://formaui.dev/unsubscribe",
    },
  },
  {
    id: "invoice-receipt",
    name: "Invoice Receipt",
    componentName: "InvoiceReceiptEmail",
    category: "invoice",
    themeLabel: "Swiss Slate & Emerald",
    accentColor: "#059669",
    html: invoiceReceiptHtml,
    sampleVariables: {
      invoice_number: "INV-2026-0892",
      total_amount: "$4,158.00",
      client_name: "Acme Logistics Corp.",
      payment_date: "Dec 23, 2026",
      invoice_url: "https://formaui.dev/invoices/INV-2026-0892",
    },
  },
  {
    id: "otp-security",
    name: "OTP Verification",
    componentName: "OtpVerificationEmail",
    category: "otp",
    themeLabel: "Indigo Security",
    accentColor: "#4f46e5",
    html: otpSecurityHtml,
    sampleVariables: {
      client_name: "Trần Quốc Bảo",
      otp_code: "482910",
      device_info: "Chrome on macOS",
      ip_address: "118.69.124.42",
      security_url: "https://formaui.dev/security",
    },
  },
  {
    id: "marketing-launch",
    name: "Product Launch",
    componentName: "ProductLaunchEmail",
    category: "marketing",
    themeLabel: "Obsidian Dark Editorial",
    accentColor: "#ffb52e",
    html: marketingLaunchHtml,
    sampleVariables: {
      client_name: "Lê Thu Hà",
      release_url: "https://formaui.dev/docs",
      unsubscribe_url: "https://formaui.dev/unsubscribe",
    },
  },
  {
    id: "promo-flash",
    name: "Mega Flash Sale",
    componentName: "FlashSaleEmail",
    category: "promo",
    themeLabel: "Crimson & Marigold",
    accentColor: "#e11d48",
    html: flashSaleHtml,
    sampleVariables: {
      client_name: "Phạm Gia Huy",
      deadline_date: "31/12/2026",
      promo_code: "MEGA50",
      campaign_url: "https://formaui.dev/pricing",
      unsubscribe_url: "https://formaui.dev/unsubscribe",
    },
  },
  {
    id: "onboarding-welcome",
    name: "Welcome Onboarding",
    componentName: "WelcomeOnboardingEmail",
    category: "onboarding",
    themeLabel: "Fresh Teal Checklist",
    accentColor: "#0d9488",
    html: welcomeOnboardingHtml,
    sampleVariables: {
      workspace_name: "Forma Enterprise",
      client_name: "Võ Thảo Vy",
      dashboard_url: "https://formaui.dev/dashboard",
    },
  },
]

const categoryLabels: Record<EmailTemplateCategory, string> = {
  promo: "Promo",
  invoice: "Invoice",
  otp: "OTP",
  marketing: "Marketing",
  onboarding: "Onboarding",
}

export function EmailTemplate({
  config,
  presets,
  defaultPresetId,
  variant = "solid",
  defaultTab = "preview",
  className,
  ...props
}: EmailTemplateProps) {
  const activePresets = React.useMemo(() => {
    if (presets?.length) return presets
    if (config) {
      return [
        {
          id: "custom",
          name: `${config.brandName} Email`,
          componentName: "CustomEmail",
          category: "promo" as const,
          themeLabel: config.footerTheme ?? "dark",
          accentColor: config.accentColor ?? "#2f55f5",
          html: generateEmailHtml(config, { interpolate: false }),
          sampleVariables: config.sampleVariables,
        },
      ]
    }
    return emailTemplatePresets
  }, [config, presets])

  const [selectedId, setSelectedId] = React.useState(
    defaultPresetId ?? activePresets[0]?.id ?? "promo-classic"
  )
  const [tab, setTab] = React.useState<"preview" | EmailExportFormat>(defaultTab)
  const [viewport, setViewport] = React.useState<"desktop" | "mobile">("desktop")
  const [fillVars, setFillVars] = React.useState(true)
  const [copiedFormat, setCopiedFormat] = React.useState<EmailExportFormat | null>(null)
  const isGlass = variant === "glass"

  const current =
    activePresets.find((p) => p.id === selectedId) ?? activePresets[0]

  const htmlSource = current.html
  const previewHtml = React.useMemo(
    () => (fillVars ? interpolateVars(htmlSource, current.sampleVariables) : htmlSource),
    [htmlSource, fillVars, current.sampleVariables]
  )
  const jsxSource = React.useMemo(
    () => convertHtmlToReactComponent(htmlSource, current.componentName, false),
    [htmlSource, current.componentName]
  )
  const tsxSource = React.useMemo(
    () => convertHtmlToReactComponent(htmlSource, current.componentName, true),
    [htmlSource, current.componentName]
  )

  const srcDoc = React.useMemo(
    () =>
      `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><style>html{scrollbar-width:thin;scrollbar-color:rgba(47,85,245,0.28) transparent;}body{margin:0;background:#f4f4f7;}::-webkit-scrollbar{width:4px;height:4px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{border:1px solid transparent;border-radius:999px;background-color:rgba(47,85,245,0.28);background-clip:padding-box;}::-webkit-scrollbar-thumb:hover{border-width:0.5px;background-color:rgba(47,85,245,0.65);}</style></head><body>${previewHtml}</body></html>`,
    [previewHtml]
  )

  const copyCode = async (format: EmailExportFormat) => {
    const map: Record<EmailExportFormat, string> = {
      html: htmlSource,
      jsx: jsxSource,
      tsx: tsxSource,
    }
    try {
      await navigator.clipboard.writeText(map[format])
      setCopiedFormat(format)
      window.setTimeout(() => setCopiedFormat(null), 1600)
    } catch {
      setCopiedFormat(null)
    }
  }

  const downloadHtml = () => {
    const blob = new Blob([htmlSource], { type: "text/html;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${current.id}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  const activeSource = tab === "html" ? htmlSource : tab === "jsx" ? jsxSource : tsxSource

  return (
    <div
      data-slot="email-template"
      data-variant={variant}
      className={cn(
        "w-full overflow-hidden rounded-2xl text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      {activePresets.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border/60 px-4 py-2.5">
          {activePresets.map((preset) => {
            const isSelected = preset.id === current.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedId(preset.id)}
                aria-pressed={isSelected}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isSelected
                    ? "bg-foreground text-background"
                    : isGlass
                      ? "glass glass-soft glass-hover text-foreground/85"
                      : "border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{ backgroundColor: preset.accentColor }}
                />
                <span>{preset.name}</span>
                <span
                  className={cn(
                    "rounded px-1 py-0.25 text-[10px] uppercase",
                    isSelected ? "bg-background/20 text-background" : "bg-muted text-muted-foreground"
                  )}
                >
                  {categoryLabels[preset.category]}
                </span>
              </button>
            )
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <Mail className="size-4 text-primary" aria-hidden />
          <span className="text-sm font-semibold">{current.name}</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            · {current.themeLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Email template view"
            className={cn(
              "inline-flex rounded-lg p-0.5 text-xs",
              isGlass ? "glass glass-soft" : "border bg-muted/50"
            )}
          >
            {(
              [
                { id: "preview", label: "Preview", icon: Eye },
                { id: "html", label: "HTML", icon: Code2 },
                { id: "jsx", label: "JSX", icon: Code2 },
                { id: "tsx", label: "TSX", icon: Code2 },
              ] as const
            ).map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="size-3" aria-hidden />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["html", "jsx", "tsx"] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => copyCode(fmt)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              {copiedFormat === fmt ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
              ) : (
                <Copy className="size-3.5" aria-hidden />
              )}
              {copiedFormat === fmt ? `Copied ${fmt}` : `Copy ${fmt}`}
            </button>
          ))}
          <button
            type="button"
            onClick={downloadHtml}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
            )}
          >
            <Download className="size-3.5" aria-hidden />
            .html
          </button>
        </div>

        {tab === "preview" && (
          <div className="flex items-center gap-2">
            {current.sampleVariables && (
              <button
                type="button"
                onClick={() => setFillVars((v) => !v)}
                aria-pressed={fillVars}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  fillVars
                    ? "bg-primary/12 text-primary"
                    : isGlass
                      ? "glass glass-soft glass-hover text-muted-foreground"
                      : "border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                <Sparkles className="size-3.5" aria-hidden />
                {fillVars ? "Sample data" : "{{variables}}"}
              </button>
            )}
            <div
              className={cn(
                "inline-flex rounded-lg p-0.5",
                isGlass ? "glass glass-soft" : "border bg-muted/50"
              )}
            >
              <button
                type="button"
                aria-label="Desktop preview"
                aria-pressed={viewport === "desktop"}
                onClick={() => setViewport("desktop")}
                className={cn(
                  "grid size-7 cursor-pointer place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  viewport === "desktop"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Monitor className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Mobile preview"
                aria-pressed={viewport === "mobile"}
                onClick={() => setViewport("mobile")}
                className={cn(
                  "grid size-7 cursor-pointer place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  viewport === "mobile"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Smartphone className="size-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {tab === "preview" ? (
        <div className="flex justify-center bg-muted/40 p-4">
          <iframe
            title={`${current.name} email preview`}
            srcDoc={srcDoc}
            sandbox="allow-popups allow-popups-to-escape-sandbox"
            className={cn(
              "h-[620px] rounded-xl border border-border/60 bg-[#f4f4f7] transition-all duration-200",
              viewport === "mobile" ? "w-[375px]" : "w-full max-w-[680px]"
            )}
          />
        </div>
      ) : (
        <div className="max-h-[540px] overflow-auto bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
          <pre className="whitespace-pre">{activeSource}</pre>
        </div>
      )}
    </div>
  )
}
