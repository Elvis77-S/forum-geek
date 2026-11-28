import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES } from '../data/categories'

export default function CategoryList() {
  const { logOut } = useAuth()

  return (
    <div className="category-list-page">
      <header>
        <div className="brand-row">
          <img src="/logo.png" alt="Corporação Cápsula" className="brand-logo-small" />
          <h1>Corporação Cápsula</h1>
        </div>
        <button type="button" onClick={logOut}>
          Sair
        </button>
      </header>

      <div className="category-grid">
        {CATEGORIES.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.id}`}
            className="category-card"
            style={{ borderColor: category.color }}
          >
            <span className="category-icon">{category.icon}</span>
            <span className="category-name">{category.name}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
