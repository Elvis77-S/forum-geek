import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { onValue, ref, remove } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { ADMIN_UID } from '../config/admin'
import { sortByCreatedAtDesc } from '../utils/sortByCreatedAtDesc'
import { formatTimestamp } from '../utils/formatTime'
import TopBar from '../components/TopBar'

export default function AdminReportsPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.uid !== ADMIN_UID) return undefined

    const unsubscribe = onValue(ref(db, 'reports'), (snapshot) => {
      setLoading(false)
      const data = snapshot.val() || {}
      const list = Object.entries(data).map(([id, value]) => ({ id, ...value }))
      setReports(sortByCreatedAtDesc(list))
    })
    return unsubscribe
  }, [user?.uid])

  if (user?.uid !== ADMIN_UID) {
    return (
      <div className="category-page">
        <TopBar />
        <p className="empty-state">Acesso restrito.</p>
      </div>
    )
  }

  async function handleDeleteContent(report) {
    if (!window.confirm('Excluir o conteúdo denunciado?')) return
    const path =
      report.targetType === 'post'
        ? `posts/${report.categoryId}/${report.postId}`
        : `comments/${report.postId}/${report.commentId}`
    await remove(ref(db, path))
    await remove(ref(db, `reports/${report.id}`))
  }

  async function handleDismiss(reportId) {
    await remove(ref(db, `reports/${reportId}`))
  }

  return (
    <div className="category-page">
      <TopBar />
      <h1>🚩 Denúncias</h1>

      <div className="category-feed">
        {loading && <div className="skeleton-block post-skeleton" />}
        {!loading && reports.length === 0 && (
          <p className="empty-state">Nenhuma denúncia pendente.</p>
        )}
        {!loading &&
          reports.map((report) => (
            <article key={report.id} className="post-card">
              <p>
                <strong>{report.targetType === 'post' ? 'Post' : 'Comentário'}</strong> denunciado
                por {report.reporterName}
              </p>
              <p className="post-body">Motivo: {report.reason}</p>
              <span className="post-time">{formatTimestamp(report.createdAt)}</span>
              <div>
                <Link to={`/category/${report.categoryId}/post/${report.postId}`}>
                  Ver post
                </Link>
              </div>
              <button type="button" onClick={() => handleDeleteContent(report)}>
                Excluir conteúdo denunciado
              </button>
              <button type="button" onClick={() => handleDismiss(report.id)}>
                Descartar denúncia
              </button>
            </article>
          ))}
      </div>
    </div>
  )
}
