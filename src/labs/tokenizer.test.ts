import {describe, expect, it} from 'vitest'
import cl from 'js-tiktoken/ranks/cl100k_base'
import o from 'js-tiktoken/ranks/o200k_base'
import {createTokenizer} from './tokenizer'

describe('browser BPE tokenization', () => {
  const tokenizeCl = createTokenizer(cl)
  const tokenizeO = createTokenizer(o)
  it('returns actual encoding-specific IDs for English', () => {
    expect(tokenizeCl('hello world').map(token => token.id)).toEqual([15339, 1917])
    expect(tokenizeO('hello world').map(token => token.id)).toEqual([24912, 2375])
  })
  it('matches the input UTF-8 across split Unicode tokens', () => {
    const input = '你好 👩‍🔬\n<|endoftext|>'
    const tokens = tokenizeCl(input)
    expect(tokens.some(token => token.partial)).toBe(true)
    expect(tokens.map(token => token.hex).join(' ').toLowerCase().replaceAll(' ', '')).toBe(Buffer.from(input).toString('hex'))
    expect(tokenizeO('').length).toBe(0)
  })
})
