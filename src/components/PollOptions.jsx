import { useEffect, useState } from 'react'
import { onValue, ref, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { computePollResults } from '../utils/computePollResults'

export default function PollOptions({ postId, categoryId, options }) {
  const { user } = useAuth()
  const [votes, setVotes] = useState({})

  useEffect(() => {
    const unsubscribe = onValue(ref(db, `pollVotes/${categoryId}/${postId}`), (snapshot) => {
      setVotes(snapshot.val() || {})
    })
    return unsubscribe
  }, [categoryId, postId])

  const { perOption, myVote } = computePollResults({ options, votes }, user.uid)

  async function vote(index) {
    await update(ref(db), { [`pollVotes/${categoryId}/${postId}/${user.uid}`]: index })
  }

  return (
    <div className="poll-options">
      {perOption.map(({ index, text, count, percent }) => (
        <button
          type="button"
          key={index}
          onClick={() => vote(index)}
          className={myVote === index ? 'poll-option selected' : 'poll-option'}
          aria-pressed={myVote === index}
        >
          <span>{text}</span>
          <span>
            {count} voto(s) ({percent}%)
          </span>
        </button>
      ))}
    </div>
  )
}
