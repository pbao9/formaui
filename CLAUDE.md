# Forma UI

Commands and the steps for adding a component are in README.md. This file records why things are the way they are.

- One Next.js app at the root, as in the official shadcn registry template. No monorepo until there is a second app.
- `registry/default` never imports from the site. Items never reference each other by URL, so installs don't depend on a hosted domain. Most are a single file. An item that needs another component bundles that file in its own `files`, as `data-table` does with `checkbox.tsx` and `context-menu.tsx`, and imports it from `@/components/forma-ui/<name>`. `tsconfig.json` maps that path back to `registry/default`.
- `DataTable` cells paint their own background from `--row` and `--head`, which must stay opaque, because pinned cells slide over the others. The table uses separate borders since collapsed borders don't move with sticky cells. End pins only stick from the `@lg` container width, otherwise they would cover most of a phone screen.
- `DataTable` has one context menu around `tbody` and remembers the row under the pointer, instead of a menu per row. The trigger has to be the `tbody` itself, so it gets `asChild` through `React.createElement`, which the shadcn CLI leaves alone.
- `Select` lists set to open left or right open below when neither side has room. Radix only flips to the opposite side, which left the list off screen on phones.
- No focus halos or hover rings. Fields only change border color, buttons use fill and a slight press scale, and keyboard focus is a crisp 2 pixel outline. Elements with that outline must not have `outline-none`, because in Tailwind v4 it also turns off `focus-visible:outline-2`.
- Ant Design counterparts live in the `glass`, `glass-inputs`, `glass-display` and `glass-feedback` categories. `DemoStage` draws the coloured tiles behind any category that starts with `glass`. Pure layout helpers such as Flex, Grid and Space are left to Tailwind.
- `GlassTour` measures its target on every frame, because no single event covers scrolling, resizing and layout changes in nested containers.
- `GlassMentions` inserts with `document.execCommand("insertText")`. It is deprecated, but it is the only way to edit a `textarea` that keeps native undo and still fires React's `onChange`. The list is placed by copying the text into a hidden mirror element, because a `textarea` doesn't expose character positions.
- `GlassAutocomplete` and `GlassMentions` ignore keys while `isComposing`, because Vietnamese input methods use Enter and arrows to finish a word.
- `Checkbox` radii are percentages. Theme radius tokens are sized for cards and fields, and `rounded-md` turned a 20 pixel box into a circle.
- `registry/default/styles/glass.css` is the only place glass is defined. `scripts/sync-glass.mjs` copies the utilities each item uses into its `css` field in `registry.json`.
- Components import `cn` from the `cn` package, which is what current shadcn/ui components do.
- Radix primitives are used directly instead of `asChild` on shadcn's Button, so components also work in Base UI flavoured shadcn projects. In those projects the shadcn CLI rewrites every JSX `asChild` to `render`, which breaks Radix, so distributed files use `motion.create(Dialog.Content)` and never `asChild` in JSX.
- Overlay exits use short tweens. In WebKit, a spring exit that interrupted the entrance sometimes never finished and left the dialog mounted.
- Live previews run in an iframe so viewport controls trigger real media queries and the preview theme is independent. Docs pages with `inlinePreview: true` render the demo on the page instead, because notifications have to appear against the real window. Those previews follow the page theme and have no viewport controls.
- An element with `backdrop-filter` or reduced opacity becomes the backdrop root of its children. Glass panels are therefore siblings of overlays and bars, never children.
- `CommandMenu` starts with nothing highlighted unless it autofocuses. cmdk scrolls the highlighted item into view on mount, which would scroll the host page.
- `GlassNotification` counts down with a motion value that also drives the progress bar. The bar stays mounted and is hidden with CSS, because Motion stops a value's animation when its last subscriber unmounts, and the notification would never close.
- `RichTextarea` is separate from `Textarea`, which stays a native field with native props and no editor dependency. It commits its initial content synchronously (`discrete`), because Lexical otherwise commits in a microtask and the server renders an empty editor that fails hydration.
- `GooeyNotification` is opaque and separate from `GlassNotification`. Its drop and card merge through an SVG blur and alpha threshold, which would erase a translucent surface. The text sits outside the filtered layer to stay sharp.
- TypeScript stays on 6.0 and ESLint on 9 until `eslint-config-next` supports newer majors.
- No code comments. Put reasoning here or in commit messages.
