import { sortByCreatedAtDesc } from './sortByCreatedAtDesc'

export function collectUserPosts(postsByCategory, uid) {
  const flattened = postsByCategory.flatMap(({ categoryId, posts }) =>
    posts.filter((post) => post.authorId === uid).map((post) => ({ ...post, categoryId })),
  )
  return sortByCreatedAtDesc(flattened)
}
