import { Link, useParams } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import ChatPanel from '../components/Chat/ChatPanel'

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
      <div className="category-page-layout">
        <section className="category-feed">{/* posts entram na Task 5 */}</section>
        <ChatPanel categoryId={categoryId} />
      </div>
    </div>
  )
}
