import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import TopBar from '../components/TopBar'

const AVATAR_OPTIONS = ['🦸', '🦇', '🎌', '💥', '🎮', '👾']

export default function EditProfilePage() {
  const { user, avatar, updateUserProfile } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [selectedAvatar, setSelectedAvatar] = useState(avatar || AVATAR_OPTIONS[0])
  const [error, setError] = useState('')

  useEffect(() => {
    setDisplayName(user?.displayName || '')
    setSelectedAvatar(avatar || AVATAR_OPTIONS[0])
  }, [user, avatar])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (displayName.trim() === '') {
      setError('Nome de exibição não pode ficar vazio')
      return
    }
    try {
      await updateUserProfile(displayName, selectedAvatar)
      navigate(`/profile/${user.uid}`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="category-page">
      <TopBar />
      <h1>Editar perfil</h1>
      <form onSubmit={handleSubmit} className="post-form">
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Nome de exibição"
        />
        <p className="avatar-picker-label">Escolha seu avatar:</p>
        <div className="avatar-picker">
          {AVATAR_OPTIONS.map((option) => (
            <button
              type="button"
              key={option}
              className={option === selectedAvatar ? 'avatar-option selected' : 'avatar-option'}
              onClick={() => setSelectedAvatar(option)}
              aria-label={`Selecionar avatar ${option}`}
              aria-pressed={option === selectedAvatar}
            >
              {option}
            </button>
          ))}
        </div>
        {error && <p className="error-message">{error}</p>}
        <button type="submit">Salvar</button>
      </form>
      <p className="empty-state">
        Posts, comentários e mensagens já enviados continuam mostrando o nome/avatar antigos — só
        o conteúdo novo usa o perfil atualizado.
      </p>
    </div>
  )
}
