import { useState } from 'react'
import { push, ref } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'

const MIN_POLL_OPTIONS = 2
const MAX_POLL_OPTIONS = 4

export default function PostForm({ categoryId }) {
  const { user, avatar } = useAuth()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [isPoll, setIsPoll] = useState(false)
  const [pollOptions, setPollOptions] = useState(['', ''])

  function updatePollOption(index, value) {
    setPollOptions(pollOptions.map((option, i) => (i === index ? value : option)))
  }

  function addPollOption() {
    if (pollOptions.length >= MAX_POLL_OPTIONS) return
    setPollOptions([...pollOptions, ''])
  }

  function removePollOption(index) {
    if (pollOptions.length <= MIN_POLL_OPTIONS) return
    setPollOptions(pollOptions.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (title.trim() === '') return

    const basePost = {
      authorId: user.uid,
      authorName: user.displayName,
      authorAvatar: avatar,
      title: title.trim(),
      createdAt: Date.now(),
      likeCount: 0,
    }

    if (isPoll) {
      const trimmedOptions = pollOptions.map((o) => o.trim()).filter((o) => o !== '')
      if (trimmedOptions.length < MIN_POLL_OPTIONS) return
      await push(ref(db, `posts/${categoryId}`), {
        ...basePost,
        body: '',
        poll: { options: trimmedOptions, votes: {} },
      })
      setPollOptions(['', ''])
      setIsPoll(false)
    } else {
      if (body.trim() === '') return
      await push(ref(db, `posts/${categoryId}`), { ...basePost, body: body.trim() })
      setBody('')
    }
    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="post-form">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título"
      />

      {!isPoll && (
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="O que você quer compartilhar?"
        />
      )}

      <label>
        <input type="checkbox" checked={isPoll} onChange={(e) => setIsPoll(e.target.checked)} />
        {' '}Criar como enquete
      </label>

      {isPoll && (
        <div className="poll-form-options">
          {pollOptions.map((option, index) => (
            <div key={index} className="poll-form-option-row">
              <input
                type="text"
                value={option}
                onChange={(e) => updatePollOption(index, e.target.value)}
                placeholder={`Opção ${index + 1}`}
              />
              {pollOptions.length > MIN_POLL_OPTIONS && (
                <button type="button" onClick={() => removePollOption(index)} aria-label="Remover opção">
                  ✕
                </button>
              )}
            </div>
          ))}
          {pollOptions.length < MAX_POLL_OPTIONS && (
            <button type="button" onClick={addPollOption}>
              + Adicionar opção
            </button>
          )}
        </div>
      )}

      <button type="submit">Postar</button>
    </form>
  )
}
