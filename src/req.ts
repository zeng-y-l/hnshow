import * as z from 'zod/mini'

export type Item = z.infer<typeof item>
export const item = z.object({
  author: z.string(),
  get children() { return z.array(item) },
  created_at: z.iso.datetime(),
  id: z.number(),
  text: z.nullable(z.string()),
  url: z.nullable(z.string()),
  title: z.nullable(z.string()),
  points: z.nullable(z.number()),
  type: z.enum(['story', 'comment', 'job']),
})

export const request = async (id: string, signal?: AbortSignal) => {
  const res = await fetch(`https://hn.algolia.com/api/v1/items/${id}`, { signal })
  const data = await res.json()
  return item.parse(data)
}