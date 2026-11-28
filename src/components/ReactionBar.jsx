import { useEffect, useState } from 'react'
import { onValue, push, ref, remove, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { aggregateReactions } from '../utils/aggregateReactions'
import { buildNotification } from '../utils/buildNotification'

const EMOJIS = ['🔥', '😂', '😮']

export default function ReactionBar({ postId, categoryId, postAuthorId }) {
  const { user } = useAuth()
  const [reactions, setReactions] = useState({})

  useEffect(() => {
    const unsubscribe = onValue(ref(db, `reactions/${postId}`), (snapshot) => {
      setReactions(snapshot.val() || {})
    })
    return unsubscribe
  }, [postId])

  const counts = aggregateReactions(reactions)
  const myReaction = reactions[user?.uid]

  async function handleClick(emoji) {
    const reactionPath = `reactions/${postId}/${user.uid}`
    if (myReaction === emoji) {
      await remove(ref(db, reactionPath))
      return
    }

    const updates = { [reactionPath]: emoji }
    const notification = buildNotification({
      recipientId: postAuthorId,
      actorId: user.uid,
      actorName: user.displayName,
      type: 'reaction',
      extra: { postId, categoryId },
    })
    if (notification) {
      const notifId = push(ref(db, `notifications/${postAuthorId}`)).key
      updates[`notifications/${postAuthorId}/${notifId}`] = notification
    }
    await update(ref(db), updates)
  }

  return (
    <div className="reaction-bar">
      {EMOJIS.map((emoji) => (
        <button
          type="button"
          key={emoji}
          className={myReaction === emoji ? 'reaction-option selected' : 'reaction-option'}
          onClick={() => handleClick(emoji)}
          aria-label={myReaction === emoji ? `Remover reação ${emoji}` : `Reagir com ${emoji}`}
          aria-pressed={myReaction === emoji}
        >
          {emoji} {counts[emoji] || 0}
        </button>
      ))}
    </div>
  )
}
