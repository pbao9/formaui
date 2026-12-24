import { Kbd, KbdGroup } from "./kbd"

export default function KbdDemo() {
  return (
    <ul className="w-full max-w-xs divide-y text-sm">
      {[
        ["Search", ["⌘", "K"]],
        ["Save", ["⌘", "S"]],
        ["Undo", ["⌘", "Z"]],
      ].map(([action, keys]) => (
        <li key={String(action)} className="flex justify-between py-3">
          {action}
          <KbdGroup keys={keys as string[]} />
        </li>
      ))}
      <li className="flex justify-between py-3">
        Close <Kbd>Esc</Kbd>
      </li>
    </ul>
  )
}
