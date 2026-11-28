export function computeBadges(userPosts) {
  const postCount = userPosts.length
  const totalLikes = userPosts.reduce((sum, p) => sum + (p.likeCount || 0), 0)
  const distinctCategories = new Set(userPosts.map((p) => p.categoryId)).size

  const badges = []
  if (postCount >= 1) badges.push({ id: 'first-post', label: 'Primeira postagem' })
  if (postCount >= 10) badges.push({ id: 'prolific', label: 'Prolífico' })
  if (totalLikes >= 100) badges.push({ id: 'hundred-likes', label: '100 curtidas recebidas' })
  if (distinctCategories >= 3) badges.push({ id: 'explorer', label: 'Explorador de categorias' })
  return badges
}
