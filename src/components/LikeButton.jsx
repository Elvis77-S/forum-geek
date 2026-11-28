import { useEffect, useState } from 'react'
import { get, ref, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { buildLikeUpdate } from '../utils/buildLikeUpdate'

export default function LikeButton({ postId, categoryId, likeCount }) {
  const { user } = useAuth()
  const [isLiked, setIsLiked] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    get(ref(db, `likes/${postId}/${user.uid}`)).then((snapshot) => {
      if (!cancelled) {
        setIsLiked(snapshot.val() === true)
        setIsLoaded(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [postId, user.uid])

  async function handleClick() {
    if (isSaving || !isLoaded) return
    setIsSaving(true)
    const nextLiked = !isLiked
    try {
      await update(
        ref(db),
        buildLikeUpdate({ postId, categoryId, uid: user.uid, nextLiked }),
      )
      setIsLiked(nextLiked)
    } catch (err) {
      console.error('Falha ao curtir/descurtir:', err)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <button type="button" onClick={handleClick} disabled={isSaving || !isLoaded} className="like-button">
      {isLiked ? '❤️' : '🤍'} {likeCount}
    </button>
  )
}
