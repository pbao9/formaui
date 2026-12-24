import { Lightbox } from "./lightbox"

export default function LightboxDemo() {
  return (
    <Lightbox
      className="justify-center"
      images={[
        { src: "/scenes/dunes.svg", alt: "Orange dunes under a low sun", caption: "Dunes at dusk" },
        { src: "/scenes/harbor.svg", alt: "Sailing boats in a calm harbor" },
        { src: "/scenes/peaks.svg", alt: "Snowy peaks at night" },
      ]}
    />
  )
}
