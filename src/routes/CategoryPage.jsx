import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { CATEGORIES } from '../data/categories'
import { sortByCreatedAtDesc } from '../utils/sortByCreatedAtDesc'
import ChatPanel from '../components/Chat/ChatPanel'
import PostForm from '../components/PostForm'
import PostCard from '../components/PostCard'
import TopBar from '../components/TopBar'

export default function CategoryPage() {
  const { categoryId } = useParams()
  const category = CATEGORIES.find((c) => c.id === categoryId)
  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)

  useEffect(() => {
    if (!category) return undefined

    const postsRef = ref(db, `posts/${categoryId}`)
    const unsubscribe = onValue(postsRef, (snapshot) => {
      setPostsLoading(false)
      const data = snapshot.val() || {}
      const list = Object.entries(data).map(([id, value]) => ({ id, ...value }))
      setPosts(sortByCreatedAtDesc(list))
    })

    return unsubscribe
  }, [categoryId, category])

  if (!category) {
    return (
      <div className="category-page">
        <TopBar showBack />
        <p>Categoria não encontrada</p>
      </div>
    )
  }

  return (
    <div className="category-page">
      <TopBar showBack />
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
          {postsLoading && (
            <>
              <div className="skeleton-block post-skeleton" />
              <div className="skeleton-block post-skeleton" />
            </>
          )}
          {!postsLoading && posts.length === 0 && (
            <p className="empty-state">Nenhum post ainda. Seja o primeiro a postar!</p>
          )}
          {!postsLoading &&
            posts.map((post) => <PostCard key={post.id} post={post} categoryId={categoryId} />)}
        </section>
        <ChatPanel categoryId={categoryId} />
      </div>
    </div>
  )
}
