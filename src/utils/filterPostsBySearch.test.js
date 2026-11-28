import { describe, it, expect } from 'vitest'
import { filterPostsBySearch } from './filterPostsBySearch'

describe('filterPostsBySearch', () => {
  const posts = [
    { id: 'a', title: 'Homem de Ferro', body: 'o melhor filme' },
    { id: 'b', title: 'Batman', body: 'cavaleiro das trevas' },
    { id: 'c', title: 'Teoria', body: 'será que o Homem-Aranha aparece?' },
  ]

  it('filtra por termo no título ou no corpo, sem diferenciar maiúsculas/minúsculas', () => {
    expect(filterPostsBySearch(posts, 'homem').map((p) => p.id)).toEqual(['a', 'c'])
    expect(filterPostsBySearch(posts, 'BATMAN').map((p) => p.id)).toEqual(['b'])
  })

  it('retorna a lista original sem filtrar quando o termo é vazio', () => {
    expect(filterPostsBySearch(posts, '')).toEqual(posts)
    expect(filterPostsBySearch(posts, '   ')).toEqual(posts)
  })

  it('não muta o array original', () => {
    filterPostsBySearch(posts, 'batman')
    expect(posts.length).toBe(3)
  })
})
