import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import PostCard from '../components/PostCard'
import TopBar from '../components/TopBar'

export default function PostDetailPage() {
  const { categoryId, postId } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onValue(ref(db, `posts/${categoryId}/${postId}`), (snapshot) => {
      setLoading(false)
      setPost(snapshot.exists() ? { id: postId, ...snapshot.val() } : null)
    })
    return unsubscribe
  }, [categoryId, postId])

  return (
    <div className="category-page">
      <TopBar />
      <Link to={`/category/${categoryId}`}>← Voltar para a comunidade</Link>

      {loading && <div className="skeleton-block post-skeleton" />}
      {!loading && !post && <p className="empty-state">Post não encontrado.</p>}
      {!loading && post && (
        <div className="category-feed">
          <PostCard post={post} categoryId={categoryId} />
        </div>
      )}
    </div>
  )
}
