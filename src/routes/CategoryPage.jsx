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

  useEffect(() => {
    if (!category) return undefined

    const postsRef = ref(db, `posts/${categoryId}`)
    const unsubscribe = onValue(postsRef, (snapshot) => {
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
        {category.icon} {category.name}
      </h1>
      <div className="category-page-layout">
        <section className="category-feed">
          <PostForm categoryId={categoryId} />
          {posts.map((post) => (
            <PostCard key={post.id} post={post} categoryId={categoryId} />
          ))}
        </section>
        <ChatPanel categoryId={categoryId} />
      </div>
    </div>
  )
}
