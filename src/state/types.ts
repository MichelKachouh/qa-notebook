import { z } from 'zod'

export const planItemSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  state: z.enum(['open', 'done', 'ruled-out']),
})

export const sessionSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  notes: z.string(),
  plan: z.array(planItemSchema),
  hidden: z.array(z.string()),
  topics: z.array(z.string()).default([]),
  report: z.string(),
  updatedAt: z.number(),
})

export type PlanItem = z.infer<typeof planItemSchema>
export type Session = z.infer<typeof sessionSchema>
