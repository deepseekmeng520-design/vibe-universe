import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { encodings, type Encoding, type TokenResult } from './tokenizer'
import { Stage } from './ui'

const sample = 'Hello, 世界！你好，万物有理。'
const limit = 1500
const hues = ['#ffc984', '#e6a8ff', '#94dce7', '#a5dea1', '#ffacac']
const markWhitespace = (text: string) => text.replaceAll(' ', '␣').replaceAll('\t', '⇥').replaceAll('\n', '↵').replaceAll('\r', '␍')

export default function Tokens() {
  const [text, setText] = useState(sample)
  const [encoding, setEncoding] = useState<Encoding>('cl100k_base')
  const [result, setResult] = useState<TokenResult | null>(null)
  const [error, setError] = useState(false)
  const [pending, setPending] = useState(true)
  const worker = useRef<Worker | null>(null)
  const revision = useRef(0)
  useEffect(() => {
    const instance = new Worker(new URL('./tokens.worker.ts', import.meta.url), {type: 'module'})
    worker.current = instance
    instance.onmessage = event => {
      if (event.data.revision !== revision.current) return
      setResult(event.data.result ?? null)
      setError(!!event.data.error)
      setPending(false)
    }
    instance.onerror = () => { setPending(false); setError(true) }
    return () => { instance.terminate(); worker.current = null }
  }, [])
  useEffect(() => {
    const current = ++revision.current
    setPending(true)
    setError(false)
    const timer = setTimeout(() => worker.current?.postMessage({text, revision: current}), 100)
    return () => clearTimeout(timer)
  }, [text])
  return <Stage status="本地 BPE 分词" reset={() => {setText(sample); setEncoding('cl100k_base')}} controls={<>
    <label className="select-label">查看词表<select value={encoding} onChange={e => setEncoding(e.target.value as Encoding)}>
      {encodings.map(name => <option key={name}>{name}</option>)}
    </select></label>
    <div className="token-counts" aria-live="polite">{encodings.map(name => <p key={name}><span className="mono">{name}</span><strong>{pending || !result ? '—' : result[name].length}</strong></p>)}</div>
    <button className="outline" onClick={() => setText('')}>清空文本</button>
    <p className="helper">␣ 表示空格，↵ 表示换行。标记为「字节」的片段无法单独解码为 UTF‑8。</p>
  </>}>
    <div className="token-workbench">
      <label className="select-label">中英文文本 <span className="input-count mono">{text.length}/{limit}</span>
        <textarea value={text} onChange={e => setText(e.target.value)} maxLength={limit} spellCheck={false} rows={3}/>
      </label>
      <p className="eyebrow mono">TOKEN STREAM / {encoding}</p>
      {error ? <p role="alert">词表加载或分词失败，请刷新页面重试。</p> : pending ? <p role="status">正在分词…</p> : !result?.[encoding].length ? <p>输入文本以查看 Token。</p> :
        <ol className="tokens" aria-label={encoding + ' 分词结果'}>{result[encoding].map((token, index) => <li key={index}
          style={{'--token-color': hues[index % hues.length]} as CSSProperties} title={'UTF-8: ' + token.hex}>
          <span>{token.partial ? token.text : markWhitespace(token.text)}</span><small>ID {token.id}{token.partial ? ' · 字节' : ''}</small>
        </li>)}</ol>}
    </div>
  </Stage>
}
