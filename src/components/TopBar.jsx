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
        <Link to="/messages">Mensagens</Link>
      </div>
      <div className="topbar-right">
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
