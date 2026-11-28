export function aggregateReactions(reactionsByUid) {
  const counts = {}
  for (const emoji of Object.values(reactionsByUid || {})) {
    counts[emoji] = (counts[emoji] || 0) + 1
  }
  return counts
}
