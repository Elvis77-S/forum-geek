import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ref, remove, update } from 'firebase/database'
import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { formatTimestamp } from '../utils/formatTime'
import CommentList from './CommentList'
import CommentForm from './CommentForm'
import LikeButton from './LikeButton'
import ReactionBar from './ReactionBar'
import RichText from './RichText'

export default function PostCard({ post, categoryId }) {
  const { user } = useAuth()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(post.title)
  const [editBody, setEditBody] = useState(post.body)

  const isAuthor = post.authorId === user?.uid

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
          <p className="post-body">
            <RichText text={post.body} />
          </p>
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
      <button
        type="button"
        onClick={() => setCommentsOpen(!commentsOpen)}
        aria-expanded={commentsOpen}
      >
        💬 Comentários
      </button>
      {isAuthor && !isEditing && (
        <>
          <button type="button" onClick={startEditing}>
            Editar
          </button>
          <button type="button" onClick={handleDelete}>
            Excluir
          </button>
        </>
      )}
      {commentsOpen && (
        <div className="post-comments">
          <CommentList postId={post.id} />
          <CommentForm postId={post.id} categoryId={categoryId} postAuthorId={post.authorId} />
        </div>
      )}
    </article>
  )
}
