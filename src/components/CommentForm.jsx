import { useState } from 'react'
import { push, ref, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { buildNotification } from '../utils/buildNotification'

export default function CommentForm({ postId, categoryId, postAuthorId }) {
  const { user, avatar } = useAuth()
  const [body, setBody] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (body.trim() === '') return

    const commentId = push(ref(db, `comments/${postId}`)).key
    const updates = {
      [`comments/${postId}/${commentId}`]: {
        authorId: user.uid,
        authorName: user.displayName,
        authorAvatar: avatar,
        body: body.trim(),
        createdAt: Date.now(),
      },
    }

    const notification = buildNotification({
      recipientId: postAuthorId,
      actorId: user.uid,
      actorName: user.displayName,
      type: 'comment',
      extra: { postId, categoryId },
    })
    if (notification) {
      const notifId = push(ref(db, `notifications/${postAuthorId}`)).key
      updates[`notifications/${postAuthorId}/${notifId}`] = notification
    }

    await update(ref(db), updates)
    setBody('')
  }

  return (
    <form onSubmit={handleSubmit} className="comment-form">
      <input
        type="text"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Escreva um comentário..."
      />
      <button type="submit">Comentar</button>
    </form>
  )
}
