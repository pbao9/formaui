import { GlassCarousel } from "./glass-carousel"

const scenes = [
  { src: "/scenes/dunes.svg", alt: "Orange dunes under a low sun" },
  { src: "/scenes/harbor.svg", alt: "Sailing boats in a calm harbor" },
  { src: "/scenes/peaks.svg", alt: "Snowy peaks at night" },
]

export default function GlassCarouselDemo() {
  return (
    <GlassCarousel label="Places" autoplay={5000} className="max-w-xl">
      {scenes.map((scene) => (
        <div
          key={scene.src}
          role="img"
          aria-label={scene.alt}
          className="aspect-[3/2] bg-cover bg-center"
          style={{ backgroundImage: `url(${scene.src})` }}
        />
      ))}
    </GlassCarousel>
  )
}
