import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function UserMenu() {
  const { user, avatar, logOut } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <div className="user-menu">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Menu do usuário"
        aria-expanded={open}
      >
        {avatar} {user?.displayName} ▾
      </button>
      {open && (
        <div className="user-menu-dropdown">
          <Link to={`/profile/${user?.uid}`} onClick={() => setOpen(false)}>
            👤 Meu perfil
          </Link>
          <Link to="/profile/edit" onClick={() => setOpen(false)}>
            ⚙️ Editar perfil
          </Link>
          <button type="button" onClick={logOut}>
            🚪 Sair
          </button>
        </div>
      )}
    </div>
  )
}
