import { PdfViewer } from "./pdf-viewer"

export default function PdfViewerDemo() {
  return <PdfViewer className="max-w-2xl" src="/sample.pdf" title="sample.pdf" height={360} />
}
