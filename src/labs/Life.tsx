import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useQuiet } from '../motion'
import { lifeStep } from './math'
import { height, seedPattern, width, type Pattern } from './patterns'
import { Canvas, Range, Stage, useFrame, type Painter } from './ui'

function geometry(w: number, h: number) {
  const size = Math.min(w / width, h / height)
  return { size, left: (w - size * width) / 2, top: (h - size * height) / 2 }
}

export default function Life() {
  const quiet = useQuiet()
  const [running, setRunning] = useState(false)
  const [cells, setCells] = useState(() => seedPattern('glider'))
  const [generation, setGeneration] = useState(0)
  const [speed, setSpeed] = useState(8)
  const [pattern, setPattern] = useState<Pattern>('glider')
  const [cursor, setCursor] = useState<[number, number]>([0, 0])
  const elapsed = useRef(0)
  const brush = useRef<{pointer: number; x: number; y: number; value: number} | null>(null)
  useEffect(() => { if (quiet) setRunning(false) }, [quiet])

  const advance = () => {
    setCells(current => lifeStep(current, width, height))
    setGeneration(current => current + 1)
  }
  useFrame(dt => {
    elapsed.current += dt
    const interval = 1 / speed
    while (elapsed.current >= interval) {
      elapsed.current -= interval
      advance()
    }
  }, running)

  const load = (next: Pattern) => {
    setRunning(false)
    setCells(seedPattern(next))
    setGeneration(0)
    setPattern(next)
    elapsed.current = 0
  }
  const edit = (x: number, y: number, x0: number, y0: number, value: number) => {
    setCells(current => {
      const next = current.slice()
      const steps = Math.max(1, Math.abs(x - x0), Math.abs(y - y0))
      for (let i = 0; i <= steps; i++) {
        const col = Math.round(x0 + (x - x0) * i / steps)
        const row = Math.round(y0 + (y - y0) * i / steps)
        next[row * width + col] = value
      }
      return next
    })
  }
  const pointer = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.type === 'pointerdown' && event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    const {size, left, top} = geometry(rect.width, rect.height)
    const x = Math.floor((event.clientX - rect.left - left) / size)
    const y = Math.floor((event.clientY - rect.top - top) / size)
    if (x < 0 || y < 0 || x >= width || y >= height) return
    if (event.type === 'pointerdown') {
      event.currentTarget.setPointerCapture(event.pointerId)
      setRunning(false)
      brush.current = {pointer: event.pointerId, x, y, value: 1 - cells[y * width + x]}
    }
    const stroke = brush.current
    if (stroke && stroke.pointer === event.pointerId && (event.type === 'pointerdown' || event.buttons & 1)) {
      edit(x, y, stroke.x, stroke.y, stroke.value)
      stroke.x = x
      stroke.y = y
      setCursor([x, y])
    }
  }
  const keyboard = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const [x, y] = cursor
    const moves: Record<string, [number, number]> = {ArrowLeft: [x - 1, y], ArrowRight: [x + 1, y], ArrowUp: [x, y - 1], ArrowDown: [x, y + 1]}
    if (moves[event.key]) {
      event.preventDefault()
      const [nx, ny] = moves[event.key]
      setCursor([(nx + width) % width, (ny + height) % height])
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      setRunning(false)
      edit(x, y, x, y, 1 - cells[y * width + x])
    }
  }
  const paint: Painter = (ctx, w, h) => {
    const {size, left, top} = geometry(w, h)
    ctx.translate(left, top)
    ctx.beginPath()
    for (let x = 0; x <= width; x++) { ctx.moveTo(x * size, 0); ctx.lineTo(x * size, height * size) }
    for (let y = 0; y <= height; y++) { ctx.moveTo(0, y * size); ctx.lineTo(width * size, y * size) }
    ctx.strokeStyle = '#89e5a622'
    ctx.stroke()
    ctx.fillStyle = '#89e5a6'
    cells.forEach((cell, i) => {
      if (cell) ctx.fillRect((i % width) * size + 1, Math.floor(i / width) * size + 1, size - 2, size - 2)
    })
    ctx.strokeStyle = '#fbfffa'
    ctx.strokeRect(cursor[0] * size + .5, cursor[1] * size + .5, size - 1, size - 1)
  }
  const population = cells.reduce((count, cell) => count + cell, 0)
  return <Stage running={running} toggle={() => setRunning(!running)} reset={() => {load('glider'); setSpeed(8); setCursor([0, 0])}}
    step={() => {setRunning(false); advance()}} status={'第 ' + generation + ' 代 · ' + population + ' 活细胞'} controls={<>
      <label className="select-label">经典图案
        <select value={pattern} onChange={e => load(e.target.value as Pattern)}>
          <option value="glider">滑翔机</option><option value="blinker">振荡器 · 闪烁器</option><option value="gun">高斯帕滑翔机枪</option><option value="empty">空白画布</option>
        </select>
      </label>
      <Range label="演化速度" min={1} max={30} step={1} value={speed} unit=" 代/s" onChange={setSpeed}/>
      <button className="outline" onClick={() => load('empty')}>清空棋盘</button>
      <p className="helper">点击或拖动绘制。聚焦棋盘后用方向键移动，按空格切换格子。当前格子 ({cursor[0] + 1}, {cursor[1] + 1}) · {cells[cursor[1] * width + cursor[0]] ? '存活' : '死亡'}</p>
    </>}>
    <div className="life-board"><Canvas label="生命游戏棋盘，使用方向键和空格绘制" tabIndex={0} pointer={pointer} onKeyDown={keyboard} paint={paint}/></div>
  </Stage>
}
