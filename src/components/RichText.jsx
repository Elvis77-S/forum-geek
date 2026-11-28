import { parseRichText } from '../utils/parseRichText'

export default function RichText({ text }) {
  return parseRichText(text || '').map((segment, index) => {
    if (segment.type === 'bold') return <strong key={index}>{segment.content}</strong>
    if (segment.type === 'italic') return <em key={index}>{segment.content}</em>
    if (segment.type === 'link') {
      return (
        <a key={index} href={segment.content} target="_blank" rel="noopener noreferrer">
          {segment.content}
        </a>
      )
    }
    return segment.content
  })
}
