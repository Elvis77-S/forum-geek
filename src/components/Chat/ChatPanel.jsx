import { useEffect, useRef, useState } from 'react'
import { get, onChildAdded, push, query, ref, limitToLast } from 'firebase/database'
import { db } from '../../firebase'
import { useAuth } from '../../context/AuthContext'
import ChatMessage from './ChatMessage'
import PresenceList from './PresenceList'

export default function ChatPanel({ categoryId }) {
  const { user, avatar } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const messagesById = useRef(new Map())
  const messagesContainerRef = useRef(null)

  useEffect(() => {
    messagesById.current = new Map()
    setMessages([])
    setLoading(true)

    const chatQuery = query(ref(db, `chats/${categoryId}`), limitToLast(50))

    // onChildAdded never fires for an empty node, so a one-time read is the
    // only way to know "finished loading" when there are zero messages.
    get(chatQuery).then(() => setLoading(false))

    const unsubscribe = onChildAdded(chatQuery, (snapshot) => {
      messagesById.current.set(snapshot.key, { id: snapshot.key, ...snapshot.val() })
      const next = Array.from(messagesById.current.values()).sort(
        (a, b) => a.createdAt - b.createdAt,
      )
      setMessages(next)
    })

    return unsubscribe
  }, [categoryId])

  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) container.scrollTop = container.scrollHeight
  }, [messages, loading])

  async function handleSubmit(e) {
    e.preventDefault()
    if (text.trim() === '') return

    await push(ref(db, `chats/${categoryId}`), {
      authorId: user.uid,
      authorName: user.displayName,
      authorAvatar: avatar,
      text: text.trim(),
      createdAt: Date.now(),
    })
    setText('')
  }

  return (
    <div className="chat-panel">
      <PresenceList categoryId={categoryId} />
      <div className="chat-messages" ref={messagesContainerRef}>
        {loading && <div className="skeleton-block chat-skeleton" />}
        {!loading && messages.length === 0 && (
          <p className="empty-state">Nenhuma mensagem ainda. Comece a conversa!</p>
        )}
        {!loading &&
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              authorId={message.authorId}
              authorName={message.authorName}
              authorAvatar={message.authorAvatar}
              text={message.text}
              createdAt={message.createdAt}
              isOwnMessage={message.authorId === user?.uid}
            />
          ))}
      </div>
      <form onSubmit={handleSubmit} className="chat-input-form">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escreva uma mensagem..."
        />
        <button type="submit">Enviar</button>
      </form>
    </div>
  )
}
