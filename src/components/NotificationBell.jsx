import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onValue, query, ref, limitToLast, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { countUnreadNotifications } from '../utils/countUnreadNotifications'
import { formatTimestamp } from '../utils/formatTime'

export default function NotificationBell() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState({})
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const unsubscribe = onValue(
      query(ref(db, `notifications/${user.uid}`), limitToLast(30)),
      (snapshot) => {
        setNotifications(snapshot.val() || {})
      },
    )
    return unsubscribe
  }, [user.uid])

  const entries = Object.entries(notifications).sort(
    (a, b) => b[1].createdAt - a[1].createdAt,
  )
  const unreadCount = countUnreadNotifications(notifications)

  function labelFor(notif) {
    if (notif.type === 'like') return `${notif.actorName} curtiu seu post`
    if (notif.type === 'reaction') return `${notif.actorName} reagiu ao seu post`
    if (notif.type === 'comment') return `${notif.actorName} comentou no seu post`
    if (notif.type === 'dm') return `${notif.actorName} te mandou uma mensagem`
    return `${notif.actorName} interagiu com você`
  }

  async function handleClick(id, notif) {
    await update(ref(db, `notifications/${user.uid}/${id}`), { read: true })
    setOpen(false)
    if (notif.type === 'dm') {
      navigate(`/messages/${notif.conversationId}`)
    } else {
      navigate(`/category/${notif.categoryId}`)
    }
  }

  return (
    <div className="notification-bell">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Notificações"
        aria-expanded={open}
      >
        🔔{unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
      </button>
      {open && (
        <div className="notification-dropdown">
          {entries.length === 0 && (
            <p className="empty-state">Nenhuma notificação ainda.</p>
          )}
          {entries.map(([id, notif]) => (
            <button
              type="button"
              key={id}
              className={notif.read ? 'notification-item' : 'notification-item unread'}
              onClick={() => handleClick(id, notif)}
            >
              <span>{labelFor(notif)}</span>
              <span className="notification-time">{formatTimestamp(notif.createdAt)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
