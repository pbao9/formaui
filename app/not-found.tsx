import Link from "next/link"

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 px-6">
      <h1 className="text-4xl font-semibold tracking-tight">There’s no page here</h1>
      <p className="max-w-[50ch] text-muted-foreground">
        The component may have been renamed. The catalog lists everything that’s published.
      </p>
      <Link href="/components" className="font-medium text-primary underline underline-offset-4">
        Browse components
      </Link>
    </main>
  )
}
