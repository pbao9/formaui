"use client"

import { ShowcaseStage } from "@/components/forma-ui/showcase/stage"
// The preview from designme.dev, rebuilt from the React component: the Sales CRM forecast's three next steps.
import { ActionCards } from "./action-cards";
import { Demo } from "@/components/forma-ui/showcase/lib/Demo";

/* ---------- Action cards: each picture loops by itself, and holds while a mouse rests on the cards ---------- */
function ActionCardsDemo() {
  return <Demo switcher={null}><ActionCards /></Demo>;
}


export default function ActionCardsDemoWrapper() {
  return (
    <ShowcaseStage>
      <ActionCardsDemo />
    </ShowcaseStage>
  )
}
