import { ResizablePanels } from "./resizable"

export default function ResizableDemo() {
  return (
    <div className="h-72 w-full max-w-xl">
      <ResizablePanels
        defaultSize={35}
        start={<div className="p-4 text-sm font-medium">Folders</div>}
        end={
          <ResizablePanels
            orientation="vertical"
            className="rounded-none border-0"
            start={<div className="p-4 text-sm">Preview</div>}
            end={<div className="p-4 text-sm">Details</div>}
          />
        }
      />
    </div>
  )
}
