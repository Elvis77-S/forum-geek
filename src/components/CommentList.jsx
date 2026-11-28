import { useEffect, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { formatTimestamp } from '../utils/formatTime'

export default function CommentList({ postId }) {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const commentsRef = ref(db, `comments/${postId}`)
    const unsubscribe = onValue(commentsRef, (snapshot) => {
      setLoading(false)
      const data = snapshot.val() || {}
      const list = Object.entries(data)
        .map(([id, value]) => ({ id, ...value }))
        .sort((a, b) => a.createdAt - b.createdAt)
      setComments(list)
    })

    return unsubscribe
  }, [postId])

  if (loading) {
    return <div className="skeleton-block comment-skeleton" />
  }

  if (comments.length === 0) {
    return <p className="empty-state">Nenhum comentário ainda.</p>
  }

  return (
    <ul className="comment-list">
      {comments.map((comment) => (
        <li key={comment.id} className="comment-item">
          <span className="comment-author">
            {comment.authorAvatar} {comment.authorName}
          </span>
          <p className="comment-body">{comment.body}</p>
          <span className="comment-time">{formatTimestamp(comment.createdAt)}</span>
        </li>
      ))}
    </ul>
  )
}
