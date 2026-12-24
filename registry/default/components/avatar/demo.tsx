import { Avatar, AvatarGroup } from "./avatar"

const crew = [
  { name: "Mai Tran" },
  { name: "Jonas Weber" },
  { name: "Aiko Mori" },
  { name: "Leo Martins" },
  { name: "Sara Lindqvist" },
  { name: "Tomás Reyes" },
]

export default function AvatarDemo() {
  return (
    <div className="flex flex-col items-center gap-7">
      <div className="flex items-center gap-4">
        <Avatar name="Forma UI" src="/icon.svg" size="lg" />
        <Avatar name="Mai Tran" size="lg" status="online" />
        <Avatar name="Jonas Weber" status="away" />
        <Avatar name="Aiko" size="sm" />
        <Avatar name="Leo Martins" shape="square" status="busy" />
      </div>
      <AvatarGroup people={crew} aria-label="Crew" />
    </div>
  )
}
