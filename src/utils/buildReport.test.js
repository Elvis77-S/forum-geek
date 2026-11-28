import { describe, it, expect, vi } from 'vitest'
import { buildReport } from './buildReport'

describe('buildReport', () => {
  it('monta a denúncia de um post', () => {
    vi.spyOn(Date, 'now').mockReturnValue(123)
    expect(
      buildReport({
        targetType: 'post',
        postId: 'p1',
        categoryId: 'marvel',
        reporterId: 'u1',
        reporterName: 'Fulano',
        reason: 'spam',
      }),
    ).toEqual({
      targetType: 'post',
      postId: 'p1',
      categoryId: 'marvel',
      reporterId: 'u1',
      reporterName: 'Fulano',
      reason: 'spam',
      createdAt: 123,
    })
    Date.now.mockRestore()
  })

  it('inclui commentId só quando a denúncia é de um comentário', () => {
    const report = buildReport({
      targetType: 'comment',
      postId: 'p1',
      categoryId: 'marvel',
      commentId: 'c1',
      reporterId: 'u1',
      reporterName: 'Fulano',
      reason: 'ofensivo',
    })
    expect(report.commentId).toBe('c1')
  })
})
