"use client"

import { FileUpload, type FileUploadContext } from "./file-upload"

function readLocally(file: File, { onProgress, signal }: FileUploadContext) {
  return new Promise<void>((resolve, reject) => {
    const reader = new FileReader()
    signal.addEventListener("abort", () => reader.abort())
    reader.onprogress = (event) => onProgress(event.loaded / event.total)
    reader.onload = () => resolve()
    reader.onerror = () => reject(new Error("The browser could not read this file."))
    reader.readAsArrayBuffer(file)
  })
}

export default function FileUploadDemo() {
  return (
    <FileUpload
      className="max-w-md"
      accept="image/*,.pdf"
      maxSize={8 * 1024 * 1024}
      maxFiles={4}
      hint="Images or PDF, up to 8 MB each"
      upload={readLocally}
    />
  )
}
