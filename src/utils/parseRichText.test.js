import { describe, it, expect } from 'vitest'
import { parseRichText } from './parseRichText'

describe('parseRichText', () => {
  it('texto simples vira um único segmento de texto', () => {
    expect(parseRichText('olá mundo')).toEqual([{ type: 'text', content: 'olá mundo' }])
  })

  it('reconhece negrito', () => {
    expect(parseRichText('isso é **importante** aqui')).toEqual([
      { type: 'text', content: 'isso é ' },
      { type: 'bold', content: 'importante' },
      { type: 'text', content: ' aqui' },
    ])
  })

  it('reconhece itálico', () => {
    expect(parseRichText('*sussurrando*')).toEqual([{ type: 'italic', content: 'sussurrando' }])
  })

  it('reconhece link e não formata nada dentro dele', () => {
    expect(parseRichText('vê isso: https://exemplo.com/x fim')).toEqual([
      { type: 'text', content: 'vê isso: ' },
      { type: 'link', content: 'https://exemplo.com/x' },
      { type: 'text', content: ' fim' },
    ])
  })

  it('mistura negrito, itálico e texto comum na ordem certa', () => {
    expect(parseRichText('**a** normal *b*')).toEqual([
      { type: 'bold', content: 'a' },
      { type: 'text', content: ' normal ' },
      { type: 'italic', content: 'b' },
    ])
  })

  it('não interpreta negrito aninhado dentro de outro negrito — mantém os asteriscos internos literais', () => {
    expect(parseRichText('**a *b* c**')).toEqual([{ type: 'bold', content: 'a *b* c' }])
  })
})
