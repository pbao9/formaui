import { Accordion } from "./accordion"

export default function AccordionDemo() {
  return (
    <Accordion
      className="max-w-lg"
      defaultValue={["cancel"]}
      items={[
        {
          value: "cancel",
          title: "Can I cancel a booking?",
          content:
            "Yes, free of charge until 48 hours before arrival. After that the first night is charged.",
        },
        {
          value: "pets",
          title: "Are dogs welcome?",
          content:
            "In the garden rooms, yes. Let us know the breed so we can prepare a bed of the right size.",
        },
        {
          value: "late",
          title: "What if I arrive late?",
          content: "Reception closes at 23:00. We send a door code to anyone arriving after that.",
        },
      ]}
    />
  )
}
