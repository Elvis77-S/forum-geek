import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { get, onChildAdded, push, query, ref, limitToLast, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { parseConversationParticipants } from '../utils/parseConversationParticipants'
import { buildDmUpdate } from '../utils/buildDmUpdate'
import { buildNotification } from '../utils/buildNotification'
import ChatMessage from '../components/Chat/ChatMessage'
import TopBar from '../components/TopBar'

export default function DmThreadPage() {
  const { conversationId } = useParams()
  const { user, avatar } = useAuth()
  const { uidA, uidB } = parseConversationParticipants(conversationId)
  const otherUid = uidA === user.uid ? uidB : uidA

  const [otherProfile, setOtherProfile] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const messagesById = useRef(new Map())
  const messagesContainerRef = useRef(null)

  useEffect(() => {
    get(ref(db, `users/${otherUid}`)).then((snapshot) => setOtherProfile(snapshot.val()))
  }, [otherUid])

  useEffect(() => {
    messagesById.current = new Map()
    setMessages([])
    setLoading(true)

    const messagesQuery = query(ref(db, `dms/${conversationId}/messages`), limitToLast(50))
    get(messagesQuery).then(() => setLoading(false))

    const unsubscribe = onChildAdded(messagesQuery, (snapshot) => {
      messagesById.current.set(snapshot.key, { id: snapshot.key, ...snapshot.val() })
      const next = Array.from(messagesById.current.values()).sort(
        (a, b) => a.createdAt - b.createdAt,
      )
      setMessages(next)
    })

    return unsubscribe
  }, [conversationId])

  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) container.scrollTop = container.scrollHeight
  }, [messages, loading])

  async function handleSubmit(e) {
    e.preventDefault()
    if (text.trim() === '' || !otherProfile) return

    const createdAt = Date.now()
    const messageId = push(ref(db, `dms/${conversationId}/messages`)).key
    const updates = buildDmUpdate({
      conversationId,
      messageId,
      text: text.trim(),
      createdAt,
      senderId: user.uid,
      senderName: user.displayName,
      senderAvatar: avatar,
      recipientId: otherUid,
      recipientName: otherProfile.displayName,
      recipientAvatar: otherProfile.avatar,
    })

    const notification = buildNotification({
      recipientId: otherUid,
      actorId: user.uid,
      actorName: user.displayName,
      type: 'dm',
      extra: { conversationId },
    })
    if (notification) {
      const notifId = push(ref(db, `notifications/${otherUid}`)).key
      updates[`notifications/${otherUid}/${notifId}`] = notification
    }

    await update(ref(db), updates)
    setText('')
  }

  return (
    <div className="category-page">
      <TopBar />
      <h1>💬 {otherProfile ? `${otherProfile.avatar} ${otherProfile.displayName}` : '...'}</h1>

      <div className="chat-panel">
        <div className="chat-messages" ref={messagesContainerRef}>
          {loading && <div className="skeleton-block chat-skeleton" />}
          {!loading && messages.length === 0 && (
            <p className="empty-state">Nenhuma mensagem ainda. Diga oi!</p>
          )}
          {!loading &&
            messages.map((message) => (
              <ChatMessage
                key={message.id}
                authorId={message.senderId}
                authorName={message.senderId === user.uid ? user.displayName : otherProfile?.displayName}
                authorAvatar={message.senderId === user.uid ? avatar : otherProfile?.avatar}
                text={message.text}
                createdAt={message.createdAt}
                isOwnMessage={message.senderId === user.uid}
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
    </div>
  )
}
