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
  // Firebase drops any field written as null/undefined entirely, which
  // would make the userConversations `.validate` rule (every field must
  // exist) reject the whole atomic update — including the chat message
  // itself. A placeholder keeps the field present even if a profile has
  // no avatar set.
  const safeSenderAvatar = senderAvatar || '👤'
  const safeRecipientAvatar = recipientAvatar || '👤'

  return {
    [`dms/${conversationId}/messages/${messageId}`]: { senderId, text, createdAt },
    [`userConversations/${senderId}/${conversationId}`]: {
      otherUid: recipientId,
      otherName: recipientName,
      otherAvatar: safeRecipientAvatar,
      lastMessage: text,
      lastMessageAt: createdAt,
    },
    [`userConversations/${recipientId}/${conversationId}`]: {
      otherUid: senderId,
      otherName: senderName,
      otherAvatar: safeSenderAvatar,
      lastMessage: text,
      lastMessageAt: createdAt,
    },
  }
}
