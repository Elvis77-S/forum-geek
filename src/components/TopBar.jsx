import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../hooks/useTheme'
import { ADMIN_UID } from '../config/admin'
import BrandMark from './BrandMark'
import NotificationBell from './NotificationBell'

export default function TopBar() {
  const { user, avatar, logOut } = useAuth()
  const { theme, toggle } = useTheme()

  return (
    <div className="topbar">
      <div className="topbar-left">
        <BrandMark size={32} />
        <span className="topbar-nav-links">
          <Link to="/">Início</Link>
          <Link to="/communities">Comunidades</Link>
          <Link to="/messages">Mensagens</Link>
          <Link to="/saved">Salvos</Link>
          {user?.uid === ADMIN_UID && <Link to="/admin/reports">Denúncias</Link>}
        </span>
      </div>
      <div className="topbar-right">
        <button
          type="button"
          onClick={toggle}
          aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <NotificationBell />
        <Link to={`/profile/${user?.uid}`} className="topbar-user">
          {avatar} {user?.displayName}
        </Link>
        <button type="button" onClick={logOut}>
          Sair
        </button>
      </div>
    </div>
  )
}
