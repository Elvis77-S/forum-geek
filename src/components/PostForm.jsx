import { useState } from 'react'
import { push, ref } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export default function PostForm({ categoryId }) {
  const { user, avatar } = useAuth()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (title.trim() === '' || body.trim() === '') return

    await push(ref(db, `posts/${categoryId}`), {
      authorId: user.uid,
      authorName: user.displayName,
      authorAvatar: avatar,
      title: title.trim(),
      body: body.trim(),
      createdAt: Date.now(),
      likeCount: 0,
    })
    setTitle('')
    setBody('')
  }

  return (
    <form onSubmit={handleSubmit} className="post-form">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="O que você quer compartilhar?"
      />
      <button type="submit">Postar</button>
    </form>
  )
}
