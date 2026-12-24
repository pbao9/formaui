# Forma UI

**An open-source library of React components, blocks, and templates built on shadcn/ui.**

Preview every piece live at **[formaui.devro-tech.com](https://formaui.devro-tech.com)** and install the source directly into your project with the shadcn CLI — no runtime lock-in, full ownership of the code.

[![Live Docs](https://img.shields.io/badge/Docs-formaui.devro--tech.com-black?style=flat-square)](https://formaui.devro-tech.com)
[![Components](https://img.shields.io/badge/Components-184-blue?style=flat-square)](https://formaui.devro-tech.com/components)
[![Blocks](https://img.shields.io/badge/Blocks-43-violet?style=flat-square)](https://formaui.devro-tech.com/blocks)
[![Hooks](https://img.shields.io/badge/Hooks-6-emerald?style=flat-square)](https://formaui.devro-tech.com/components)
[![License: MIT](https://img.shields.io/badge/License-MIT-gray?style=flat-square)](LICENSE)

![Forma UI homepage](docs/screenshots/home.jpg)

## Highlights

- **184 Components** — core UI, rich form controls, data tables, Kanban & Gantt, kinetic text, Bayer-dither charts, AI chat primitives, business suites (ERP, CRM, HR, LMS, Billing), and a full frosted-glass design system.
- **43 Blocks** — production-ready page shells, sidebars, headers, auth flows, marketing sections, dashboards, and AI chat screens.
- **6 Hooks** — lightweight React utilities for clipboard, debouncing, hotkeys, local storage, media queries, and outside clicks.
- **Templates** — complete multi-section pages and starter kits built from Forma UI blocks *(coming soon)*.
- **Copy-and-own via shadcn CLI** — installs directly into `components/forma-ui`, automatically pulling npm dependencies, base shadcn/ui primitives, and glass CSS utilities.
- **Installable by AI agents** — Claude Code, Cursor, VS Code, Codex, and OpenCode can search the library and install items through the hosted MCP server. See the [MCP guide](https://formaui.devro-tech.com/docs/mcp).
- **Accessible & theme-ready** — light/dark modes driven by shadcn/ui CSS variables, full keyboard navigation, and automatic solid fallbacks for `prefers-reduced-transparency`.

## Preview

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/components.png" alt="Forma UI Components Catalog"><br><b>Components Catalog</b></td>
    <td width="50%"><img src="docs/screenshots/blocks.png" alt="Forma UI Blocks Catalog"><br><b>Blocks Catalog</b></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/select.jpg" alt="Select with search and groups"><br><b>Select</b></td>
    <td width="50%"><img src="docs/screenshots/command-menu.jpg" alt="Command Menu"><br><b>Command Menu</b></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/glass-dialog.jpg" alt="Glass Dialog"><br><b>Glass Dialog</b></td>
    <td width="50%"><img src="docs/screenshots/glass-dock-dark.jpg" alt="Glass Dock in dark theme"><br><b>Glass Dock</b></td>
  </tr>
</table>

![Interactive Data Table with filters, sorting and row selection](docs/screenshots/data-table.jpg)

## Quick Start

Forma UI requires **React 19**, **Tailwind CSS v4**, and an initialized **shadcn/ui** project.

### 1. Initialize shadcn/ui

```bash
pnpm dlx shadcn@latest init
```

### 2. Configure the `@forma` registry *(recommended)*

Add Forma UI to your `components.json`:

```json
{
  "registries": {
    "@forma": "https://formaui.devro-tech.com/r/{name}.json"
  }
}
```

### 3. Install any component, block, or hook

```bash
# Using the @forma namespace
pnpm dlx shadcn@latest add @forma/glass-dock
pnpm dlx shadcn@latest add @forma/dashboard-shell
pnpm dlx shadcn@latest add @forma/use-hotkeys

# Or directly via URL
pnpm dlx shadcn@latest add https://formaui.devro-tech.com/r/data-table.json
```

The CLI writes the source into `components/forma-ui`, installs required packages, pulls any referenced shadcn/ui primitives, and appends glass utilities to your global CSS when needed.

### Install with an AI agent (MCP)

Forma UI hosts an MCP server at `https://formaui.devro-tech.com/mcp`. It needs no account or key.

```bash
claude mcp add --transport http formaui https://formaui.devro-tech.com/mcp
```

Start Claude Code, check the connection with `/mcp`, then ask for what you need, such as "Add the Forma UI glass dock". Cursor, VS Code, Codex and OpenCode are covered in the [MCP guide](https://formaui.devro-tech.com/docs/mcp).

---

## Library Catalog

### Components (184)

| Category | Count | Included Items |
| --- | :---: | --- |
| **Form Components** | 26 | `button`, `label`, `input`, `textarea`, `rich-textarea`, `checkbox`, `radio-group`, `switch`, `select`, `slider`, `file-upload`, `calendar`, `date-picker`, `date-range-picker`, `time-picker`, `otp-input`, `multi-select`, `tag-input`, `signature-pad`, `avatar-upload`, `currency-input`, `phone-input`, `address-picker`, `image-cropper`, `filter-builder`, `form-wizard` |
| **Core UI** | 37 | `badge`, `avatar`, `image`, `lightbox`, `alert`, `dialog`, `alert-dialog`, `confirm-dialog`, `sheet`, `toast`, `progress`, `skeleton`, `tabs`, `accordion`, `tooltip`, `dropdown-menu`, `context-menu`, `breadcrumb`, `pagination`, `bento-grid`, `code-block`, `empty-state`, `empty-illustration`, `hover-card`, `popover`, `spinner`, `separator`, `kbd`, `copy-button`, `scroll-area`, `image-compare`, `pdf-viewer`, `vietqr-payment`, `comment-thread`, `onboarding-checklist`, `announcement-bar`, `cookie-consent` |
| **Interactive** | 9 | `data-table`, `command-menu`, `gantt`, `kanban`, `list`, `table`, `video-player`, `resizable`, `file-manager` |
| **Animated** | 14 | `animated-card`, `gooey-notification`, `thinking-orbs`, `gooey`, `voice-visualizer`, `voice-ring`, `distortion-waves`, `bot-avatars`, `metal-surface`, `image-generation`, `border-beam`, `grain-gradient`, `bubble-dialog`, `bubble-alert-dialog` |
| **Text Animations** | 7 | `token-stream`, `shimmer-text`, `gradient-text`, `decode-text`, `word-rotate`, `number-ticker`, `typewriter` |
| **Glass Components** | 13 | `glass-card`, `glass-navigation`, `glass-dialog`, `glass-popover`, `glass-button`, `glass-dock`, `glass-notification`, `glass-command-menu`, `glass-steps`, `glass-anchor`, `glass-menu`, `glass-float-button`, `glass-splitter` |
| **Glass Inputs** | 12 | `glass-segmented`, `glass-rate`, `glass-input-number`, `glass-calendar`, `glass-date-picker`, `glass-time-picker`, `glass-color-picker`, `glass-cascader`, `glass-autocomplete`, `glass-mentions`, `glass-tree-select`, `glass-transfer` |
| **Glass Data Display** | 7 | `glass-timeline`, `glass-statistic`, `glass-descriptions`, `glass-tag`, `glass-tree`, `glass-carousel`, `glass-image` |
| **Glass Feedback** | 5 | `glass-drawer`, `glass-popconfirm`, `glass-result`, `glass-spin`, `glass-tour` |
| **Glass AI Elements** | 5 | `glass-message`, `glass-prompt-input`, `glass-reasoning`, `glass-tool-call`, `glass-sources` |
| **AI & Chat** | 10 | `chat-message`, `chat-composer`, `chat-thinking`, `chat-tool-call`, `chat-sources`, `agent-plan`, `model-selector`, `diff-viewer`, `prompt-suggestions`, `token-meter` |
| **Charts & Visualization** | 14 | `dither-donut-chart`, `dither-bar-chart`, `dither-line-chart`, `dither-pie-chart`, `dither-heatmap`, `dither-radar-chart`, `contribution-heatmap`, `funnel-chart`, `area-trend-card`, `goal-rings`, `eval-score`, `flow-sankey`, `sparkline`, `gauge-chart` |
| **ERP & Operations** | 5 | `approval-flow`, `invoice-summary`, `inventory-level-card`, `audit-log-viewer`, `budget-tracker` |
| **CRM & Sales** | 6 | `deal-pipeline-bar`, `lead-score-card`, `customer-activity-feed`, `account-health-card`, `sales-quota-card`, `email-template` |
| **HRM & HRIS** | 5 | `org-chart-tree`, `leave-request-card`, `attendance-clock`, `payslip-summary`, `performance-review-card` |
| **LMS & Learning** | 5 | `course-progress-card`, `curriculum-outline`, `quiz-question-card`, `gradebook-summary`, `certificate-card` |
| **Billing & Fintech** | 4 | `subscription-plan-card`, `payment-method-card`, `transaction-ledger`, `credit-usage-card` |

Browse live interactive previews and props tables at [/components](https://formaui.devro-tech.com/components) and [/docs](https://formaui.devro-tech.com/docs).

### Blocks (43)

Complete sections and application layouts with responsive previews (desktop, tablet, mobile) and single-command installation.

| Category | Blocks |
| --- | --- |
| **Application Shells** | `dashboard-shell`, `framed-shell` |
| **Sidebars** | `app-sidebar`, `workspace-sidebar`, `grouped-sidebar`, `tree-sidebar`, `module-sidebar`, `project-sidebar`, `studio-sidebar`, `space-sidebar`, `crm-sidebar`, `hrm-sidebar`, `hris-sidebar`, `hmis-sidebar`, `lms-sidebar`, `erp-sidebar` |
| **Headers** | `dashboard-header`, `marketing-navbar`, `notch-navbar` |
| **Mobile Navigation** | `bottom-navigation` |
| **Floating UI** | `notification-center`, `support-chat` |
| **Marketing** | `saas-hero`, `pricing-cards`, `folder-pricing`, `faq-section`, `overlay-layout` |
| **Footers** | `multi-column-footer` |
| **Dashboard** | `kpi-cards`, `revenue-analytics`, `billing-settings`, `crm-dashboard`, `hrm-dashboard`, `hris-dashboard`, `hmis-dashboard`, `lms-dashboard`, `erp-dashboard` |
| **Authentication** | `login-form`, `signup-form`, `otp-verification` |
| **AI Applications** | `ai-chat`, `glass-ai-chat`, `chat-screen` |

Browse all blocks at [/blocks](https://formaui.devro-tech.com/blocks).

### Hooks (6)

`use-copy-to-clipboard` · `use-debounce` · `use-hotkeys` · `use-local-storage` · `use-media-query` · `use-click-outside`

### Templates *(Coming Soon)*

Full-page templates and starter projects composed from Forma UI components and blocks are on the roadmap at [/templates](https://formaui.devro-tech.com/templates). Have a template in mind? [Suggest one on GitHub](https://github.com/pbao9/formaui/issues).

---

## Tech Stack

- **Framework:** Next.js App Router (static export) & React 19
- **Styling:** Tailwind CSS v4, shadcn/ui, Radix UI
- **Motion & Icons:** Motion, Lucide React, Iconify
- **Specialized:** TanStack Table, dnd-kit, Lexical, cmdk, Shiki
- **Docs:** Fumadocs Core & MDX

## Local Development

Requires **Node.js 22.15+** and **pnpm**.

```bash
git clone https://github.com/pbao9/formaui.git
cd formaui
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the local development server |
| `pnpm build` | Build the shadcn registry and static Next.js output (`./out`) |
| `pnpm registry:build` | Sync glass CSS utilities into `registry.json` and generate `public/r/*.json` |
| `pnpm registry:check` | Validate registry metadata, imports, demos, docs pages, and generated JSON |
| `pnpm mcp:check <url>` | Check a running MCP server, `http://localhost:8787/mcp` by default (start it with `npx wrangler dev` after a build) |
| `pnpm typecheck` | Run Next.js typegen and TypeScript check |
| `pnpm lint` | Run ESLint |

### Project Structure

```text
registry.json                 Metadata for every published item
registry/default/             Source of truth installed by the CLI
  components/<name>/          Component source & demo.tsx
  blocks/<category>/<name>/   Block source & demo.tsx
  blocks/shared/              Shared files bundled across blocks
  hooks/<name>/               Hook source & demo.tsx
  styles/glass.css            Glass utilities shared by the site and registry
content/docs/                 Guides and component documentation (MDX)
content/blocks/               Block documentation (MDX)
app/(site)/                   Homepage, catalogs, docs, and templates
app/preview/[name]/           Isolated live preview routes
worker/                       MCP server, served at /mcp
public/r/                     Generated shadcn registry JSON
```

## Contributing

To add a new component or block:

1. Create the source and `demo.tsx` under `registry/default/components/<name>/` (or `registry/default/blocks/<category>/<name>/`).
2. Add the item entry to `registry.json` with its category, dependencies, and target path (`@components/forma-ui/<name>.tsx`).
3. Register the demo in `components/component-preview/demos.ts`.
4. Add its documentation page in `content/docs/components/<name>.mdx` (or `content/blocks/<name>.mdx`).
5. Verify everything passes:

```bash
pnpm registry:build && pnpm registry:check && pnpm typecheck && pnpm lint
```

## Deployment

The site exports statically to `./out` and deploys directly to **Cloudflare Workers** (via `wrangler.json`) or any static host:

```bash
pnpm build
npx wrangler deploy
```

Environment variables:

- `NEXT_PUBLIC_SITE_URL` — Public site URL used in install commands (defaults to `https://formaui.devro-tech.com`).
- `NEXT_PUBLIC_GITHUB_URL` — Repository URL (defaults to `https://github.com/pbao9/formaui`).

## License

MIT
