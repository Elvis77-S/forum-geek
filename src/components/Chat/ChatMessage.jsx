import { formatTimestamp } from '../../utils/formatTime'

export default function ChatMessage({ authorName, text, createdAt, isOwnMessage }) {
  return (
    <div className={isOwnMessage ? 'chat-message own' : 'chat-message'}>
      <div className="chat-message-bubble">
        <span className="chat-message-author">{authorName}</span>
        <p className="chat-message-text">{text}</p>
        <span className="chat-message-time">{formatTimestamp(createdAt)}</span>
      </div>
    </div>
  )
}
