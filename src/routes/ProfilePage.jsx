import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { get, onValue, ref } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES } from '../data/categories'
import { collectUserPosts } from '../utils/collectUserPosts'
import { computeBadges } from '../utils/computeBadges'
import { buildConversationId } from '../utils/buildConversationId'
import TopBar from '../components/TopBar'

export default function ProfilePage() {
  const { uid } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [postsByCategory, setPostsByCategory] = useState(
    CATEGORIES.map((category) => ({ categoryId: category.id, posts: [] })),
  )
  const [loadedCategoryIds, setLoadedCategoryIds] = useState(() => new Set())

  useEffect(() => {
    get(ref(db, `users/${uid}`)).then((snapshot) => {
      setProfile(snapshot.val())
      setProfileLoading(false)
    })
  }, [uid])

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

  const userPosts = collectUserPosts(postsByCategory, uid)
  const postsLoading = loadedCategoryIds.size < CATEGORIES.length
  const badges = postsLoading ? [] : computeBadges(userPosts)

  if (profileLoading) {
    return (
      <div className="category-page">
        <TopBar />
        <div className="skeleton-block post-skeleton" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="category-page">
        <TopBar />
        <p className="empty-state">Usuário não encontrado.</p>
      </div>
    )
  }

  return (
    <div className="category-page">
      <TopBar />
      <div className="profile-header">
        <span className="profile-avatar">{profile.avatar}</span>
        <div>
          <h1>{profile.displayName}</h1>
          <span className="topbar-user">
            Membro desde {new Date(profile.createdAt).toLocaleDateString('pt-BR')}
          </span>
          {uid === user?.uid ? (
            <Link to="/profile/edit">Editar perfil</Link>
          ) : (
            <button
              type="button"
              onClick={() => navigate(`/messages/${buildConversationId(user.uid, uid)}`)}
            >
              Mensagem
            </button>
          )}
        </div>
      </div>

      {badges.length > 0 && (
        <div className="badge-row">
          {badges.map((badge) => (
            <span key={badge.id} className="badge-pill">
              {badge.label}
            </span>
          ))}
        </div>
      )}

      {postsLoading ? (
        <div className="skeleton-block post-skeleton" />
      ) : userPosts.length === 0 ? (
        <p className="empty-state">Ainda não postou nada por aqui.</p>
      ) : (
        <div className="category-feed">
          {userPosts.map((post) => (
            <article key={post.id} className="post-card">
              <h3 className="post-title">{post.title}</h3>
              <p className="post-body">{post.body}</p>
              <Link to={`/category/${post.categoryId}`}>
                {CATEGORIES.find((c) => c.id === post.categoryId)?.name}
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
