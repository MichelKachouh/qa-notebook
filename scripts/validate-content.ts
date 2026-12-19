import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { kitSchema, topicSchema } from '../src/content/schema.ts'

function filesIn(root: string, folder: string): string[] {
  const dir = join(root, folder)
  return existsSync(dir) ? readdirSync(dir).sort().map((name) => `${folder}/${name}`) : []
}

function message(error: unknown): string {
  return error instanceof Error ? error.message.replace(/\s+/g, ' ') : String(error)
}

export function validateContent(root: string): string[] {
  const errors: string[] = []
  const topicIds = new Map<string, string>()
  const suggestionIds = new Map<string, string>()
  const kits: { path: string; topics: string[] }[] = []

  for (const path of [...filesIn(root, 'general'), ...filesIn(root, 'domains'), ...filesIn(root, 'kits')]) {
    if (!path.endsWith('.yaml')) {
      errors.push(`${path}: content files must end in .yaml`)
      continue
    }
    try {
      const data = parse(readFileSync(join(root, path), 'utf8'))
      if (path.startsWith('kits/')) {
        kits.push({ path, topics: kitSchema.parse(data).topics })
        continue
      }
      const topic = topicSchema.parse(data)
      if (topicIds.has(topic.id)) errors.push(`${path}: duplicate topic id "${topic.id}" (also in ${topicIds.get(topic.id)})`)
      topicIds.set(topic.id, path)
      for (const s of topic.suggestions) {
        if (suggestionIds.has(s.id)) errors.push(`${path}: duplicate suggestion id "${s.id}" (also in ${suggestionIds.get(s.id)})`)
        suggestionIds.set(s.id, path)
      }
    } catch (error) {
      errors.push(`${path}: ${message(error)}`)
    }
  }

  for (const kit of kits) {
    for (const id of kit.topics) {
      if (!topicIds.has(id)) errors.push(`${kit.path}: refers to a topic that does not exist: "${id}"`)
    }
  }
  return errors
}

if (import.meta.main) {
  const errors = validateContent(join(process.cwd(), 'content'))
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exit(1)
  }
  console.log('Content is valid.')
}
