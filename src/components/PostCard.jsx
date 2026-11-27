import { useState } from 'react'
import { formatTimestamp } from '../utils/formatTime'
import CommentList from './CommentList'
import CommentForm from './CommentForm'

export default function PostCard({ post, categoryId }) {
  const [commentsOpen, setCommentsOpen] = useState(false)

  return (
    <article className="post-card">
      <h3 className="post-title">{post.title}</h3>
      <p className="post-body">{post.body}</p>
      <div className="post-meta">
        <span className="post-author">{post.authorName}</span>
        <span className="post-time">{formatTimestamp(post.createdAt)}</span>
      </div>
      <button type="button" onClick={() => setCommentsOpen(!commentsOpen)}>
        💬 Comentários
      </button>
      {commentsOpen && (
        <div className="post-comments">
          <CommentList postId={post.id} />
          <CommentForm postId={post.id} />
        </div>
      )}
    </article>
  )
}
