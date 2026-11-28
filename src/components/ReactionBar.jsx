import { useEffect, useState } from 'react'
import { onValue, ref, remove, set } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { aggregateReactions } from '../utils/aggregateReactions'

const EMOJIS = ['🔥', '😂', '😮']

export default function ReactionBar({ postId }) {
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
    const reactionRef = ref(db, `reactions/${postId}/${user.uid}`)
    if (myReaction === emoji) {
      await remove(reactionRef)
    } else {
      await set(reactionRef, emoji)
    }
  }

  return (
    <div className="reaction-bar">
      {EMOJIS.map((emoji) => (
        <button
          type="button"
          key={emoji}
          className={myReaction === emoji ? 'reaction-option selected' : 'reaction-option'}
          onClick={() => handleClick(emoji)}
        >
          {emoji} {counts[emoji] || 0}
        </button>
      ))}
    </div>
  )
}
