export function computeLikeToggle(isCurrentlyLiked, currentCount) {
  const nextLiked = !isCurrentlyLiked
  const nextCount = Math.max(0, currentCount + (nextLiked ? 1 : -1))
  return { nextLiked, nextCount }
}
