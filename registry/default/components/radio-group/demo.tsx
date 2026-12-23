import { RadioGroup, RadioGroupCard, RadioGroupItem } from "./radio-group"

export default function RadioGroupDemo() {
  return (
    <div className="w-full max-w-md space-y-7">
      <RadioGroup defaultValue="courier" aria-label="Delivery">
        <RadioGroupCard value="courier" title="Courier" description="Arrives tomorrow" aside="€9" />
        <RadioGroupCard value="post" title="Post" description="Three to five days" aside="€4" />
        <RadioGroupCard
          value="pickup"
          title="Collect"
          description="Ready in two hours"
          aside="Free"
        />
      </RadioGroup>
      <RadioGroup defaultValue="weekly" aria-label="Summary email" className="flex flex-wrap gap-6">
        {["Daily", "Weekly", "Never"].map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <RadioGroupItem value={option.toLowerCase()} />
            {option}
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}
