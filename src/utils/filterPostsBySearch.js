export function filterPostsBySearch(posts, searchTerm) {
  const term = (searchTerm || '').trim().toLowerCase()
  if (term === '') return posts
  return posts.filter(
    (post) => post.title.toLowerCase().includes(term) || post.body.toLowerCase().includes(term),
  )
}
