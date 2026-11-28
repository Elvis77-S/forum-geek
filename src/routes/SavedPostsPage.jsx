import { useEffect, useRef, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { sortByCreatedAtDesc } from '../utils/sortByCreatedAtDesc'
import PostCard from '../components/PostCard'
import TopBar from '../components/TopBar'

export default function SavedPostsPage() {
  const { user } = useAuth()
  const [favoriteEntries, setFavoriteEntries] = useState([])
  const [favoritesLoading, setFavoritesLoading] = useState(true)
  const [postsById, setPostsById] = useState({})
  const unsubscribesRef = useRef(new Map())

  useEffect(() => {
    const unsubscribe = onValue(ref(db, `favorites/${user.uid}`), (snapshot) => {
      setFavoritesLoading(false)
      const data = snapshot.val() || {}
      setFavoriteEntries(
        Object.entries(data).map(([postId, { categoryId }]) => ({ postId, categoryId })),
      )
    })
    return unsubscribe
  }, [user.uid])

  useEffect(() => {
    const unsubscribes = unsubscribesRef.current
    const currentPostIds = new Set(favoriteEntries.map((entry) => entry.postId))

    for (const [postId, unsubscribe] of unsubscribes) {
      if (!currentPostIds.has(postId)) {
        unsubscribe()
        unsubscribes.delete(postId)
        setPostsById((prev) => {
          const next = { ...prev }
          delete next[postId]
          return next
        })
      }
    }

    for (const { postId, categoryId } of favoriteEntries) {
      if (unsubscribes.has(postId)) continue
      const unsubscribe = onValue(ref(db, `posts/${categoryId}/${postId}`), (snapshot) => {
        setPostsById((prev) => {
          if (!snapshot.exists()) {
            const next = { ...prev }
            delete next[postId]
            return next
          }
          return { ...prev, [postId]: { id: postId, categoryId, ...snapshot.val() } }
        })
      })
      unsubscribes.set(postId, unsubscribe)
    }
  }, [favoriteEntries])

  useEffect(() => {
    const unsubscribes = unsubscribesRef.current
    return () => {
      for (const unsubscribe of unsubscribes.values()) unsubscribe()
      unsubscribes.clear()
    }
  }, [])

  const savedPosts = sortByCreatedAtDesc(Object.values(postsById))

  return (
    <div className="category-page">
      <TopBar />
      <h1>⭐ Posts salvos</h1>

      <div className="category-feed">
        {favoritesLoading && <div className="skeleton-block post-skeleton" />}
        {!favoritesLoading && favoriteEntries.length === 0 && (
          <p className="empty-state">Nenhum post salvo ainda.</p>
        )}
        {!favoritesLoading &&
          savedPosts.map((post) => (
            <PostCard key={post.id} post={post} categoryId={post.categoryId} />
          ))}
      </div>
    </div>
  )
}
