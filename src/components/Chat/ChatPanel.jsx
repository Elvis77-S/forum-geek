import { useEffect, useRef, useState } from 'react'
import { onChildAdded, push, query, ref, limitToLast } from 'firebase/database'
import { db } from '../../firebase'
import { useAuth } from '../../context/AuthContext'
import ChatMessage from './ChatMessage'

export default function ChatPanel({ categoryId }) {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const messagesById = useRef(new Map())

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

  async function handleSubmit(e) {
    e.preventDefault()
    if (text.trim() === '') return

    await push(ref(db, `chats/${categoryId}`), {
      authorId: user.uid,
      authorName: user.displayName,
      text: text.trim(),
      createdAt: Date.now(),
    })
    setText('')
  }

  return (
    <div className="chat-panel">
      <div className="chat-messages">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            authorName={message.authorName}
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
