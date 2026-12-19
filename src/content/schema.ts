import { z } from 'zod'

export const GROUPS = ['same-bug', 'one-thing-different', 'what-it-touches', 'break-the-fix'] as const

const suggestionSchema = z.object({
  id: z.string().min(1),
  group: z.enum(GROUPS),
  text: z.string().trim().min(1),
  why: z.string().trim().min(1).optional(),
})

export const topicSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    always: z.boolean().optional(),
    triggers: z.array(z.string().trim().min(1)),
    suggestions: z.array(suggestionSchema).min(1),
  })
  .superRefine((topic, ctx) => {
    const seen = new Set<string>()
    for (const s of topic.suggestions) {
      if (seen.has(s.id)) {
        ctx.addIssue({ code: 'custom', message: `duplicate suggestion id: ${s.id}` })
      }
      seen.add(s.id)
    }
    if (!topic.always && topic.triggers.length === 0) {
      ctx.addIssue({ code: 'custom', message: 'a topic that is not always-on needs at least one trigger' })
    }
  })

export const kitSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  topics: z.array(z.string().min(1)),
  planItems: z.array(z.string().min(1)).min(1),
})

export type Group = (typeof GROUPS)[number]
export type Suggestion = z.infer<typeof suggestionSchema>
export type Topic = z.infer<typeof topicSchema>
export type Kit = z.infer<typeof kitSchema>
