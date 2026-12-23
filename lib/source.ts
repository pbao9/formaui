import { loader } from "fumadocs-core/source"
import { pageSchema } from "fumadocs-core/source/schema"
import { defineDocs } from "fumadocs-mdx/macro"
import { z } from "zod"

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: pageSchema.extend({
      previewHeight: z.number().default(420),
      inlinePreview: z.boolean().default(false),
      related: z.array(z.string()).default([]),
    }),
  },
})

export const source = loader(docs.toFumadocsSource(), { baseUrl: "/docs" })
