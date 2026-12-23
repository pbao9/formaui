import { GlassImage } from "./glass-image"

export default function GlassImageDemo() {
  return (
    <GlassImage
      className="justify-center"
      imageClassName="h-32 w-48"
      images={[
        { src: "/scenes/dunes.svg", alt: "Orange dunes under a low sun" },
        { src: "/scenes/harbor.svg", alt: "Sailing boats in a calm harbor" },
        { src: "/scenes/peaks.svg", alt: "Snowy peaks at night" },
      ]}
    />
  )
}
