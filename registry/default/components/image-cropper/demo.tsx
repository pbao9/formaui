"use client"

import * as React from "react"

import { ImageCropper } from "./image-cropper"

export default function ImageCropperDemo() {
  const [result, setResult] = React.useState("")

  React.useEffect(() => () => URL.revokeObjectURL(result), [result])

  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <ImageCropper
        src="/scenes/harbor.svg"
        shape="circle"
        onCrop={(blob) => setResult(URL.createObjectURL(blob))}
      />
      {result && <img src={result} alt="Cropped result" className="size-32 rounded-full" />}
    </div>
  )
}
