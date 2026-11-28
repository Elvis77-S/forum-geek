import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import BrandMark from './BrandMark'
import NotificationBell from './NotificationBell'

export default function TopBar() {
  const { user, avatar, logOut } = useAuth()

  return (
    <div className="topbar">
      <div className="topbar-left">
        <BrandMark size={32} />
        <Link to="/">Início</Link>
        <Link to="/communities">Comunidades</Link>
      </div>
      <div className="topbar-right">
        <NotificationBell />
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
