import { Link } from 'react-router-dom'
import { formatTimestamp } from '../../utils/formatTime'
import RichText from '../RichText'

export default function ChatMessage({
  authorId,
  authorName,
  authorAvatar,
  text,
  createdAt,
  isOwnMessage,
}) {
  return (
    <div className={isOwnMessage ? 'chat-message own' : 'chat-message'}>
      <div className="chat-message-bubble">
        <Link to={`/profile/${authorId}`} className="chat-message-author">
          {authorAvatar} {authorName}
        </Link>
        <p className="chat-message-text">
          <RichText text={text} />
        </p>
        <span className="chat-message-time">{formatTimestamp(createdAt)}</span>
      </div>
    </div>
  )
}
