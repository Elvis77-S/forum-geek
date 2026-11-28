import { increment } from 'firebase/database'

export function buildLikeUpdate({ postId, categoryId, uid, nextLiked }) {
  return {
    [`likes/${postId}/${uid}`]: nextLiked ? true : null,
    [`posts/${categoryId}/${postId}/likeCount`]: increment(nextLiked ? 1 : -1),
  }
}
