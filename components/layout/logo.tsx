export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path d="M0 0h12v12H0z" className="fill-cobalt" />
        <path d="M12 12V0a12 12 0 0 1 12 12z" className="fill-marigold" />
        <path d="M0 12h12v12A12 12 0 0 1 0 12z" className="fill-coral" />
      </svg>
      Forma UI
    </span>
  )
}
