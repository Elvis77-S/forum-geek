import { useEffect, useState } from 'react'
import { get, onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/PostCard'
import TopBar from '../components/TopBar'

export default function SavedPostsPage() {
  const { user } = useAuth()
  const [savedPosts, setSavedPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onValue(ref(db, `favorites/${user.uid}`), (snapshot) => {
      const favorites = snapshot.val() || {}
      const entries = Object.entries(favorites)

      Promise.all(
        entries.map(async ([postId, { categoryId }]) => {
          const postSnap = await get(ref(db, `posts/${categoryId}/${postId}`))
          return postSnap.exists() ? { id: postId, categoryId, ...postSnap.val() } : null
        }),
      ).then((resolved) => {
        setSavedPosts(resolved.filter(Boolean))
        setLoading(false)
      })
    })
    return unsubscribe
  }, [user.uid])

  return (
    <div className="category-page">
      <TopBar />
      <h1>⭐ Posts salvos</h1>

      <div className="category-feed">
        {loading && <div className="skeleton-block post-skeleton" />}
        {!loading && savedPosts.length === 0 && (
          <p className="empty-state">Nenhum post salvo ainda.</p>
        )}
        {!loading &&
          savedPosts.map((post) => (
            <PostCard key={post.id} post={post} categoryId={post.categoryId} />
          ))}
      </div>
    </div>
  )
}
