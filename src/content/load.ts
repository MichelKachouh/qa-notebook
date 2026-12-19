import { parse } from 'yaml'
import { kitSchema, topicSchema, type Kit, type Topic } from './schema'

export function parseTopic(yamlText: string): Topic {
  return topicSchema.parse(parse(yamlText))
}

export function parseKit(yamlText: string): Kit {
  return kitSchema.parse(parse(yamlText))
}

const rawGeneral = import.meta.glob('/content/general/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const rawDomains = import.meta.glob('/content/domains/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const rawKits = import.meta.glob('/content/kits/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

function parseAll<T>(files: Record<string, string>, parser: (text: string) => T): T[] {
  return Object.entries(files)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, text]) => {
      try {
        return parser(text)
      } catch (error) {
        throw new Error(`${path}: ${error instanceof Error ? error.message : String(error)}`)
      }
    })
}

export function loadContent(): { topics: Topic[]; kits: Kit[] } {
  return {
    topics: [...parseAll(rawGeneral, parseTopic), ...parseAll(rawDomains, parseTopic)],
    kits: parseAll(rawKits, parseKit),
  }
}
