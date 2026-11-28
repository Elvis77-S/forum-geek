import { useState } from 'react'
import { formatTimestamp } from '../utils/formatTime'
import CommentList from './CommentList'
import CommentForm from './CommentForm'
import LikeButton from './LikeButton'

export default function PostCard({ post, categoryId }) {
  const [commentsOpen, setCommentsOpen] = useState(false)

  return (
    <article className="post-card">
      <h3 className="post-title">{post.title}</h3>
      <p className="post-body">{post.body}</p>
      <div className="post-meta">
        <span className="post-author">
          {post.authorAvatar} {post.authorName}
        </span>
        <span className="post-time">{formatTimestamp(post.createdAt)}</span>
      </div>
      <LikeButton postId={post.id} categoryId={categoryId} likeCount={post.likeCount} />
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
