import { ref, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { computePollResults } from '../utils/computePollResults'

export default function PollOptions({ postId, categoryId, poll }) {
  const { user } = useAuth()
  const { perOption, myVote } = computePollResults(poll, user.uid)

  async function vote(index) {
    await update(ref(db), {
      [`posts/${categoryId}/${postId}/poll/votes/${user.uid}`]: index,
    })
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
