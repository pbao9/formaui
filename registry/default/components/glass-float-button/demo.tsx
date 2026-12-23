"use client"

import * as React from "react"
import { FileText, Image as ImageIcon, Mic } from "lucide-react"

import { GlassFloatButton } from "./glass-float-button"

export default function GlassFloatButtonDemo() {
  const [created, setCreated] = React.useState("Nothing added yet")

  return (
    <>
      <p aria-live="polite" className="glass rounded-full px-5 py-2.5 text-sm">
        {created}
      </p>
      <GlassFloatButton
        label="Add"
        className="absolute"
        actions={[
          {
            label: "Voice memo",
            icon: <Mic />,
            onSelect: () => setCreated("Voice memo added"),
          },
          { label: "Photo", icon: <ImageIcon />, onSelect: () => setCreated("Photo added") },
          { label: "Note", icon: <FileText />, onSelect: () => setCreated("Note added") },
        ]}
      />
    </>
  )
}
