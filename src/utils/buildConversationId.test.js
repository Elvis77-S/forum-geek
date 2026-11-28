import { describe, it, expect } from 'vitest'
import { buildConversationId } from './buildConversationId'

describe('buildConversationId', () => {
  it('é determinístico independente da ordem dos uids', () => {
    expect(buildConversationId('uidB', 'uidA')).toBe(buildConversationId('uidA', 'uidB'))
  })

  it('junta os dois uids ordenados com underscore', () => {
    expect(buildConversationId('zzz', 'aaa')).toBe('aaa_zzz')
  })
})
