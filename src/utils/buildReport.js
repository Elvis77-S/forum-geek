export function buildReport({
  targetType,
  postId,
  categoryId,
  commentId,
  reporterId,
  reporterName,
  reason,
}) {
  return {
    targetType,
    postId,
    categoryId,
    ...(commentId ? { commentId } : {}),
    reporterId,
    reporterName,
    reason,
    createdAt: Date.now(),
  }
}
