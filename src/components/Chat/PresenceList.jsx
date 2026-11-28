import { useEffect, useState } from 'react'
import { onDisconnect, onValue, ref, remove, set } from 'firebase/database'
import { db } from '../../firebase'
import { useAuth } from '../../context/AuthContext'

export default function PresenceList({ categoryId }) {
  const { user, avatar } = useAuth()
  const [presence, setPresence] = useState({})

  useEffect(() => {
    const myPresenceRef = ref(db, `presence/${categoryId}/${user.uid}`)

    set(myPresenceRef, { displayName: user.displayName, avatar })
    const disconnectHandle = onDisconnect(myPresenceRef)
    disconnectHandle.remove()

    const unsubscribe = onValue(ref(db, `presence/${categoryId}`), (snapshot) => {
      setPresence(snapshot.val() || {})
    })

    return () => {
      unsubscribe()
      // Covers in-app navigation between categories: onDisconnect() alone
      // only fires on a real socket disconnect, not on unmounting here.
      remove(myPresenceRef)
      disconnectHandle.cancel()
    }
  }, [categoryId, user.uid, user.displayName, avatar])

  const entries = Object.entries(presence)

  return (
    <div className="presence-list">
      <span className="presence-dot pulse-rings" />
      <span>{entries.length} online</span>
      {entries.length > 0 && (
        <span className="presence-names">
          {entries
            .map(([uid, p]) => (uid === user.uid ? `${p.displayName} (você)` : p.displayName))
            .join(', ')}
        </span>
      )}
    </div>
  )
}
