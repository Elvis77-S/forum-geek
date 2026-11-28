import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { onValue, push, ref, remove, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { formatTimestamp } from '../utils/formatTime'
import { buildReport } from '../utils/buildReport'
import RichText from './RichText'

function CommentItem({ comment, postId, categoryId }) {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [editBody, setEditBody] = useState(comment.body)

  const isAuthor = comment.authorId === user?.uid

  function startEditing() {
    setEditBody(comment.body)
    setIsEditing(true)
  }

  async function handleSave() {
    if (editBody.trim() === '') return
    await update(ref(db, `comments/${postId}/${comment.id}`), {
      body: editBody.trim(),
      editedAt: Date.now(),
    })
    setIsEditing(false)
  }

  async function handleDelete() {
    if (!window.confirm('Excluir este comentário?')) return
    await remove(ref(db, `comments/${postId}/${comment.id}`))
  }

  async function handleReport() {
    const reason = window.prompt('Por que você está denunciando este comentário?')
    if (!reason || reason.trim() === '') return
    await push(
      ref(db, 'reports'),
      buildReport({
        targetType: 'comment',
        postId,
        categoryId,
        commentId: comment.id,
        reporterId: user.uid,
        reporterName: user.displayName,
        reason: reason.trim(),
      }),
    )
  }

  return (
    <li className="comment-item">
      <Link to={`/profile/${comment.authorId}`} className="comment-author">
        {comment.authorAvatar} {comment.authorName}
      </Link>
      {isEditing ? (
        <>
          <input
            type="text"
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
          />
          <button type="button" onClick={handleSave}>
            Salvar
          </button>
          <button type="button" onClick={() => setIsEditing(false)}>
            Cancelar
          </button>
        </>
      ) : (
        <>
          <p className="comment-body">
            <RichText text={comment.body} />
          </p>
          <span className="comment-time">
            {formatTimestamp(comment.createdAt)}
            {comment.editedAt && <span className="edited-tag"> (editado)</span>}
          </span>
          {isAuthor ? (
            <>
              <button type="button" onClick={startEditing}>
                Editar
              </button>
              <button type="button" onClick={handleDelete}>
                Excluir
              </button>
            </>
          ) : (
            <button type="button" onClick={handleReport} aria-label="Denunciar comentário">
              🚩 Denunciar
            </button>
          )}
        </>
      )}
    </li>
  )
}

export default function CommentList({ postId, categoryId }) {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const commentsRef = ref(db, `comments/${postId}`)
    const unsubscribe = onValue(commentsRef, (snapshot) => {
      setLoading(false)
      const data = snapshot.val() || {}
      const list = Object.entries(data)
        .map(([id, value]) => ({ id, ...value }))
        .sort((a, b) => a.createdAt - b.createdAt)
      setComments(list)
    })

    return unsubscribe
  }, [postId])

  if (loading) {
    return <div className="skeleton-block comment-skeleton" />
  }

  if (comments.length === 0) {
    return <p className="empty-state">Nenhum comentário ainda.</p>
  }

  return (
    <ul className="comment-list">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} postId={postId} categoryId={categoryId} />
      ))}
    </ul>
  )
}
