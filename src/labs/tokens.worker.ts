import { createTokenizer, type TokenResult } from './tokenizer'

let ready: Promise<readonly [ReturnType<typeof createTokenizer>, ReturnType<typeof createTokenizer>]> | undefined
self.onmessage = async ({data}: MessageEvent<{revision: number; text: string}>) => {
  try {
    ready ??= Promise.all([
      import('js-tiktoken/ranks/cl100k_base').then(ranks => createTokenizer(ranks.default)),
      import('js-tiktoken/ranks/o200k_base').then(ranks => createTokenizer(ranks.default)),
    ])
    const [cl, o] = await ready
    const result: TokenResult = {cl100k_base: cl(data.text), o200k_base: o(data.text)}
    self.postMessage({revision: data.revision, result})
  } catch {
    ready = undefined
    self.postMessage({revision: data.revision, error: true})
  }
}
