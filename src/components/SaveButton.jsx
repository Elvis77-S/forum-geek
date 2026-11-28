import { useEffect, useState } from 'react'
import { get, ref, remove, set } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

export default function SaveButton({ postId, categoryId }) {
  const { user } = useAuth()
  const [isSaved, setIsSaved] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    get(ref(db, `favorites/${user.uid}/${postId}`)).then((snapshot) => {
      if (!cancelled) {
        setIsSaved(snapshot.exists())
        setIsLoaded(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [postId, user.uid])

  async function handleClick() {
    if (!isLoaded) return
    const path = `favorites/${user.uid}/${postId}`
    if (isSaved) {
      await remove(ref(db, path))
    } else {
      await set(ref(db, path), { categoryId, savedAt: Date.now() })
    }
    setIsSaved(!isSaved)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!isLoaded}
      aria-label={isSaved ? 'Remover dos salvos' : 'Salvar post'}
      aria-pressed={isSaved}
    >
      {isSaved ? '⭐' : '☆'}
    </button>
  )
}
