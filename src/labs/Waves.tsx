import { useEffect, useRef, useState } from 'react'
import { useQuiet } from '../motion'
import { harmonics, sampleWave, type Wave } from './math'
import { Canvas, grid, Range, Stage, type Painter } from './ui'

const defaults = { wave: 'square' as Wave, count: 5, amplitude: 1, frequency: .6, phase: 0 }
const tau = Math.PI * 2

export default function Waves() {
  const quiet = useQuiet()
  const [running, setRunning] = useState(!quiet)
  const [config, setConfig] = useState(defaults)
  const time = useRef(0)
  useEffect(() => { if (quiet) setRunning(false) }, [quiet])
  const terms = harmonics(config.wave, config.count, config.amplitude)
  const paint: Painter = (ctx, w, h, dt) => {
    if (running) time.current = (time.current + dt * config.frequency * tau) % tau
    const phase = time.current + config.phase * Math.PI / 180
    const origin = h * .32
    const base = w * .1
    const start = w * .37
    const end = w * .95
    const size = Math.min(w * .114, h * .084)
    grid(ctx, w, h)
    let x = start - w * .165, y = origin
    ctx.font = (w > 480 ? 11 : 9) + 'px monospace'
    ctx.fillStyle = '#a7bdc7'
    ctx.fillText('旋转圆', base, 31)
    ctx.fillText('合成波形', start, 31)
    ctx.strokeStyle = '#7ce4ed5a'
    ctx.beginPath()
    ctx.moveTo(start, origin)
    ctx.lineTo(end, origin)
    ctx.stroke()
    for (const {n, amplitude} of terms) {
      const radius = amplitude * size
      ctx.strokeStyle = '#6dd8e755'
      ctx.beginPath()
      ctx.arc(x, y, Math.abs(radius), 0, tau)
      ctx.stroke()
      const nx = x + radius * Math.cos(n * phase)
      const ny = y - radius * Math.sin(n * phase)
      ctx.strokeStyle = '#7ce4ed'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(nx, ny)
      ctx.stroke()
      x = nx
      y = ny
    }
    ctx.setLineDash([3, 4])
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(start, y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.beginPath()
    for (let i = 0; i <= 520; i++) {
      const px = start + (end - start) * i / 520
      const py = origin - sampleWave(terms, phase - 2 * tau * i / 520) * size
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.lineWidth = 1.7
    ctx.stroke()
    const floor = h * .88
    ctx.fillText('频谱 / |Aₙ|', base, h * .6)
    ctx.strokeStyle = '#7ce4ed55'
    ctx.beginPath()
    ctx.moveTo(base, floor)
    ctx.lineTo(end, floor)
    ctx.stroke()
    const maximum = terms.at(-1)!.n
    const spacing = (end - base) / (maximum + 1)
    for (const {n, amplitude} of terms) {
      const px = base + spacing * (n - .5)
      const bar = Math.abs(amplitude) * h * .073
      ctx.fillStyle = '#7ce4ed'
      ctx.fillRect(px, floor - bar, Math.min(spacing * .55, 18), bar)
      if (spacing > 10 && (maximum < 14 || n % 4 === 1)) ctx.fillText(String(n), px, floor + 15)
    }
    ctx.fillStyle = '#a7bdc7'
    ctx.fillText('n', end - 8, floor + 15)
  }
  return <Stage status={terms.length + ' 项 · ' + config.frequency + ' Hz'} running={running} toggle={() => setRunning(!running)}
    reset={() => {setConfig(defaults); time.current = 0; setRunning(!quiet)}} controls={<>
      <label className="select-label">目标波形<select value={config.wave} onChange={e => setConfig({...config, wave: e.target.value as Wave})}>
        <option value="square">方波</option><option value="triangle">三角波</option><option value="saw">锯齿波</option><option value="sine">正弦波</option>
      </select></label>
      <Range label="谐波项数" min={1} max={12} step={1} value={config.wave === 'sine' ? 1 : config.count} disabled={config.wave === 'sine'} onChange={count => setConfig({...config, count})}/>
      <Range label="基频" min={.1} max={3} step={.1} value={config.frequency} unit=" Hz" onChange={frequency => setConfig({...config, frequency})}/>
      <Range label="振幅缩放" min={.1} max={2} step={.05} value={config.amplitude} onChange={amplitude => setConfig({...config, amplitude})}/>
      <Range label="相位" min={0} max={360} step={1} value={config.phase} unit="°" onChange={phase => setConfig({...config, phase})}/>
      <p className="helper">上方显示两个基频周期。底部横轴 n 为相对基频的谐波次数。</p>
    </>}><Canvas label="旋转圆、合成波形与幅值频谱" animated={running} paint={paint}/></Stage>
}
