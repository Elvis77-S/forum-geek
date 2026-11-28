import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { sortByLastMessageAtDesc } from '../utils/sortByLastMessageAtDesc'
import { formatTimestamp } from '../utils/formatTime'
import TopBar from '../components/TopBar'

export default function InboxPage() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onValue(ref(db, `userConversations/${user.uid}`), (snapshot) => {
      setLoading(false)
      const data = snapshot.val() || {}
      const list = Object.entries(data).map(([conversationId, entry]) => ({
        conversationId,
        ...entry,
      }))
      setConversations(sortByLastMessageAtDesc(list))
    })
    return unsubscribe
  }, [user.uid])

  return (
    <div className="category-page">
      <TopBar />
      <h1>💬 Mensagens</h1>

      <div className="category-feed">
        {loading && <div className="skeleton-block post-skeleton" />}
        {!loading && conversations.length === 0 && (
          <p className="empty-state">
            Nenhuma conversa ainda. Visite o perfil de alguém e clique em "Mensagem".
          </p>
        )}
        {!loading &&
          conversations.map((conversation) => (
            <Link
              key={conversation.conversationId}
              to={`/messages/${conversation.conversationId}`}
              className="post-card conversation-item"
            >
              <span className="post-title">
                {conversation.otherAvatar} {conversation.otherName}
              </span>
              <p className="post-body">{conversation.lastMessage}</p>
              <span className="post-time">{formatTimestamp(conversation.lastMessageAt)}</span>
            </Link>
          ))}
      </div>
    </div>
  )
}
