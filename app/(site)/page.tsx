import Link from "next/link"

import { InstallationCommand } from "@/components/documentation/installation-command"
import { Exhibit } from "@/components/home/exhibit"
import { MaterialStage } from "@/components/home/material-stage"
import { GitHubIcon } from "@/components/layout/github-icon"
import { FormTiles } from "@/components/shapes/form-tiles"
import { categories, getItemsByCategory, itemHref } from "@/lib/registry"
import { site } from "@/lib/site"
import { GlassButton } from "@/registry/default/components/glass-button/glass-button"

export default function HomePage() {
  return (
    <>
      <section className="-mt-17 grid items-center gap-y-12 overflow-hidden lg:min-h-180 lg:grid-cols-[minmax(0,1fr)_minmax(0,46rem)]">
        <div className="relative z-10 px-5 pt-32 sm:px-8 lg:pt-20 lg:pr-6 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]">
          <h1 className="text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.98] font-semibold tracking-[-0.035em]">
            Glass, motion and form for React
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg leading-8 text-pretty text-muted-foreground">
            Forma UI is an open-source component collection built on shadcn/ui. Try a component
            here, install it with one command, and edit the source like any other file in your
            project.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <GlassButton asChild variant="prominent" size="lg">
              <Link href="/components">Browse components</Link>
            </GlassButton>
            <GlassButton asChild size="lg">
              <Link href="/docs">Read the docs</Link>
            </GlassButton>
          </div>
        </div>
        <MaterialStage>
          <FormTiles assemble className="w-full" />
        </MaterialStage>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-[1fr_1.5fr] lg:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Install from the terminal</h2>
            <p className="mt-3 max-w-[48ch] text-muted-foreground">
              Every component is a shadcn registry item. The CLI you already use copies the file,
              adds its dependencies and rewrites the imports.
            </p>
          </div>
          <InstallationCommand name="glass-dock" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <h2 className="text-3xl font-semibold tracking-tight">Try them here</h2>
        <p className="mt-3 max-w-[56ch] text-muted-foreground">
          These are the real components, running on this page.
        </p>
        <div className="mt-10 grid gap-x-6 gap-y-14 lg:grid-cols-6">
          <Exhibit name="command-menu" className="lg:col-span-4" stageClassName="min-h-120" />
          <Exhibit name="animated-card" className="lg:col-span-2" />
          <Exhibit name="glass-dock" className="lg:col-span-3" stageClassName="min-h-80" />
          <Exhibit name="file-upload" className="lg:col-span-3" stageClassName="min-h-80" />
          <Exhibit name="data-table" className="lg:col-span-6" />
          <Exhibit name="input" className="lg:col-span-2" />
          <Exhibit name="radio-group" className="lg:col-span-2" />
          <Exhibit name="switch" className="lg:col-span-2" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <h2 className="text-3xl font-semibold tracking-tight">Find what you need</h2>
        <dl className="mt-8 divide-y border-y">
          {categories.map((category) => (
            <div key={category.id} className="grid gap-x-12 gap-y-3 py-7 md:grid-cols-[1fr_1.5fr]">
              <dt>
                <Link
                  href={`/components#${category.id}`}
                  className="font-display text-xl font-semibold underline-offset-4 hover:underline"
                >
                  {category.title}
                </Link>
                <p className="mt-1 max-w-[40ch] text-muted-foreground">{category.description}</p>
              </dt>
              <dd className="flex flex-wrap content-start gap-x-5 gap-y-1.5">
                {getItemsByCategory(category.id).map((item) => (
                  <Link
                    key={item.name}
                    href={itemHref(item.name)}
                    className="font-medium underline decoration-border decoration-2 underline-offset-4 hover:decoration-primary"
                  >
                    {item.title}
                  </Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
        <div className="grid overflow-hidden rounded-[2rem] bg-ink text-white md:grid-cols-[1.4fr_1fr]">
          <div className="p-8 sm:p-12">
            <h2 className="max-w-[18ch] text-3xl font-semibold tracking-tight sm:text-4xl">
              Read it, fork it, send a component back
            </h2>
            <p className="mt-4 max-w-[46ch] leading-7 text-white/80">
              Forma UI is MIT licensed. The contribution guide walks through adding a component, its
              demo and its docs page.
            </p>
            <a
              href={site.github}
              className="mt-8 inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 font-medium text-black transition-colors hover:bg-white/85"
            >
              <GitHubIcon className="size-5" />
              Open on GitHub
            </a>
          </div>
          <div className="relative min-h-48 overflow-hidden">
            <FormTiles className="absolute top-0 left-0 w-[140%]" />
          </div>
        </div>
      </section>
    </>
  )
}
