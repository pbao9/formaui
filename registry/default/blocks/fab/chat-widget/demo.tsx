"use client"

import * as React from "react"

import { Avatar } from "@/components/forma-ui/avatar"

import { ChatWidget, type ChatWidgetMessage } from "./chat-widget"

const answers: Record<string, string> = {
  "Can I change my dates?":
    "Yes, up to 48 hours before you arrive. Open the booking and choose “Change dates”.",
  "Is there shore power?": "Every berth on the north pier has 16 A shore power, included in the rate.",
}

export default function ChatWidgetDemo() {
  const [messages, setMessages] = React.useState<ChatWidgetMessage[]>([
    { id: "hello", from: "agent", text: "Hi, this is Linh at Lervik marina. What do you need?" },
  ])
  const [typing, setTyping] = React.useState(false)
  const [opened, setOpened] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const add = (from: ChatWidgetMessage["from"], text: string) =>
    setMessages((current) => [...current, { id: `${current.length}`, from, text }])

  return (
    <div className="min-h-dvh p-6 sm:p-10">
      <h1 className="max-w-[16ch] text-4xl font-semibold tracking-tight">
        Your berth is booked for Friday
      </h1>
      <p className="mt-4 max-w-[46ch] text-lg leading-8 text-muted-foreground">
        We’ve kept N12 for Solveig from 14:30. Ask in the chat if your plans change. The replies in
        this demo are scripted.
      </p>
      <ChatWidget
        title="Thuy Linh"
        subtitle="Usually replies in a few minutes"
        avatar={<Avatar name="Thuy Linh" src="/avatars/thuylinh.svg" />}
        messages={messages}
        typing={typing}
        unread={opened ? 0 : 1}
        onOpenChange={() => setOpened(true)}
        suggestions={messages.length === 1 ? Object.keys(answers) : []}
        onSend={(text) => {
          add("visitor", text)
          setTyping(true)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => {
            setTyping(false)
            add("agent", answers[text] ?? "Thanks. I’ll check with the harbour office and write back.")
          }, 1400)
        }}
      />
    </div>
  )
}
