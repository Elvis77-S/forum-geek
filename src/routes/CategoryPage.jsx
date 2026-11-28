import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { CATEGORIES } from '../data/categories'
import { sortByCreatedAtDesc } from '../utils/sortByCreatedAtDesc'
import { sortByLikeCountDesc } from '../utils/sortByLikeCountDesc'
import { filterPostsBySearch } from '../utils/filterPostsBySearch'
import ChatPanel from '../components/Chat/ChatPanel'
import PostForm from '../components/PostForm'
import PostCard from '../components/PostCard'
import TopBar from '../components/TopBar'

export default function CategoryPage() {
  const { categoryId } = useParams()
  const category = CATEGORIES.find((c) => c.id === categoryId)
  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortMode, setSortMode] = useState('recent') // 'recent' | 'hot'

  useEffect(() => {
    if (!category) return undefined

    const postsRef = ref(db, `posts/${categoryId}`)
    const unsubscribe = onValue(postsRef, (snapshot) => {
      setPostsLoading(false)
      const data = snapshot.val() || {}
      const list = Object.entries(data).map(([id, value]) => ({ id, ...value }))
      setPosts(list)
    })

    return unsubscribe
  }, [categoryId, category])

  const visiblePosts = useMemo(() => {
    const filtered = filterPostsBySearch(posts, search)
    return sortMode === 'hot' ? sortByLikeCountDesc(filtered) : sortByCreatedAtDesc(filtered)
  }, [posts, search, sortMode])

  if (!category) {
    return (
      <div className="category-page">
        <TopBar />
        <p>Categoria não encontrada</p>
      </div>
    )
  }

  return (
    <div className="category-page">
      <TopBar />
      <div className="category-banner hex-pattern" style={{ backgroundColor: category.color }} />
      <h1 style={{ borderColor: category.color }}>
        <span
          className="category-badge category-badge--inline brand-font"
          style={{ backgroundColor: category.color }}
        >
          {category.icon}
        </span>
        {category.name}
      </h1>
      <div className="category-page-layout">
        <section className="category-feed">
          <PostForm categoryId={categoryId} />

          <div className="feed-controls">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar posts..."
            />
            <div className="sort-toggle">
              <button
                type="button"
                className={sortMode === 'recent' ? 'sort-option selected' : 'sort-option'}
                onClick={() => setSortMode('recent')}
              >
                Recentes
              </button>
              <button
                type="button"
                className={sortMode === 'hot' ? 'sort-option selected' : 'sort-option'}
                onClick={() => setSortMode('hot')}
              >
                Em alta
              </button>
            </div>
          </div>

          {postsLoading && (
            <>
              <div className="skeleton-block post-skeleton" />
              <div className="skeleton-block post-skeleton" />
            </>
          )}
          {!postsLoading && visiblePosts.length === 0 && (
            <p className="empty-state">
              {posts.length === 0
                ? 'Nenhum post ainda. Seja o primeiro a postar!'
                : 'Nenhum post encontrado para essa busca.'}
            </p>
          )}
          {!postsLoading &&
            visiblePosts.map((post) => (
              <PostCard key={post.id} post={post} categoryId={categoryId} />
            ))}
        </section>
        <ChatPanel categoryId={categoryId} />
      </div>
    </div>
  )
}
