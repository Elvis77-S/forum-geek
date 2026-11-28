import { useState } from 'react'
import { push, ref } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export default function CommentForm({ postId }) {
  const { user, avatar } = useAuth()
  const [body, setBody] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (body.trim() === '') return

    await push(ref(db, `comments/${postId}`), {
      authorId: user.uid,
      authorName: user.displayName,
      authorAvatar: avatar,
      body: body.trim(),
      createdAt: Date.now(),
    })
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
