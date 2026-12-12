import { Tiktoken } from 'js-tiktoken/lite'

export const encodings = ['cl100k_base', 'o200k_base'] as const
export type Encoding = typeof encodings[number]
type Ranks = ConstructorParameters<typeof Tiktoken>[0]
export type Token = {id: number; text: string; partial: boolean; hex: string}
export type TokenResult = Record<Encoding, Token[]>

export function createTokenizer(ranks: Ranks) {
  const encoder = new Tiktoken(ranks)
  // The compressed ranks list stores each group as an offset followed by base64-encoded tokens.
  const bytesByRank: string[] = []
  for (const row of ranks.bpe_ranks.split('\n')) {
    if (!row) continue
    const [, offset, ...tokens] = row.split(' ')
    tokens.forEach((bytes, i) => { bytesByRank[Number(offset) + i] = bytes })
  }
  const decoder = new TextDecoder('utf-8', {fatal: true, ignoreBOM: true})
  return (text: string): Token[] => encoder.encode(text, [], []).map(id => {
    const bytes = Uint8Array.from(atob(bytesByRank[id]), char => char.charCodeAt(0))
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0').toUpperCase()).join(' ')
    try { return {id, text: decoder.decode(bytes), partial: false, hex} }
    catch { return {id, text: hex, partial: true, hex} }
  })
}
