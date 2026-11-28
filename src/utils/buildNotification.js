export function buildNotification({ recipientId, actorId, actorName, type, extra }) {
  if (recipientId === actorId) return null
  return {
    type,
    actorId,
    actorName,
    createdAt: Date.now(),
    read: false,
    ...extra,
  }
}
