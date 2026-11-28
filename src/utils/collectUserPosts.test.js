import { describe, it, expect } from 'vitest'
import { collectUserPosts } from './collectUserPosts'

describe('collectUserPosts', () => {
  it('filtra por authorId, junta categorias e ordena do mais recente', () => {
    const postsByCategory = [
      { categoryId: 'marvel', posts: [
        { id: 'p1', authorId: 'u1', createdAt: 1 },
        { id: 'p2', authorId: 'u2', createdAt: 5 },
      ]},
      { categoryId: 'dc', posts: [
        { id: 'p3', authorId: 'u1', createdAt: 3 },
      ]},
    ]
    const result = collectUserPosts(postsByCategory, 'u1')
    expect(result.map(p => p.id)).toEqual(['p3', 'p1'])
    expect(result[0].categoryId).toBe('dc')
  })

  it('retorna array vazio quando o usuário não tem posts', () => {
    expect(collectUserPosts([{ categoryId: 'marvel', posts: [] }], 'u1')).toEqual([])
  })
})
