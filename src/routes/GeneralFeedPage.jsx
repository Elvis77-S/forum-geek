import { useEffect, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { CATEGORIES } from '../data/categories'
import { sortByCreatedAtDesc } from '../utils/sortByCreatedAtDesc'
import PostCard from '../components/PostCard'
import TopBar from '../components/TopBar'

export default function GeneralFeedPage() {
  const [postsByCategory, setPostsByCategory] = useState(
    CATEGORIES.map((category) => ({ categoryId: category.id, posts: [] })),
  )
  const [loadedCategoryIds, setLoadedCategoryIds] = useState(() => new Set())

  useEffect(() => {
    const unsubscribes = CATEGORIES.map((category) =>
      onValue(ref(db, `posts/${category.id}`), (snapshot) => {
        const data = snapshot.val() || {}
        const posts = Object.entries(data).map(([id, value]) => ({ id, ...value }))
        setPostsByCategory((prev) =>
          prev.map((entry) =>
            entry.categoryId === category.id ? { ...entry, posts } : entry,
          ),
        )
        setLoadedCategoryIds((prev) => new Set(prev).add(category.id))
      }),
    )

    return () => unsubscribes.forEach((unsubscribe) => unsubscribe())
  }, [])

  const allPosts = sortByCreatedAtDesc(
    postsByCategory.flatMap(({ categoryId, posts }) =>
      posts.map((post) => ({ ...post, categoryId })),
    ),
  )
  const loading = loadedCategoryIds.size < CATEGORIES.length

  return (
    <div className="category-page">
      <TopBar showBack />
      <h1>🌐 Feed Geral</h1>

      <div className="category-feed">
        {loading && (
          <>
            <div className="skeleton-block post-skeleton" />
            <div className="skeleton-block post-skeleton" />
          </>
        )}
        {!loading && allPosts.length === 0 && (
          <p className="empty-state">Nenhum post ainda em nenhuma categoria.</p>
        )}
        {!loading &&
          allPosts.map((post) => (
            <PostCard key={`${post.categoryId}-${post.id}`} post={post} categoryId={post.categoryId} />
          ))}
      </div>
    </div>
  )
}
