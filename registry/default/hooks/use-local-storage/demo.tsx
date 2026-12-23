"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { useLocalStorage } from "./use-local-storage"

const STORAGE_KEY = "forma-ui:demo-note"

export default function UseLocalStorageDemo() {
  const [note, setNote, removeNote] = useLocalStorage(
    STORAGE_KEY,
    "Persisted across reloads and tabs."
  )

  return (
    <div className="w-full max-w-md space-y-3 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-mono">{STORAGE_KEY}</span>
        <span>{note.length} chars</span>
      </div>

      <Input
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Type something to persist..."
        aria-label="Persisted note"
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setNote((prev) => `${prev} ✓`)}
        >
          Append check
        </Button>
        <Button variant="outline" size="sm" onClick={removeNote}>
          Reset to default
        </Button>
      </div>
    </div>
  )
}
