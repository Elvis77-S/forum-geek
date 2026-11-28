import { useState } from 'react'
import { Link } from 'react-router-dom'
import { push, ref, remove, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { formatTimestamp } from '../utils/formatTime'
import { buildPostUrl } from '../utils/buildPostUrl'
import { buildReport } from '../utils/buildReport'
import CommentList from './CommentList'
import CommentForm from './CommentForm'
import LikeButton from './LikeButton'
import ReactionBar from './ReactionBar'
import SaveButton from './SaveButton'
import RichText from './RichText'
import PollOptions from './PollOptions'

export default function PostCard({ post, categoryId }) {
  const { user } = useAuth()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(post.title)
  const [editBody, setEditBody] = useState(post.body)
  const [copied, setCopied] = useState(false)

  const isAuthor = post.authorId === user?.uid
  const hasValidPoll =
    post.poll &&
    Array.isArray(post.poll.options) &&
    post.poll.options.every((option) => typeof option === 'string')

  function startEditing() {
    setEditTitle(post.title)
    setEditBody(post.body)
    setIsEditing(true)
  }

  async function handleSave() {
    if (editTitle.trim() === '' || editBody.trim() === '') return
    await update(ref(db, `posts/${categoryId}/${post.id}`), {
      title: editTitle.trim(),
      body: editBody.trim(),
      editedAt: Date.now(),
    })
    setIsEditing(false)
  }

  async function handleDelete() {
    if (!window.confirm('Excluir este post?')) return
    await remove(ref(db, `posts/${categoryId}/${post.id}`))
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(buildPostUrl(window.location.origin, categoryId, post.id))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  async function handleReport() {
    const reason = window.prompt('Por que você está denunciando este post?')
    if (!reason || reason.trim() === '') return
    await push(
      ref(db, 'reports'),
      buildReport({
        targetType: 'post',
        postId: post.id,
        categoryId,
        reporterId: user.uid,
        reporterName: user.displayName,
        reason: reason.trim(),
      }),
    )
  }

  return (
    <article className="post-card">
      {isEditing ? (
        <>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Título"
          />
          <textarea value={editBody} onChange={(e) => setEditBody(e.target.value)} />
          <div className="post-edit-actions">
            <button type="button" onClick={handleSave}>
              Salvar
            </button>
            <button type="button" onClick={() => setIsEditing(false)}>
              Cancelar
            </button>
          </div>
        </>
      ) : (
        <>
          <h3 className="post-title">{post.title}</h3>
          {post.poll ? (
            hasValidPoll ? (
              <PollOptions postId={post.id} categoryId={categoryId} options={post.poll.options} />
            ) : (
              <p className="empty-state">Esta enquete está com dados inválidos.</p>
            )
          ) : (
            <p className="post-body">
              <RichText text={post.body} />
            </p>
          )}
        </>
      )}
      <div className="post-meta">
        <Link to={`/profile/${post.authorId}`} className="post-author">
          {post.authorAvatar} {post.authorName}
        </Link>
        <span className="post-time">
          {formatTimestamp(post.createdAt)}
          {post.editedAt && <span className="edited-tag"> (editado)</span>}
        </span>
      </div>
      <LikeButton
        postId={post.id}
        categoryId={categoryId}
        likeCount={post.likeCount}
        postAuthorId={post.authorId}
      />
      <ReactionBar postId={post.id} categoryId={categoryId} postAuthorId={post.authorId} />
      <SaveButton postId={post.id} categoryId={categoryId} />
      <button type="button" onClick={handleCopyLink} aria-label="Copiar link do post">
        {copied ? 'Link copiado!' : '🔗 Copiar link'}
      </button>
      <button
        type="button"
        onClick={() => setCommentsOpen(!commentsOpen)}
        aria-expanded={commentsOpen}
      >
        💬 Comentários
      </button>
      {isAuthor && !isEditing && (
        <>
          {!post.poll && (
            <button type="button" onClick={startEditing}>
              Editar
            </button>
          )}
          <button type="button" onClick={handleDelete}>
            Excluir
          </button>
        </>
      )}
      {!isAuthor && (
        <button type="button" onClick={handleReport} aria-label="Denunciar post">
          🚩 Denunciar
        </button>
      )}
      {commentsOpen && (
        <div className="post-comments">
          <CommentList postId={post.id} categoryId={categoryId} />
          <CommentForm postId={post.id} categoryId={categoryId} postAuthorId={post.authorId} />
        </div>
      )}
    </article>
  )
}
