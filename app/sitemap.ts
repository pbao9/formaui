import type { MetadataRoute } from "next"

import { blockCategories, blocks } from "@/lib/registry"
import { site } from "@/lib/site"
import { source } from "@/lib/source"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: site.url,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${site.url}/components`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${site.url}/blocks`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ]

  const docRoutes: MetadataRoute.Sitemap = source.getPages().map((page) => ({
    url: `${site.url}${page.url}`,
    lastModified,
    changeFrequency: page.url === "/docs" ? "weekly" : "monthly",
    priority: page.url === "/docs" ? 0.9 : 0.8,
  }))

  const blockCategoryRoutes: MetadataRoute.Sitemap = blockCategories.map(({ id }) => ({
    url: `${site.url}/blocks/${id}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.8,
  }))

  const blockRoutes: MetadataRoute.Sitemap = blocks.map(({ name }) => ({
    url: `${site.url}/blocks/${name}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }))

  return [...staticRoutes, ...docRoutes, ...blockCategoryRoutes, ...blockRoutes]
}
