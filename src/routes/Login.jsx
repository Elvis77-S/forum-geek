import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const AVATAR_OPTIONS = ['🦸', '🦇', '🎌', '💥', '🎮', '👾']

export default function Login() {
  const { logIn, signUp } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [avatar, setAvatar] = useState(AVATAR_OPTIONS[0])
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      if (mode === 'signup') {
        await signUp(email, password, displayName, avatar)
      } else {
        await logIn(email, password)
      }
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="hero-pulse pulse-rings">
          <img src="/logo.png" alt="Corporação Cápsula" className="brand-logo" />
        </div>
        <h1>Corporação Cápsula</h1>
        <p className="login-tagline">O hub de quem vive o universo geek.</p>
      </div>
      <div className="login-form-section">
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {mode === 'signup' && (
          <>
            <input
              type="text"
              placeholder="Nome de exibição"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
            <p className="avatar-picker-label">Escolha seu avatar:</p>
            <div className="avatar-picker">
              {AVATAR_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option}
                  className={option === avatar ? 'avatar-option selected' : 'avatar-option'}
                  onClick={() => setAvatar(option)}
                  aria-label={`Selecionar avatar ${option}`}
                  aria-pressed={option === avatar}
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}

        {error && <p className="error-message">{error}</p>}

        <button type="submit">{mode === 'signup' ? 'Criar conta' : 'Entrar'}</button>
      </form>

      <button
        type="button"
        className="mode-toggle"
        onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}
      >
        {mode === 'signup' ? 'Já tenho conta' : 'Criar conta nova'}
      </button>
      </div>
    </div>
  )
}
