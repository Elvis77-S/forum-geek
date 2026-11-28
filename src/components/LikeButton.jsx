import { useEffect, useState } from 'react'
import { get, push, ref, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { buildLikeUpdate } from '../utils/buildLikeUpdate'
import { buildNotification } from '../utils/buildNotification'

export default function LikeButton({ postId, categoryId, likeCount, postAuthorId }) {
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
      const updates = buildLikeUpdate({ postId, categoryId, uid: user.uid, nextLiked })
      if (nextLiked) {
        const notification = buildNotification({
          recipientId: postAuthorId,
          actorId: user.uid,
          actorName: user.displayName,
          type: 'like',
          extra: { postId, categoryId },
        })
        if (notification) {
          const notifId = push(ref(db, `notifications/${postAuthorId}`)).key
          updates[`notifications/${postAuthorId}/${notifId}`] = notification
        }
      }
      await update(ref(db), updates)
      setIsLiked(nextLiked)
    } catch (err) {
      console.error('Falha ao curtir/descurtir:', err)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isSaving || !isLoaded}
      className="like-button"
      aria-label={isLiked ? 'Descurtir' : 'Curtir'}
      aria-pressed={isLiked}
    >
      {isLiked ? '❤️' : '🤍'} {likeCount}
    </button>
  )
}
