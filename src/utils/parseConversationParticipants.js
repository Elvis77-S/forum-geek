export function parseConversationParticipants(conversationId) {
  const [uidA, uidB] = conversationId.split('_')
  return { uidA, uidB }
}
