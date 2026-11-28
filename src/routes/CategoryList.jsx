import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import TopBar from '../components/TopBar'

export default function CategoryList() {
  return (
    <div className="category-list-page">
      <TopBar />

      <div className="category-grid">
        {CATEGORIES.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.id}`}
            className="category-card"
            style={{ borderColor: category.color }}
          >
            <span
              className="hex-pattern category-card-pattern"
              style={{ backgroundColor: category.color }}
            />
            <span
              className="category-badge category-badge--card brand-font"
              style={{ backgroundColor: category.color }}
            >
              {category.icon}
            </span>
            <span className="category-name">{category.name}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
