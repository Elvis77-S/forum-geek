import { describe, it, expect } from 'vitest'
import { buildLikeUpdate } from './buildLikeUpdate'

describe('buildLikeUpdate', () => {
  it('curtir: grava like=true e incrementa likeCount em +1 atomicamente', () => {
    const update = buildLikeUpdate({
      postId: 'post1',
      categoryId: 'marvel',
      uid: 'user1',
      nextLiked: true,
    })
    expect(update['likes/post1/user1']).toBe(true)
    expect(update['posts/marvel/post1/likeCount']).toEqual({ '.sv': { increment: 1 } })
  })

  it('descurtir: remove o like (null) e decrementa likeCount em -1 atomicamente', () => {
    const update = buildLikeUpdate({
      postId: 'post1',
      categoryId: 'marvel',
      uid: 'user1',
      nextLiked: false,
    })
    expect(update['likes/post1/user1']).toBe(null)
    expect(update['posts/marvel/post1/likeCount']).toEqual({ '.sv': { increment: -1 } })
  })
})
