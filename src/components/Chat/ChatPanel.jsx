import { useEffect, useRef, useState } from 'react'
import { onChildAdded, push, query, ref, limitToLast } from 'firebase/database'
import { db } from '../../firebase'
import { useAuth } from '../../context/AuthContext'
import ChatMessage from './ChatMessage'

export default function ChatPanel({ categoryId }) {
  const { user, avatar } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const messagesById = useRef(new Map())
  const messagesContainerRef = useRef(null)

  useEffect(() => {
    messagesById.current = new Map()
    setMessages([])

    const chatQuery = query(ref(db, `chats/${categoryId}`), limitToLast(50))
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
  }, [messages])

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
      <div className="chat-messages" ref={messagesContainerRef}>
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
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
