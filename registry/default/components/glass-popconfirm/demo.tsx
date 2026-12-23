"use client"

import * as React from "react"

import { GlassPopconfirm } from "./glass-popconfirm"

export default function GlassPopconfirmDemo() {
  const [albums, setAlbums] = React.useState(["Winter 2025", "Lisbon", "Studio"])

  return (
    <ul className="glass w-full max-w-sm divide-y divide-foreground/12 rounded-3xl px-5 py-2 text-sm">
      {albums.map((album) => (
        <li key={album} className="flex h-14 items-center justify-between">
          {album}
          <GlassPopconfirm
            title={`Delete “${album}”?`}
            description="The photos stay in your library."
            confirmLabel="Delete"
            tone="danger"
            onConfirm={async () => {
              await new Promise((resolve) => setTimeout(resolve, 700))
              setAlbums((current) => current.filter((entry) => entry !== album))
            }}
            aria-label={`Delete ${album}`}
            className="glass-hover h-9 rounded-full px-4 font-medium"
          >
            Delete
          </GlassPopconfirm>
        </li>
      ))}
      {!albums.length && <li className="py-6 text-center">No albums left.</li>}
    </ul>
  )
}
