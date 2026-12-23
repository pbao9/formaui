import { AnimatedCard, AnimatedCardLayer } from "./animated-card"

export default function AnimatedCardDemo() {
  return (
    <AnimatedCard className="w-full max-w-xs overflow-visible p-0">
      <div className="relative h-44 [transform-style:preserve-3d]">
        <div className="absolute inset-0 rounded-t-2xl bg-marigold" />
        <AnimatedCardLayer
          depth={36}
          className="absolute top-8 left-8 size-24 rounded-full bg-cobalt"
        />
        <AnimatedCardLayer
          depth={64}
          className="absolute right-8 bottom-6 h-16 w-32 rounded-t-full bg-coral"
        />
      </div>
      <AnimatedCardLayer depth={28} className="space-y-1.5 p-6">
        <h3 className="text-lg font-semibold">Paper theatre</h3>
        <p className="text-sm leading-6 text-muted-foreground">
          Each shape sits at its own depth. Move the pointer across the card to see them separate.
        </p>
      </AnimatedCardLayer>
    </AnimatedCard>
  )
}
