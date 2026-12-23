import { Tabs } from "./tabs"

const text = (children: string) => (
  <p className="text-sm leading-6 text-muted-foreground">{children}</p>
)

export default function TabsDemo() {
  return (
    <div className="w-full max-w-md space-y-9">
      <Tabs
        label="Trip"
        items={[
          {
            value: "stay",
            label: "Stay",
            content: text("Two nights at Hotel Vela, room 14, breakfast included."),
          },
          {
            value: "travel",
            label: "Travel",
            content: text("Ferry from Pier 4 at 09:20. Boarding opens half an hour before."),
          },
          {
            value: "notes",
            label: "Notes",
            content: text("Bring a jacket. It gets windy on the upper deck."),
          },
        ]}
      />
      <Tabs
        variant="line"
        label="Account"
        items={[
          {
            value: "profile",
            label: "Profile",
            content: text("Your name and photo are visible to people you invite."),
          },
          {
            value: "billing",
            label: "Billing",
            content: text("The next invoice is due on 1 March."),
          },
          { value: "team", label: "Team", disabled: true, content: null },
        ]}
      />
    </div>
  )
}
