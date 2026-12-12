import { useEffect, useRef, useState, type ReactNode, type PointerEventHandler } from 'react'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'

export type Painter = (ctx: CanvasRenderingContext2D, width: number, height: number, dt: number) => void
export function useFrame(callback: (dt: number) => void, active: boolean) {
  const latest = useRef(callback)
  useEffect(() => { latest.current = callback }, [callback])
  useEffect(() => {
    if (!active) return
    let id = 0
    let previous: number | undefined
    const tick = (now: number) => {
      latest.current(previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.05))
      previous = now
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [active])
}

export function Canvas({ paint, label, animated = false, pointer, tabIndex, onKeyDown }: {
  paint: Painter; label: string; animated?: boolean; pointer?: PointerEventHandler<HTMLCanvasElement>; tabIndex?: number;
  onKeyDown?: React.KeyboardEventHandler<HTMLCanvasElement>
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(true)
  const draw = useRef<(dt: number) => void>(() => {})
  const latest = useRef(paint)
  useEffect(() => { latest.current = paint; draw.current(0) }, [paint])
  useEffect(() => {
    const element = canvas.current!
    const ctx = element.getContext('2d')
    if (!ctx) return
    let w = 0, h = 0, dpr = 1
    draw.current = dt => {
      if (!w || !h) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.save()
      latest.current(ctx, w, h, dt)
      ctx.restore()
    }
    const measure = () => {
      const rect = element.getBoundingClientRect()
      w = rect.width
      h = rect.height
      dpr = Math.min(devicePixelRatio || 1, 2)
      element.width = Math.round(w * dpr)
      element.height = Math.round(h * dpr)
      draw.current(0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => { observer.disconnect(); draw.current = () => {} }
  }, [])
  useEffect(() => {
    if (!animated || !canvas.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [animated])
  useFrame(dt => draw.current(dt), animated && visible)
  return <canvas ref={canvas} aria-label={label} role={pointer ? undefined : 'img'} tabIndex={tabIndex} onKeyDown={onKeyDown}
    onPointerDown={pointer} onPointerMove={pointer} />
}

export function Range({ label, value, min, max, step, unit = '', onChange, disabled }: {
  label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (n: number) => void; disabled?: boolean
}) {
  return <label className="range"><span>{label}<span className="range-value" aria-hidden="true">{value}{unit}</span></span>
    <input type="range" aria-label={label} aria-valuetext={value + unit} min={min} max={max} step={step} value={value} disabled={disabled} onChange={e => onChange(e.target.valueAsNumber)} />
  </label>
}

export function Switch({ label, value, onChange }: {label: string; value: boolean; onChange: (value: boolean) => void}) {
  return <label className="switch"><span>{label}</span><input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} /></label>
}

export function Stage({ children, controls, status, running, toggle, reset, step }: {
  children: ReactNode; controls: ReactNode; status: ReactNode; running?: boolean; toggle?: () => void; reset: () => void; step?: () => void;
}) {
  return <section className="experiment" aria-label="交互实验">
    <div className="stage"><div className="stage-top mono"><span><i /> LIVE EXPERIMENT</span><span>{status}</span></div>
      <div className="stage-display">{children}</div>
      <div className="transport">
        {toggle && <button onClick={toggle}>{running ? <Pause size={15}/> : <Play size={15}/>} {running ? '暂停' : '播放'}</button>}
        {step && <button onClick={step}><SkipForward size={15}/> 单步</button>}
        <button onClick={reset}><RotateCcw size={15}/> 重置</button>
      </div>
    </div>
    <aside className="control-panel"><p className="mono eyebrow">CONTROL PANEL</p><h2>实验参数</h2>{controls}</aside>
  </section>
}

export function grid(ctx: CanvasRenderingContext2D, w: number, h: number, spacing = 28) {
  ctx.beginPath()
  for (let x = w / 2 % spacing; x < w; x += spacing) { ctx.moveTo(x, 0); ctx.lineTo(x, h) }
  for (let y = h / 2 % spacing; y < h; y += spacing) { ctx.moveTo(0, y); ctx.lineTo(w, y) }
  ctx.lineWidth = 1
  ctx.strokeStyle = '#ffffff0c'
  ctx.stroke()
}
