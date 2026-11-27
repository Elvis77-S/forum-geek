import { Link, useParams } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'

export default function CategoryPage() {
  const { categoryId } = useParams()
  const category = CATEGORIES.find((c) => c.id === categoryId)

  if (!category) {
    return (
      <div className="category-page">
        <Link to="/">← Voltar</Link>
        <p>Categoria não encontrada</p>
      </div>
    )
  }

  return (
    <div className="category-page">
      <Link to="/">← Voltar</Link>
      <h1>
        {category.icon} {category.name}
      </h1>
    </div>
  )
}
