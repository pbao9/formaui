import { Image } from "./image"

export default function ImageDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <Image src="/scenes/dunes.svg" alt="Orange dunes under a low sun" caption="Cover" />
      <Image src="/scenes/harbor.svg" alt="Sailing boats" fit="contain" caption="Contain" />
      <Image src="/scenes/missing.svg" alt="A photo that is gone" caption="Failed to load" />
    </div>
  )
}
