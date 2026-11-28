import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function BottomTabBar() {
  const { user } = useAuth()

  return (
    <nav className="bottom-tab-bar">
      <NavLink to="/" end aria-label="Início">
        <span aria-hidden="true">🏠</span>
        <span>Início</span>
      </NavLink>
      <NavLink to="/communities" aria-label="Comunidades">
        <span aria-hidden="true">🗂️</span>
        <span>Comunidades</span>
      </NavLink>
      <NavLink to="/messages" aria-label="Mensagens">
        <span aria-hidden="true">💬</span>
        <span>Mensagens</span>
      </NavLink>
      <NavLink to={`/profile/${user?.uid}`} aria-label="Meu perfil">
        <span aria-hidden="true">👤</span>
        <span>Perfil</span>
      </NavLink>
    </nav>
  )
}
