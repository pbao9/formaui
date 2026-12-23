import { cn } from "cn"

import { FormTiles } from "@/components/shapes/form-tiles"
import { demos } from "@/components/component-preview/demos"
import { registryItems, type RegistryItem } from "@/lib/registry"

export async function DemoStage({ item, className }: { item: RegistryItem; className?: string }) {
  const { default: Demo } = await demos[item.name]()
  const isGlass = item.categories.some((category) => category.startsWith("glass"))

  return (
    <div
      className={cn(
        "relative isolate flex items-center-safe justify-center overflow-hidden",
        className
      )}
    >
      {isGlass && (
        <FormTiles
          offset={registryItems.indexOf(item) * 5}
          className="absolute top-1/2 left-1/2 -z-10 w-[max(100%,48rem)] -translate-1/2"
        />
      )}
      <Demo />
    </div>
  )
}
