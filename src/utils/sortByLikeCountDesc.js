export function sortByLikeCountDesc(items) {
  return [...items].sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
}
