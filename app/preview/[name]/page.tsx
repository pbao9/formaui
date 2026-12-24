import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DemoStage } from "@/components/component-preview/demo-stage"
import { InlineScript } from "@/components/layout/inline-script"
import { MotionPreferences } from "@/components/layout/motion-preferences"
import { getRegistryItem, registryItems } from "@/lib/registry"

type Props = { params: Promise<{ name: string }> }

const themeScript = `try{var t=new URLSearchParams(location.search).get("theme")||localStorage.getItem("theme");document.documentElement.classList.toggle("dark",t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches))}catch(e){}`

export const dynamicParams = false

export const generateStaticParams = () => registryItems.map(({ name }) => ({ name }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getRegistryItem((await params).name)
  return { title: `${item?.title} preview`, robots: { index: false, follow: false } }
}

export default async function PreviewPage({ params }: Props) {
  const item = getRegistryItem((await params).name)
  if (!item) notFound()

  return (
    <MotionPreferences>
      <InlineScript html={themeScript} />
      {item.type === "registry:block" ? (
        <DemoStage item={item} className="min-h-dvh overflow-visible" />
      ) : (
        <main>
          <h1 className="sr-only">{item.title} preview</h1>
          <DemoStage item={item} className="min-h-dvh px-4 pt-20 pb-10 sm:px-8" />
        </main>
      )}
    </MotionPreferences>
  )
}
