import { ImageCompare } from "./image-compare"

export default function ImageCompareDemo() {
  return (
    <ImageCompare
      className="max-w-xl"
      before="/scenes/dunes.svg"
      after="/scenes/peaks.svg"
      alt="The same hill at noon and at night"
    />
  )
}
