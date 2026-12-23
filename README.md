# Forma UI

Forma UI is a collection of 65 React components and one hook built on shadcn/ui. It covers everyday form fields, dense tools such as a data table and a command menu, and a full set of translucent glass components for menus, pickers, dialogs and data display.

Components are copied into your project with the shadcn CLI, so you own the source and can change anything. This repository holds that source, the registry the CLI installs from, and the documentation site where each component can be tried live.

![Forma UI homepage](docs/screenshots/home.jpg)

- Light and dark themes, using your shadcn/ui color variables.
- Keyboard support, described on each component's docs page.
- Glass surfaces turn solid when the system asks for reduced transparency.
- Works in shadcn projects based on Radix or Base UI.

Stack: Next.js App Router, React, TypeScript, Tailwind CSS v4, shadcn/ui, Radix UI, Motion, Lucide and Fumadocs (core and MDX, with a custom interface).

## Screenshots

<table>
<tr>
<td width="50%"><img src="docs/screenshots/select.jpg" alt="Select with search and groups"><br><b>Select</b></td>
<td width="50%"><img src="docs/screenshots/command-menu.jpg" alt="Command Menu"><br><b>Command Menu</b></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/glass-dialog.jpg" alt="Glass Dialog"><br><b>Glass Dialog</b></td>
<td width="50%"><img src="docs/screenshots/glass-mentions.jpg" alt="Glass Mentions suggesting people after typing @"><br><b>Glass Mentions</b></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/glass-autocomplete.jpg" alt="Glass Autocomplete"><br><b>Glass Autocomplete</b></td>
<td width="50%"><img src="docs/screenshots/glass-tree-select.jpg" alt="Glass Tree Select with several items checked"><br><b>Glass Tree Select</b></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/glass-timeline.jpg" alt="Glass Timeline"><br><b>Glass Timeline</b></td>
<td width="50%"><img src="docs/screenshots/glass-dock-dark.jpg" alt="Glass Dock in the dark theme"><br><b>Glass Dock</b></td>
</tr>
</table>

![Interactive Data Table with filters, sorting and row selection](docs/screenshots/data-table.jpg)

## Components

### Form Components

Fields and controls for everything people fill in, choose or send.

| Name | What it is |
| --- | --- |
| [Button](content/docs/components/button.mdx) | Six variants, four sizes and a loading state that keeps its width. |
| [Label](content/docs/components/label.mdx) | A form label with a required mark and room for a hint. |
| [Input](content/docs/components/input.mdx) | A text field with space for icons or units, and a reveal button for passwords. |
| [Textarea](content/docs/components/textarea.mdx) | A multi-line field that grows with its text and can count characters. |
| [Rich Textarea](content/docs/components/rich-textarea.mdx) | A formatted text field built on Lexical that reads and writes Markdown. |
| [Checkbox](content/docs/components/checkbox.mdx) | On, off or partly on, for lists where several answers fit. |
| [Radio Group](content/docs/components/radio-group.mdx) | Pick one of a few options, as simple dots or full cards. |
| [Switch](content/docs/components/switch.mdx) | Turn a setting on or off with immediate effect. |
| [Select](content/docs/components/select.mdx) | Choose one option from a list, with groups, search and a side to open on. |
| [Slider](content/docs/components/slider.mdx) | Choose a number or a range by dragging or with the keyboard. |
| [File Upload](content/docs/components/file-upload.mdx) | Drag and drop with type and size checks, progress, cancel and retry. |

### Components

The everyday pieces for showing content, status and location.

| Name | What it is |
| --- | --- |
| [Badge](content/docs/components/badge.mdx) | A small label for status or category. |
| [Avatar](content/docs/components/avatar.mdx) | A person’s photo or initials, alone or in an overlapping group. |
| [Alert](content/docs/components/alert.mdx) | A message in the page about something the reader should know. |
| [Progress](content/docs/components/progress.mdx) | How far along a task is, or that it is still running. |
| [Skeleton](content/docs/components/skeleton.mdx) | A placeholder in the shape of content that is loading. |
| [Tabs](content/docs/components/tabs.mdx) | Switch between related views in the same place. |
| [Accordion](content/docs/components/accordion.mdx) | Questions or sections that open to show their content. |
| [Tooltip](content/docs/components/tooltip.mdx) | A short name or shortcut that appears on hover and focus. |
| [Dropdown Menu](content/docs/components/dropdown-menu.mdx) | A list of actions behind a button. |
| [Context Menu](content/docs/components/context-menu.mdx) | Actions for an item, opened by right-click or a long press. |
| [Breadcrumb](content/docs/components/breadcrumb.mdx) | Where a page sits, with links back up the path. |
| [Pagination](content/docs/components/pagination.mdx) | Page buttons that keep the same width as you move through them. |
| [Bento Grid](content/docs/components/bento-grid.mdx) | A grid of mixed-size tiles that reflows to fit its container. |

### Animated Components

Components where movement carries part of the meaning.

| Name | What it is |
| --- | --- |
| [Animated Card](content/docs/components/animated-card.mdx) | A card that tilts toward the pointer, with layers that separate in depth. |
| [Gooey Notification](content/docs/components/gooey-notification.mdx) | A drop of color that splits off a card, then pulls it back in when time is up. |

### Interactive Components

Dense, keyboard-friendly tools for working with data and commands.

| Name | What it is |
| --- | --- |
| [Interactive Data Table](content/docs/components/data-table.mdx) | Pinned columns, header filters, sorting, selection, row menus and paging on any array of rows. |
| [Command Menu](content/docs/components/command-menu.mdx) | A keyboard-first command list with nested submenus, inline or in a dialog. |

### Glass Components

Translucent surfaces for things that float above content.

| Name | What it is |
| --- | --- |
| [Glass Card](content/docs/components/glass-card.mdx) | A frosted surface that lifts on hover and carries a highlight under the pointer. |
| [Glass Navigation](content/docs/components/glass-navigation.mdx) | A floating navigation bar with a sliding highlight and a menu for small screens. |
| [Glass Dialog](content/docs/components/glass-dialog.mdx) | A modal on heavily frosted glass over a dimmed page. |
| [Glass Popover](content/docs/components/glass-popover.mdx) | A floating panel that grows out of its trigger. |
| [Glass Button](content/docs/components/glass-button.mdx) | A pill button in regular, prominent and clear finishes. |
| [Glass Dock](content/docs/components/glass-dock.mdx) | A row of app icons that swell as the pointer passes over them. |
| [Glass Notification](content/docs/components/glass-notification.mdx) | Notifications in eight positions and three stack styles, with a countdown that pauses on hover. |
| [Glass Command Menu](content/docs/components/glass-command-menu.mdx) | A search palette on frosted glass, opened from anywhere with a shortcut. |
| [Glass Steps](content/docs/components/glass-steps.mdx) | Shows how far someone is through a fixed sequence. |
| [Glass Anchor](content/docs/components/glass-anchor.mdx) | A section list that follows the scroll position. |
| [Glass Menu](content/docs/components/glass-menu.mdx) | A vertical menu with groups and submenus that unfold in place. |
| [Glass Float Button](content/docs/components/glass-float-button.mdx) | One floating button, or one that opens a short stack of actions. |
| [Glass Splitter](content/docs/components/glass-splitter.mdx) | Two panels with a divider people can drag. |

### Glass Inputs

Pickers and fields that open translucent panels over the page.

| Name | What it is |
| --- | --- |
| [Glass Segmented](content/docs/components/glass-segmented.mdx) | Two to five choices side by side, with a thumb that slides to the current one. |
| [Glass Rate](content/docs/components/glass-rate.mdx) | A star rating with half steps, clearing and a read-only mode. |
| [Glass Input Number](content/docs/components/glass-input-number.mdx) | A number field with step buttons, limits and fixed decimals. |
| [Glass Calendar](content/docs/components/glass-calendar.mdx) | A month grid with keyboard navigation, disabled days and event markers. |
| [Glass Date Picker](content/docs/components/glass-date-picker.mdx) | Choose one date or a range from a calendar that floats over the page. |
| [Glass Time Picker](content/docs/components/glass-time-picker.mdx) | Hour and minute columns in a 12 or 24 hour clock. |
| [Glass Color Picker](content/docs/components/glass-color-picker.mdx) | Pick a color by eye, by hex value or from your own swatches. |
| [Glass Cascader](content/docs/components/glass-cascader.mdx) | Narrow down nested options one column at a time. |
| [Glass Autocomplete](content/docs/components/glass-autocomplete.mdx) | A text field that suggests answers and still accepts anything typed. |
| [Glass Mentions](content/docs/components/glass-mentions.mdx) | A text area that suggests people or topics right where you type @ or #. |
| [Glass Tree Select](content/docs/components/glass-tree-select.mdx) | A field that opens a tree to choose one item or check several. |
| [Glass Transfer](content/docs/components/glass-transfer.mdx) | Move items between two searchable lists. |

### Glass Data Display

Records, numbers, trees and pictures on a frosted surface.

| Name | What it is |
| --- | --- |
| [Glass Timeline](content/docs/components/glass-timeline.mdx) | Events in order, on one side or alternating around a line. |
| [Glass Statistic](content/docs/components/glass-statistic.mdx) | A headline number that counts to its new value. |
| [Glass Descriptions](content/docs/components/glass-descriptions.mdx) | Labels and values for the details of one record. |
| [Glass Tag](content/docs/components/glass-tag.mdx) | Small labels with a status dot, a remove button or a checked state. |
| [Glass Tree](content/docs/components/glass-tree.mdx) | Nested items to browse, select or check. |
| [Glass Carousel](content/docs/components/glass-carousel.mdx) | Slides to swipe through, with glass controls and optional autoplay. |
| [Glass Image](content/docs/components/glass-image.mdx) | Thumbnails that open a viewer with zoom, rotation and paging. |

### Glass Feedback

Panels that ask, guide, wait or report an outcome.

| Name | What it is |
| --- | --- |
| [Glass Drawer](content/docs/components/glass-drawer.mdx) | A panel that slides in from any edge. |
| [Glass Popconfirm](content/docs/components/glass-popconfirm.mdx) | A quick “are you sure?” next to the button that asked. |
| [Glass Result](content/docs/components/glass-result.mdx) | The outcome of a task, or what to do when there is nothing to show. |
| [Glass Spin](content/docs/components/glass-spin.mdx) | A loading indicator, alone or over content that blurs while it waits. |
| [Glass Tour](content/docs/components/glass-tour.mdx) | Points out parts of the page one at a time. |

### Hooks

Small pieces of behaviour without any interface attached.

| Name | What it is |
| --- | --- |
| [useCopyToClipboard](content/docs/components/use-copy-to-clipboard.mdx) | Copy text and get a copied flag that resets itself. |

## Local setup

Requires Node.js 22.15 or newer and pnpm.

```bash
gh repo clone pbao9/formaui
cd formaui
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the development server |
| `pnpm build` | Builds the registry, then the production site |
| `pnpm start` | Serves the production build |
| `pnpm registry:build` | Syncs the glass utilities into `registry.json` and writes `public/r` |
| `pnpm registry:check` | Checks metadata, imports, demos, docs pages, built files and lunar dates |
| `pnpm typecheck` | Generates route types and runs TypeScript |
| `pnpm lint` | Runs ESLint |

## Structure

```
registry.json            Metadata for every published item
registry/default/        Source of truth for what users install
  components/<name>/     Component and its demo
  blocks/<category>/<name>/  Block and its demo
  blocks/shared/         Files several blocks bundle
  hooks/<name>/          Hook and its demo
  styles/glass.css       Glass utilities, shared by the site and the registry
content/docs/            Guides and component docs (MDX)
content/blocks/          Block docs (MDX)
app/(site)/              Homepage, catalog and docs
app/preview/[name]/      Isolated page loaded by each live preview
components/              Interface of the documentation site
lib/                     Registry access, navigation and site settings
public/r/                Generated registry JSON
docs/screenshots/        Images used in this README
```

## Add a component

1. Create `registry/default/components/<name>/<name>.tsx`. Import only npm packages and `@/components/ui/*`, so the file works after it is copied. To build on another Forma UI component, import it from `@/components/forma-ui/<name>`, list its file in the item's `files` and add the path to `tsconfig.json`.
2. Add `demo.tsx` next to it with a default export that shows the component working.
3. Add an entry to `registry.json` with a name, title, description, type, categories, dependencies, registry dependencies and files. Set the target to `@components/forma-ui/<name>.tsx`. Don't write `css` for glass utilities, because the build fills it in.
4. Register the demo in `components/component-preview/demos.ts`.
5. Write `content/docs/components/<name>.mdx`. Set `previewHeight` and `related` in the frontmatter.
6. Run `pnpm registry:build && pnpm registry:check && pnpm typecheck && pnpm lint`.

The first category of an item decides where it appears. Categories are defined in `lib/registry/index.ts`.

## Blocks

Blocks are whole sections and page frames, listed at `/blocks`. Each has a preview at three widths, an install command, its source and a props table at `/blocks/<name>`. `/blocks/<category>` filters the catalog.

| Category | Blocks |
| --- | --- |
| Application Shells | `dashboard-shell` |
| Sidebars | `app-sidebar`, `workspace-sidebar` |
| Headers | `dashboard-header`, `marketing-navbar` |
| Mobile Navigation | `bottom-navigation` |
| Floating UI | `notification-center`, `support-chat` |
| Marketing | `saas-hero`, `pricing-cards` |
| Footers | `multi-column-footer` |
| Dashboard | `kpi-cards`, `revenue-analytics` |
| Authentication | `login-form` |
| AI Applications | `ai-chat` |

To add one, follow the steps for a component with these differences:

- Put it in `registry/default/blocks/<category>/<name>/`.
- Set the type to `registry:block`. The first category must be one of `blockCategories` in `lib/registry/index.ts`.
- List every Forma UI file that the block or its demo imports in `files`, so the preview works after one command.
- Write the docs in `content/blocks/<name>.mdx`.
- Take data and callbacks through props. Mock data belongs in `demo.tsx`.

## Registry

`pnpm registry:build` runs `shadcn build`, which reads `registry.json` and writes one JSON file per item to `public/r`. Commit the result. To install from a local server:

```bash
pnpm dlx shadcn@latest add http://localhost:3000/r/glass-dock.json
```

## Deploy

The site is static apart from the Next.js runtime and needs no database. On Vercel, import the repository and keep the default build command, `pnpm build`. Elsewhere, run `pnpm build` and `pnpm start`.

Set these variables before building:

- `NEXT_PUBLIC_SITE_URL`: public address of the site. It appears in every install command.
- `NEXT_PUBLIC_GITHUB_URL`: address of the repository.

Registry files must be publicly reachable at `/r/<name>.json`.

## License

MIT
