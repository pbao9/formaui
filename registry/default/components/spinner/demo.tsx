import { Spinner } from "./spinner"

export default function SpinnerDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-6">
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" className="text-primary" />
      </div>
      <button type="button" disabled className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring bg-primary text-primary-foreground hover:bg-primary/90">
        <Spinner size="sm" label="Saving" /> Saving
      </button>
    </div>
  )
}
