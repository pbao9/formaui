"use client"

import { EmptyIllustration, type EmptyIllustrationScene } from "./empty-illustration"

const scenes: { scene: EmptyIllustrationScene; title: string; text: string; accent?: string }[] = [
  { scene: "inbox", title: "Nothing here yet", text: "New messages land in this box." },
  { scene: "search", title: "No matches", text: "Try a shorter word or fewer filters." },
  {
    scene: "folder",
    title: "Empty folder",
    text: "Drop files here to get started.",
    accent: "[--empty-accent:oklch(0.7_0.15_65)]",
  },
  {
    scene: "offline",
    title: "You’re offline",
    text: "We’ll reconnect as soon as we can.",
    accent: "[--empty-accent:oklch(0.62_0.12_185)]",
  },
]

export default function EmptyIllustrationDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-x-6 gap-y-10 sm:grid-cols-2">
      {scenes.map(({ scene, title, text, accent }) => (
        <div key={scene} className="flex flex-col items-center text-center">
          <EmptyIllustration scene={scene} className={accent} />
          <p className="mt-3 font-semibold">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{text}</p>
        </div>
      ))}
    </div>
  )
}
