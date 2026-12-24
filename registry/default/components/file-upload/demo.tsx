"use client"

import { FileUpload, type FileUploadContext } from "./file-upload"

function simulateUpload(file: File, { onProgress, signal }: FileUploadContext) {
  return new Promise<void>((resolve, reject) => {
    const duration = Math.min(2400, Math.max(1200, file.size / 1200))
    const startedAt = performance.now()
    let frame = 0

    const onAbort = () => {
      cancelAnimationFrame(frame)
      reject(new DOMException("Upload aborted", "AbortError"))
    }

    if (signal.aborted) {
      onAbort()
      return
    }

    signal.addEventListener("abort", onAbort, { once: true })

    const tick = (now: number) => {
      const elapsed = now - startedAt
      const linear = Math.min(1, elapsed / duration)
      const eased = 1 - (1 - linear) ** 2.2
      onProgress(eased)
      if (linear >= 1) {
        signal.removeEventListener("abort", onAbort)
        resolve()
      } else {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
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
      upload={simulateUpload}
    />
  )
}
