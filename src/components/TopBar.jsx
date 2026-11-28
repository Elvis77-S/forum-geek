import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function TopBar({ showBack }) {
  const { user, avatar, logOut } = useAuth()

  return (
    <div className="topbar">
      <div className="topbar-left">
        <img src="/logo.png" alt="Corporação Cápsula" className="brand-logo-small" />
        {showBack && <Link to="/">← Categorias</Link>}
        <Link to="/feed">🌐 Feed Geral</Link>
      </div>
      <div className="topbar-right">
        <span className="topbar-user">
          {avatar} {user?.displayName}
        </span>
        <button type="button" onClick={logOut}>
          Sair
        </button>
      </div>
    </div>
  )
}
