import { describe, it, expect } from 'vitest'
import { computeBadges } from './computeBadges'

describe('computeBadges', () => {
  it('sem posts, não dá nenhum selo', () => {
    expect(computeBadges([])).toEqual([])
  })

  it('dá "Primeira postagem" com 1 post', () => {
    const badges = computeBadges([{ categoryId: 'marvel', likeCount: 0 }])
    expect(badges.map((b) => b.id)).toContain('first-post')
  })

  it('dá "Prolífico" com 10 ou mais posts', () => {
    const posts = Array.from({ length: 10 }, (_, i) => ({ categoryId: 'marvel', likeCount: 0, id: i }))
    const badges = computeBadges(posts)
    expect(badges.map((b) => b.id)).toContain('prolific')
  })

  it('dá "100 curtidas recebidas" quando a soma de likeCount chega a 100', () => {
    const posts = [{ categoryId: 'marvel', likeCount: 60 }, { categoryId: 'dc', likeCount: 40 }]
    const badges = computeBadges(posts)
    expect(badges.map((b) => b.id)).toContain('hundred-likes')
  })

  it('dá "Explorador de categorias" com 3 ou mais categorias distintas', () => {
    const posts = [
      { categoryId: 'marvel', likeCount: 0 },
      { categoryId: 'dc', likeCount: 0 },
      { categoryId: 'animes', likeCount: 0 },
    ]
    const badges = computeBadges(posts)
    expect(badges.map((b) => b.id)).toContain('explorer')
  })
})
