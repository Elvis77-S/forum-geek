export function sortByLastMessageAtDesc(items) {
  return [...items].sort((a, b) => b.lastMessageAt - a.lastMessageAt)
}
