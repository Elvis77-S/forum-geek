import { useState } from 'react'
import { push, ref } from 'firebase/database'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../firebase'
import { useAuth } from '../context/AuthContext'

export default function PostForm({ categoryId }) {
  const { user, avatar } = useAuth()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (title.trim() === '' || body.trim() === '') return

    setIsSubmitting(true)
    setError('')
    try {
      let imageUrl
      if (imageFile) {
        const path = `post-images/${categoryId}/${user.uid}/${Date.now()}-${imageFile.name}`
        const fileRef = storageRef(storage, path)
        await uploadBytes(fileRef, imageFile)
        imageUrl = await getDownloadURL(fileRef)
      }

      await push(ref(db, `posts/${categoryId}`), {
        authorId: user.uid,
        authorName: user.displayName,
        authorAvatar: avatar,
        title: title.trim(),
        body: body.trim(),
        createdAt: Date.now(),
        likeCount: 0,
        ...(imageUrl ? { imageUrl } : {}),
      })
      setTitle('')
      setBody('')
      setImageFile(null)
    } catch (err) {
      setError('Não foi possível criar o post. Tente novamente.')
      console.error('Falha ao criar post:', err)
    } finally {
      setIsSubmitting(false)
    }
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
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
      />
      {error && <p className="error-message">{error}</p>}
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Postando...' : 'Postar'}
      </button>
    </form>
  )
}
