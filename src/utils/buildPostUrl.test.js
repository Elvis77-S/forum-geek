import { describe, it, expect } from 'vitest'
import { buildPostUrl } from './buildPostUrl'

describe('buildPostUrl', () => {
  it('monta a url completa do post a partir da origem, categoria e id', () => {
    expect(buildPostUrl('https://forum-geek-ext.netlify.app', 'marvel', 'abc123')).toBe(
      'https://forum-geek-ext.netlify.app/category/marvel/post/abc123',
    )
  })
})
