import { formatTimestamp } from '../utils/formatTime'

export default function PostCard({ post, categoryId }) {
  return (
    <article className="post-card">
      <h3 className="post-title">{post.title}</h3>
      <p className="post-body">{post.body}</p>
      <div className="post-meta">
        <span className="post-author">{post.authorName}</span>
        <span className="post-time">{formatTimestamp(post.createdAt)}</span>
      </div>
    </article>
  )
}
