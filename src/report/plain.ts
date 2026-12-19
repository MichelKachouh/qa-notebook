export function toPlainText(markdown: string): string {
  return markdown.replace(/^#{1,6}\s+/gm, '').replace(/\*\*/g, '')
}
