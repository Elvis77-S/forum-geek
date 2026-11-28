export function buildDmUpdate({
  conversationId,
  messageId,
  text,
  createdAt,
  senderId,
  senderName,
  senderAvatar,
  recipientId,
  recipientName,
  recipientAvatar,
}) {
  return {
    [`dms/${conversationId}/messages/${messageId}`]: { senderId, text, createdAt },
    [`userConversations/${senderId}/${conversationId}`]: {
      otherUid: recipientId,
      otherName: recipientName,
      otherAvatar: recipientAvatar,
      lastMessage: text,
      lastMessageAt: createdAt,
    },
    [`userConversations/${recipientId}/${conversationId}`]: {
      otherUid: senderId,
      otherName: senderName,
      otherAvatar: senderAvatar,
      lastMessage: text,
      lastMessageAt: createdAt,
    },
  }
}
