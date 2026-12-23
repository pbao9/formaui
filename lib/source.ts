import { loader } from "fumadocs-core/source"
import { pageSchema } from "fumadocs-core/source/schema"
import { defineDocs } from "fumadocs-mdx/macro"
import { z } from "zod"

const schema = pageSchema.extend({
  previewHeight: z.number().default(420),
  inlinePreview: z.boolean().default(false),
  related: z.array(z.string()).default([]),
})

const docs = defineDocs({ dir: "content/docs", docs: { schema } })
const blockDocs = defineDocs({ dir: "content/blocks", docs: { schema } })

export const source = loader(docs.toFumadocsSource(), { baseUrl: "/docs" })
export const blockSource = loader(blockDocs.toFumadocsSource(), { baseUrl: "/blocks" })
