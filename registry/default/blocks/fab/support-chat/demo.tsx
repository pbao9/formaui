"use client"

import * as React from "react"
import { LifeBuoy } from "lucide-react"

import { SupportChat, type SupportMessage } from "./support-chat"

const replies: Record<string, string> = {
  "Is there a berth free tonight?":
    "Yes, N14 is free until Thursday. It takes boats up to 12 metres.",
  "When does the fuel dock open?": "The fuel dock is open from 07:00 to 20:00, every day.",
}

export default function SupportChatDemo() {
  const [messages, setMessages] = React.useState<SupportMessage[]>([
    { id: "welcome", from: "agent", text: "Hello from the harbour office. What do you need?" },
  ])
  const [typing, setTyping] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const add = (from: SupportMessage["from"], text: string) =>
    setMessages((current) => [...current, { id: `${current.length}`, from, text }])

  return (
    <div className="min-h-dvh w-full self-stretch bg-[url(/scenes/harbor.svg)] bg-cover bg-center">
      <SupportChat
        defaultOpen
        title="Harbour office"
        subtitle="Usually replies in five minutes"
        avatar={
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-background"
          >
            <LifeBuoy className="size-5" />
          </span>
        }
        messages={messages}
        typing={typing}
        suggestions={Object.keys(replies)}
        onSend={(text) => {
          add("visitor", text)
          setTyping(true)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => {
            setTyping(false)
            add("agent", replies[text] ?? "Thanks, I’ll check with the dock crew and write back here.")
          }, 1400)
        }}
      />
    </div>
  )
}
