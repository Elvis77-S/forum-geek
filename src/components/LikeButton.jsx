import { useEffect, useState } from 'react'
import { get, ref, remove, set } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { computeLikeToggle } from '../utils/computeLikeToggle'

export default function LikeButton({ postId, categoryId, initialLikeCount }) {
  const { user } = useAuth()
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(initialLikeCount)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    get(ref(db, `likes/${postId}/${user.uid}`)).then((snapshot) => {
      if (!cancelled) setIsLiked(snapshot.val() === true)
    })
    return () => {
      cancelled = true
    }
  }, [postId, user.uid])

  async function handleClick() {
    if (isSaving) return
    setIsSaving(true)
    try {
      const { nextLiked, nextCount } = computeLikeToggle(isLiked, likeCount)
      const likeRef = ref(db, `likes/${postId}/${user.uid}`)
      await (nextLiked ? set(likeRef, true) : remove(likeRef))
      await set(ref(db, `posts/${categoryId}/${postId}/likeCount`), nextCount)
      setIsLiked(nextLiked)
      setLikeCount(nextCount)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <button type="button" onClick={handleClick} disabled={isSaving} className="like-button">
      {isLiked ? '❤️' : '🤍'} {likeCount}
    </button>
  )
}
