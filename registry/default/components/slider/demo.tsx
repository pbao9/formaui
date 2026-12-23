"use client"

import * as React from "react"

import { Slider } from "./slider"

export default function SliderDemo() {
  const [price, setPrice] = React.useState([80, 240])

  return (
    <div className="w-full max-w-sm space-y-9 text-sm">
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="font-medium">Price per night</span>
          <span className="tabular-nums">
            €{price[0]} to €{price[1]}
          </span>
        </div>
        <Slider
          thumbLabels={["Lowest price", "Highest price"]}
          formatValue={(value) => `€${value}`}
          min={20}
          max={400}
          step={10}
          minStepsBetweenThumbs={2}
          value={price}
          onValueChange={setPrice}
        />
      </div>
      <div className="space-y-3">
        <span className="font-medium">Volume</span>
        <Slider thumbLabels={["Volume"]} formatValue={(value) => `${value}%`} defaultValue={[60]} />
      </div>
    </div>
  )
}
