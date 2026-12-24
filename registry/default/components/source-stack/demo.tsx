"use client"

import { ShowcaseStage } from "@/components/forma-ui/showcase/stage"
// The animated preview from designme.dev, rebuilt from the React component: the sources open a moment after the answer appears.
import { useRef, useState } from "react";
import { SourceStack, type StackSource } from "./source-stack";
import { useStory } from "@/components/forma-ui/showcase/lib/useScript";

const open = () => {};
const SOURCES: StackSource[] = [
  { kind: 'web', title: 'Baymard: pricing page UX', host: 'baymard.com', relevance: .92, mark: 'B', color: 'var(--dm-av-b)', onOpen: open },
  { kind: 'web', title: 'Annual vs monthly anchoring study', host: 'cxl.com', relevance: .88, mark: 'C', color: 'var(--dm-av-r)', onOpen: open },
  { kind: 'file', title: 'Q3 conversion export.csv', host: 'Drive', relevance: .84, mark: 'CSV', color: 'var(--dm-av-m)', onOpen: open },
  { kind: 'figma', title: 'Pricing v4, frame 2', host: 'Figma', relevance: .8, mark: 'F', color: 'var(--dm-av-l)', onOpen: open },
  { kind: 'web', title: 'Stripe billing docs', host: 'stripe.com', relevance: .66, mark: 'S', color: 'var(--dm-av-k)', onOpen: open },
  { kind: 'file', title: 'Pricing research notes', host: 'Notion', relevance: .61, mark: 'N', color: 'var(--dm-av-t)', onOpen: open },
  { kind: 'figma', title: 'Checkout flow', host: 'Figma', relevance: .52, mark: 'F', color: 'var(--dm-av-l)', onOpen: open },
  { kind: 'web', title: 'NN/g on price framing', host: 'nngroup.com', relevance: .48, mark: 'N', color: 'var(--dm-av-y)', onOpen: open }
];

function SourceStackDemo() {
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // the sources open on their own a moment after it appears, unless you take over first
  useStory(ref, async ({ wait }) => { await wait(1100); setOpen(true); });
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <SourceStack sources={SOURCES} open={isOpen} onOpenChange={setOpen}>
        Annual plans convert about 18% better when the monthly price is shown crossed out next to them.
      </SourceStack>
    </div>
  );
}


export default function SourceStackDemoWrapper() {
  return (
    <ShowcaseStage>
      <SourceStackDemo />
    </ShowcaseStage>
  )
}
