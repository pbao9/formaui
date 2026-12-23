"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"

export type GlassCarouselProps = Omit<React.ComponentProps<"section">, "aria-label"> & {
  label: string
  autoplay?: number
}

export function GlassCarousel({
  label,
  autoplay,
  className,
  children,
  ...props
}: GlassCarouselProps) {
  const track = React.useRef<HTMLDivElement>(null)
  const slides = React.Children.toArray(children)
  const count = slides.length
  const [index, setIndex] = React.useState(0)
  const [playing, setPlaying] = React.useState(Boolean(autoplay))
  const [held, setHeld] = React.useState(false)

  const goTo = React.useCallback(
    (next: number) => {
      const element = track.current
      if (!element) return
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
      element.scrollTo({
        left: ((next + count) % count) * element.clientWidth,
        behavior: reduced ? "auto" : "smooth",
      })
    },
    [count]
  )

  React.useEffect(() => {
    if (!autoplay || !playing || held) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setTimeout(() => goTo(index + 1), autoplay)
    return () => clearTimeout(timer)
  }, [autoplay, playing, held, index, goTo])

  const controlClass = "glass glass-soft grid size-10 place-items-center rounded-full"

  return (
    <section
      data-slot="glass-carousel"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className={cn("relative w-full text-foreground", className)}
      {...props}
    >
      <div
        ref={track}
        tabIndex={0}
        role="group"
        aria-label={`${label}, slides`}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget
          setIndex(Math.round(scrollLeft / clientWidth))
        }}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, position) => (
          <div
            key={position}
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} of ${count}`}
            inert={position !== index}
            className="w-full shrink-0 snap-center"
          >
            {slide}
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => goTo(index - 1)}
        className={cn(controlClass, "absolute top-1/2 left-3 -translate-y-1/2")}
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => goTo(index + 1)}
        className={cn(controlClass, "absolute top-1/2 right-3 -translate-y-1/2")}
      >
        <ChevronRight className="size-5" />
      </button>
      <div className="glass glass-soft absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center rounded-full px-1.5">
        {autoplay && (
          <button
            type="button"
            aria-label={playing ? "Pause slides" : "Play slides"}
            onClick={() => setPlaying(!playing)}
            className="glass-hover grid size-7 place-items-center rounded-full"
          >
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </button>
        )}
        {slides.map((_, position) => (
          <button
            key={position}
            type="button"
            aria-label={`Go to slide ${position + 1}`}
            aria-current={position === index || undefined}
            onClick={() => goTo(position)}
            className="group grid h-8 place-items-center px-1"
          >
            <span className="h-2 w-2 rounded-full bg-foreground/40 transition-all group-aria-[current]:w-5 group-aria-[current]:bg-foreground" />
          </button>
        ))}
      </div>
    </section>
  )
}
