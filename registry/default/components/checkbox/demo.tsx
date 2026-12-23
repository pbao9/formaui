"use client"

import * as React from "react"

import { Checkbox } from "./checkbox"

const sizes = ["sm", "default", "lg", "xl"] as const
const radii = ["none", "sm", "md", "lg", "full"] as const
const topics = ["Release notes", "Security advisories", "Community events"]

export default function CheckboxDemo() {
  const [chosen, setChosen] = React.useState<string[]>(["Release notes"])
  const all = chosen.length === topics.length

  return (
    <div className="flex flex-wrap items-start justify-center gap-x-14 gap-y-8 text-sm">
      <fieldset className="space-y-3">
        <legend className="sr-only">Email topics</legend>
        <label className="flex cursor-pointer items-center gap-3 font-medium">
          <Checkbox
            checked={all || (chosen.length > 0 && "indeterminate")}
            onCheckedChange={() => setChosen(all ? [] : topics)}
          />
          Email me about everything
        </label>
        <div className="space-y-3 pl-8">
          {topics.map((topic) => (
            <label key={topic} className="flex cursor-pointer items-center gap-3">
              <Checkbox
                checked={chosen.includes(topic)}
                onCheckedChange={(checked) =>
                  setChosen((current) =>
                    checked ? [...current, topic] : current.filter((entry) => entry !== topic)
                  )
                }
              />
              {topic}
            </label>
          ))}
        </div>
      </fieldset>
      <table>
        <caption className="sr-only">Checkbox sizes and radii</caption>
        <thead>
          <tr className="text-xs text-muted-foreground">
            <td />
            {radii.map((radius) => (
              <th key={radius} scope="col" className="w-11 pb-2 font-normal">
                {radius}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sizes.map((size) => (
            <tr key={size}>
              <th scope="row" className="pr-3 text-left text-xs font-normal text-muted-foreground">
                {size}
              </th>
              {radii.map((radius) => (
                <td key={radius} className="h-11">
                  <Checkbox
                    defaultChecked
                    size={size}
                    radius={radius}
                    aria-label={`Size ${size}, radius ${radius}`}
                    className="mx-auto"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
