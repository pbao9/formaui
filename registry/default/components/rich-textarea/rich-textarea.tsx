"use client"

import * as React from "react"
import { $createCodeNode, $isCodeNode, CodeExtension } from "@lexical/code-core"
import { InitialStateExtension } from "@lexical/extension"
import { HistoryExtension } from "@lexical/history"
import { $createLinkNode, $isLinkNode, LinkExtension, TOGGLE_LINK_COMMAND } from "@lexical/link"
import {
  $isListNode,
  CheckListExtension,
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListExtension,
  REMOVE_LIST_COMMAND,
} from "@lexical/list"
import {
  $convertFromMarkdownString,
  $convertToMarkdownString,
  CHECK_LIST,
  registerMarkdownShortcuts,
  TRANSFORMERS as BASE_TRANSFORMERS,
} from "@lexical/markdown"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { ContentEditable } from "@lexical/react/LexicalContentEditable"
import { LexicalExtensionComposer } from "@lexical/react/LexicalExtensionComposer"
import { useLexicalSubscription } from "@lexical/react/useLexicalSubscription"
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
  RichTextExtension,
} from "@lexical/rich-text"
import { $forEachSelectedTextNode, $setBlocksType } from "@lexical/selection"
import { cn } from "cn"
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_LOW,
  configExtension,
  defineExtension,
  FORMAT_TEXT_COMMAND,
  HISTORY_MERGE_TAG,
  type LexicalCommand,
  type LexicalEditor,
  REDO_COMMAND,
  UNDO_COMMAND,
} from "lexical"
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link,
  List,
  ListChecks,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  SquareCode,
  Strikethrough,
  Undo2,
} from "lucide-react"
import { Toolbar } from "radix-ui"

const TRANSFORMERS = [CHECK_LIST, ...BASE_TRANSFORMERS]

const theme = {
  paragraph: "mb-2 last:mb-0",
  quote: "mb-2 border-l-2 border-border pl-3 text-muted-foreground last:mb-0",
  heading: {
    h1: "mb-2 text-xl leading-7 font-semibold last:mb-0",
    h2: "mb-2 text-lg leading-7 font-semibold last:mb-0",
    h3: "mb-2 font-semibold last:mb-0",
    h4: "mb-2 font-semibold last:mb-0",
    h5: "mb-2 font-semibold last:mb-0",
    h6: "mb-2 font-semibold last:mb-0",
  },
  list: {
    ul: "mb-2 list-disc pl-5 last:mb-0",
    ol: "mb-2 list-decimal pl-5 last:mb-0",
    checklist: "list-none! pl-0!",
    listitemChecked:
      "relative pl-6 outline-none focus-visible:before:outline-2 focus-visible:before:outline-offset-2 focus-visible:before:outline-ring text-muted-foreground line-through before:absolute before:top-1 before:left-0 before:flex before:size-4 before:cursor-pointer before:items-center before:justify-center before:rounded-[25%] before:border before:border-primary before:bg-primary before:text-xs before:leading-none before:text-primary-foreground before:content-['✓']",
    listitemUnchecked:
      "relative pl-6 outline-none focus-visible:before:outline-2 focus-visible:before:outline-offset-2 focus-visible:before:outline-ring before:absolute before:top-1 before:left-0 before:size-4 before:cursor-pointer before:rounded-[25%] before:border before:border-input before:content-['']",
    nested: { listitem: "list-none" },
  },
  link: "underline underline-offset-4",
  code: "mb-2 block overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-[0.9em] last:mb-0",
  text: {
    bold: "font-semibold",
    italic: "italic",
    strikethrough: "line-through",
    code: "rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]",
    highlight: "bg-yellow-200 text-black",
  },
}

const textFormats = [
  { format: "bold", label: "Bold", icon: Bold },
  { format: "italic", label: "Italic", icon: Italic },
  { format: "strikethrough", label: "Strikethrough", icon: Strikethrough },
  { format: "code", label: "Inline code", icon: Code },
  { format: "highlight", label: "Highlight", icon: Highlighter },
] as const

const headings = [
  { block: "h1", label: "Heading 1", icon: Heading1 },
  { block: "h2", label: "Heading 2", icon: Heading2 },
  { block: "h3", label: "Heading 3", icon: Heading3 },
] as const

const blocks = [
  { block: "bullet", label: "Bulleted list", icon: List },
  { block: "number", label: "Numbered list", icon: ListOrdered },
  { block: "check", label: "Checklist", icon: ListChecks },
  { block: "quote", label: "Quote", icon: Quote },
  { block: "code-block", label: "Code block", icon: SquareCode },
] as const

type Block = (typeof headings | typeof blocks)[number]["block"]

function $readActive() {
  const active = new Set<string>()
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return active

  for (const { format } of textFormats) {
    if (selection.hasFormat(format)) active.add(format)
  }
  const anchor = selection.anchor.getNode()
  const ancestors = [anchor, ...anchor.getParents()]
  const list = ancestors.find($isListNode)
  if (list) active.add(list.getListType())
  const heading = ancestors.find($isHeadingNode)
  if (heading) active.add(heading.getTag())
  if (ancestors.some($isQuoteNode)) active.add("quote")
  if (ancestors.some($isCodeNode)) active.add("code-block")
  if (ancestors.some($isLinkNode)) active.add("link")
  return active
}

function subscribeTo<T>($read: () => T) {
  return (editor: LexicalEditor) => ({
    initialValueFn: () => editor.getEditorState().read($read),
    subscribe: (callback: (value: T) => void) =>
      editor.registerUpdateListener(({ editorState }) => callback(editorState.read($read))),
  })
}

const activeSubscription = subscribeTo($readActive)
const lengthSubscription = subscribeTo(() => $getRoot().getTextContent().length)

function subscribeToAvailability(command: LexicalCommand<boolean>) {
  return (editor: LexicalEditor) => ({
    initialValueFn: () => false,
    subscribe: (callback: (value: boolean) => void) =>
      editor.registerCommand(
        command,
        (available) => {
          callback(available)
          return false
        },
        COMMAND_PRIORITY_LOW
      ),
  })
}

const canUndoSubscription = subscribeToAvailability(CAN_UNDO_COMMAND)
const canRedoSubscription = subscribeToAvailability(CAN_REDO_COMMAND)

const listCommands = {
  bullet: INSERT_UNORDERED_LIST_COMMAND,
  number: INSERT_ORDERED_LIST_COMMAND,
  check: INSERT_CHECK_LIST_COMMAND,
}

function $insertCodeBlock() {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return
  if (selection.isCollapsed()) {
    $setBlocksType(selection, () => $createCodeNode())
    return
  }
  const text = selection.getTextContent()
  selection.insertNodes([$createCodeNode()])
  const inserted = $getSelection()
  if ($isRangeSelection(inserted)) inserted.insertRawText(text)
}

function toggleBlock(editor: LexicalEditor, block: Block, active: boolean) {
  if (block === "bullet" || block === "number" || block === "check") {
    editor.dispatchCommand(active ? REMOVE_LIST_COMMAND : listCommands[block], undefined)
    return
  }
  editor.update(() => {
    if (active) $setBlocksType($getSelection(), () => $createParagraphNode())
    else if (block === "code-block") $insertCodeBlock()
    else if (block === "quote") $setBlocksType($getSelection(), () => $createQuoteNode())
    else $setBlocksType($getSelection(), () => $createHeadingNode(block))
  })
}

function clearFormatting(editor: LexicalEditor) {
  editor.update(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) return
    if (selection.isCollapsed()) selection.setFormat(0)
    else $forEachSelectedTextNode((node) => node.setFormat(0))
    $setBlocksType(selection, () => $createParagraphNode())
  })
}

function isLinkUrl(url: string) {
  return /^(https?:\/\/|mailto:|tel:)\S+$/i.test(url)
}

function $readLinkUrl() {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return ""
  const anchor = selection.anchor.getNode()
  return [anchor, ...anchor.getParents()].find($isLinkNode)?.getURL() ?? ""
}

function applyLink(editor: LexicalEditor, input: string) {
  const address = input.trim()
  const url = !address || isLinkUrl(address) ? address : `https://${address}`
  if (url && !isLinkUrl(url)) return false

  editor.update(() => {
    const selection = $getSelection()
    if (url && $isRangeSelection(selection) && selection.isCollapsed() && !$readLinkUrl()) {
      selection.insertNodes([$createLinkNode(url).append($createTextNode(address))])
    } else {
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, url || null)
    }
  })
  return true
}

function ToolbarToggle({
  label,
  icon: Icon,
  ...props
}: React.ComponentProps<typeof Toolbar.Button> & {
  label: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <Toolbar.Button
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-muted aria-pressed:text-foreground pointer-coarse:size-10"
      {...props}
    >
      <Icon className="size-4" />
    </Toolbar.Button>
  )
}

function LinkField({ onClose }: { onClose: () => void }) {
  const [editor] = useLexicalComposerContext()
  const [url, setUrl] = React.useState(() => editor.getEditorState().read($readLinkUrl))
  const [invalid, setInvalid] = React.useState(false)

  const close = () => {
    onClose()
    editor.focus()
  }
  const apply = () => {
    if (applyLink(editor, url)) close()
    else setInvalid(true)
  }

  return (
    <div className="flex items-center gap-1 border-b border-input p-1">
      <input
        autoFocus
        aria-label="Link address"
        aria-invalid={invalid || undefined}
        inputMode="url"
        placeholder="https://example.com"
        value={url}
        onChange={(event) => {
          setUrl(event.target.value)
          setInvalid(false)
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== "Escape") return
          event.preventDefault()
          event.stopPropagation()
          if (event.key === "Enter") apply()
          else close()
        }}
        className="h-8 min-w-0 flex-1 rounded-md bg-transparent px-2 outline-none placeholder:text-muted-foreground focus-visible:bg-muted aria-invalid:bg-red-600/10 pointer-coarse:h-10"
      />
      <button
        type="button"
        onClick={apply}
        className="h-8 rounded-md px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-10"
      >
        {url.trim() ? "Apply" : "Remove"}
      </button>
    </div>
  )
}

function EditorToolbar({ disabled }: { disabled: boolean }) {
  const [editor] = useLexicalComposerContext()
  const active = useLexicalSubscription(activeSubscription)
  const canUndo = useLexicalSubscription(canUndoSubscription)
  const canRedo = useLexicalSubscription(canRedoSubscription)
  const [linkOpen, setLinkOpen] = React.useState(false)

  const blockToggle = ({ block, ...item }: (typeof headings | typeof blocks)[number]) => (
    <ToolbarToggle
      key={block}
      {...item}
      disabled={disabled}
      aria-pressed={active.has(block)}
      onClick={() => toggleBlock(editor, block, active.has(block))}
    />
  )

  return (
    <>
      <Toolbar.Root
        aria-label="Formatting"
        className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-b border-input p-1"
      >
        <div className="flex gap-0.5">
          <ToolbarToggle
            label="Undo"
            icon={Undo2}
            disabled={disabled || !canUndo}
            onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
          />
          <ToolbarToggle
            label="Redo"
            icon={Redo2}
            disabled={disabled || !canRedo}
            onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
          />
        </div>
        <div className="flex gap-0.5">{headings.map(blockToggle)}</div>
        <div className="flex gap-0.5">
          {textFormats.map(({ format, ...item }) => (
            <ToolbarToggle
              key={format}
              {...item}
              disabled={disabled}
              aria-pressed={active.has(format)}
              onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)}
            />
          ))}
        </div>
        <div className="flex gap-0.5">{blocks.map(blockToggle)}</div>
        <div className="flex gap-0.5">
          <ToolbarToggle
            label="Link"
            icon={Link}
            disabled={disabled}
            aria-pressed={active.has("link")}
            aria-expanded={linkOpen}
            onClick={() => setLinkOpen(!linkOpen)}
          />
          <ToolbarToggle
            label="Clear formatting"
            icon={RemoveFormatting}
            disabled={disabled}
            onClick={() => clearFormatting(editor)}
          />
        </div>
      </Toolbar.Root>
      {linkOpen && !disabled && <LinkField onClose={() => setLinkOpen(false)} />}
    </>
  )
}

function EditorState({
  name,
  disabled,
  defaultValue,
  onValueChange,
}: Pick<RichTextareaProps, "name" | "defaultValue" | "onValueChange"> & { disabled: boolean }) {
  const [editor] = useLexicalComposerContext()
  const [value, setValue] = React.useState(defaultValue ?? "")
  const lastValue = React.useRef<string | null>(null)

  React.useEffect(() => editor.setEditable(!disabled), [editor, disabled])

  React.useEffect(() => {
    const readMarkdown = () =>
      editor.getEditorState().read(() => $convertToMarkdownString(TRANSFORMERS))
    lastValue.current ??= readMarkdown()

    return editor.registerUpdateListener(({ dirtyElements, dirtyLeaves }) => {
      if (!dirtyElements.size && !dirtyLeaves.size) return
      const next = readMarkdown()
      if (next === lastValue.current) return
      lastValue.current = next
      setValue(next)
      onValueChange?.(next)
    })
  }, [editor, onValueChange])

  return name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null
}

function CharacterCount() {
  const length = useLexicalSubscription(lengthSubscription)

  return (
    <p className="mt-1.5 text-right text-xs text-muted-foreground tabular-nums">
      {length}
      <span className="sr-only"> characters</span>
    </p>
  )
}

export type RichTextareaProps = Omit<
  React.ComponentProps<"div">,
  "children" | "contentEditable" | "defaultValue" | "onChange"
> & {
  defaultValue?: string
  onValueChange?: (markdown: string) => void
  name?: string
  placeholder?: string
  disabled?: boolean
  showCount?: boolean
}

export function RichTextarea({
  className,
  defaultValue,
  onValueChange,
  name,
  placeholder = "",
  disabled = false,
  showCount = false,
  ...props
}: RichTextareaProps) {
  const [extension] = React.useState(() =>
    defineExtension({
      name: "forma-ui/rich-textarea",
      dependencies: [
        configExtension(InitialStateExtension, {
          updateOptions: { discrete: true, tag: HISTORY_MERGE_TAG },
        }),
        RichTextExtension,
        HistoryExtension,
        ListExtension,
        CheckListExtension,
        configExtension(LinkExtension, { validateUrl: isLinkUrl }),
        CodeExtension,
      ],
      theme,
      editable: !disabled,
      $initialEditorState: () => $convertFromMarkdownString(defaultValue ?? "", TRANSFORMERS),
      register: (editor) => registerMarkdownShortcuts(editor, TRANSFORMERS),
    })
  )

  return (
    <div data-slot="rich-textarea" className="w-full">
      <LexicalExtensionComposer extension={extension} contentEditable={null}>
        <div
          data-disabled={disabled || undefined}
          className={cn(
            "w-full rounded-lg border border-input bg-card text-base leading-6 text-card-foreground transition-colors hover:border-foreground/35 has-[[contenteditable]:focus-visible]:border-ring has-[[aria-invalid=true]]:border-red-600 data-disabled:cursor-not-allowed data-disabled:opacity-50 sm:text-sm dark:has-[[aria-invalid=true]]:border-red-400",
            className
          )}
        >
          <EditorToolbar disabled={disabled} />
          <div className="relative">
            <ContentEditable
              {...props}
              aria-disabled={disabled || undefined}
              aria-placeholder={placeholder}
              placeholder={
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-3 top-2.5 truncate text-muted-foreground"
                >
                  {placeholder}
                </div>
              }
              className="max-h-80 min-h-24 overflow-y-auto px-3 py-2.5 wrap-break-word outline-none"
            />
          </div>
        </div>
        <EditorState
          name={name}
          disabled={disabled}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
        />
        {showCount && <CharacterCount />}
      </LexicalExtensionComposer>
    </div>
  )
}
