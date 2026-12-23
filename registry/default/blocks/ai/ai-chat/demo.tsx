"use client"

import * as React from "react"

import { AiChat, type AiConversation, type AiMessage, type AiToolCall } from "./ai-chat"

const models = [
  { id: "swift", name: "Swift", description: "Quick answers for everyday questions" },
  { id: "deep", name: "Deep", description: "Slower, better at planning" },
]

const searchCall: AiToolCall = {
  id: "berths",
  name: "Search free berths",
  status: "done",
  input: "length: 12 m\nfrom: 14 June\nnights: 3",
  output: "N14, 12 m, free until 18 June\nS09, 13 m, free until 17 June",
}

const answer =
  "Two berths fit a 12 metre boat for those three nights.\n\nN14 is closer to the showers and costs 48 € a night. S09 has more room to turn and costs 52 €. I’d hold N14, because the wind is forecast from the south on the 15th and the north pontoon is sheltered."

const initialConversations: AiConversation[] = [
  { id: "berth", title: "Berth for a 12 m yacht", time: "Today" },
  { id: "storm", title: "Storm plan for the south pontoon", time: "Yesterday" },
]

const initialMessages: Record<string, AiMessage[]> = {
  berth: [
    {
      id: "b1",
      role: "user",
      content: "Do we have room for a 12 metre yacht from 14 June, three nights?",
    },
    { id: "b2", role: "assistant", content: answer, toolCalls: [searchCall] },
  ],
  storm: [
    { id: "s1", role: "user", content: "Who do I need to move before the gale on Friday?" },
    {
      id: "s2",
      role: "assistant",
      content:
        "Three boats sit on the exposed side: Petrel, Solveig and Old Salt. N02, N11 and N14 are free on the sheltered side and long enough for each of them.",
    },
  ],
}

export default function AiChatDemo() {
  const [conversations, setConversations] = React.useState(initialConversations)
  const [conversationId, setConversationId] = React.useState<string | null>("berth")
  const [threads, setThreads] = React.useState(initialMessages)
  const [modelId, setModelId] = React.useState("swift")
  const [running, setRunning] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)
  const counter = React.useRef(0)

  const stop = () => {
    clearInterval(timer.current)
    setRunning(false)
  }

  React.useEffect(() => () => clearInterval(timer.current), [])

  const reply = (thread: string, history: AiMessage[]) => {
    const id = `reply-${(counter.current += 1)}`
    const words = answer.split(/(?<=\s)/)
    let step = 0

    const show = (message: Partial<AiMessage>) =>
      setThreads((current) => ({
        ...current,
        [thread]: [...history, { id, role: "assistant", content: "", ...message }],
      }))

    clearInterval(timer.current)
    setRunning(true)
    show({})
    timer.current = setInterval(() => {
      step += 1
      if (step < 8) return
      if (step < 24) {
        show({ toolCalls: [{ ...searchCall, status: "running", output: undefined }] })
        return
      }
      show({ toolCalls: [searchCall], content: words.slice(0, (step - 23) * 2).join("") })
      if ((step - 23) * 2 >= words.length) stop()
    }, 60)
  }

  const send = (text: string) => {
    const thread = conversationId ?? `new-${(counter.current += 1)}`
    if (!conversationId) {
      setConversations((current) => [{ id: thread, title: text, time: "Just now" }, ...current])
      setConversationId(thread)
    }
    reply(thread, [
      ...(threads[thread] ?? []),
      { id: `sent-${(counter.current += 1)}`, role: "user", content: text },
    ])
  }

  return (
    <AiChat
      conversations={conversations}
      conversationId={conversationId}
      onConversationChange={(id) => {
        stop()
        setConversationId(id)
      }}
      onNewConversation={() => {
        stop()
        setConversationId(null)
      }}
      messages={conversationId ? (threads[conversationId] ?? []) : []}
      onSend={send}
      onStop={stop}
      onRegenerate={() => {
        if (conversationId) reply(conversationId, threads[conversationId].slice(0, -1))
      }}
      running={running}
      models={models}
      modelId={modelId}
      onModelChange={setModelId}
      placeholder="Ask about berths, boats or weather"
      emptyTitle="Ask about your harbour"
      suggestions={[
        "Which berths are free this weekend?",
        "Draft a message about Friday’s gale",
        "Who still owes a deposit?",
      ]}
    />
  )
}
