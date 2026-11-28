const PATTERN = /\*\*(.+?)\*\*|\*(.+?)\*|(https?:\/\/[^\s]+)/g

export function parseRichText(text) {
  const segments = []
  let lastIndex = 0
  let match

  PATTERN.lastIndex = 0
  while ((match = PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: text.slice(lastIndex, match.index) })
    }
    if (match[1] !== undefined) {
      segments.push({ type: 'bold', content: match[1] })
    } else if (match[2] !== undefined) {
      segments.push({ type: 'italic', content: match[2] })
    } else {
      segments.push({ type: 'link', content: match[3] })
    }
    lastIndex = PATTERN.lastIndex
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', content: text.slice(lastIndex) })
  }

  return segments
}
