import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../hooks/useTheme'
import { ADMIN_UID } from '../config/admin'
import NotificationBell from './NotificationBell'
import UserMenu from './UserMenu'

export default function TopBar() {
  const { user } = useAuth()
  const { theme, toggle } = useTheme()

  return (
    <div className="topbar">
      <div className="topbar-left">
        <img src="/logo.png" alt="Corporação Cápsula" className="brand-logo-small" />
        <span className="topbar-nav-links">
          <Link to="/">Início</Link>
          <Link to="/communities">Comunidades</Link>
          <Link to="/messages">Mensagens</Link>
        </span>
        <span className="topbar-nav-links-always">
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
        <UserMenu />
      </div>
    </div>
  )
}
