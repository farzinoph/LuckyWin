import { useEffect, useRef } from 'react'

const COLORS = { orange: '#ff4f00', ink: '#171717', line: '#dedede', pale: '#fff4ef', white: '#ffffff' }

function drawWheel(ctx, t) {
  ctx.save()
  ctx.translate(150, 150)
  ctx.rotate(t * Math.PI * 2)
  for (let i = 0; i < 8; i++) {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, 96, i * Math.PI / 4, (i + 1) * Math.PI / 4)
    ctx.closePath()
    ctx.fillStyle = i % 2 ? COLORS.pale : COLORS.white
    ctx.fill()
    ctx.strokeStyle = COLORS.line
    ctx.lineWidth = 1
    ctx.stroke()
  }
  ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2); ctx.strokeStyle = COLORS.orange; ctx.lineWidth = 5; ctx.stroke()
  ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fillStyle = COLORS.orange; ctx.fill()
  ctx.restore()
}

function drawTicket(ctx, t) {
  ctx.save(); ctx.translate(150, 150); ctx.rotate(Math.sin(t * Math.PI) * -.16)
  ctx.fillStyle = COLORS.pale; ctx.strokeStyle = COLORS.orange; ctx.lineWidth = 3
  ctx.beginPath(); ctx.roundRect(-100, -58, 200, 116, 18); ctx.fill(); ctx.stroke()
  ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(40, -48); ctx.lineTo(40, 48); ctx.stroke(); ctx.setLineDash([])
  ctx.fillStyle = COLORS.ink; ctx.font = '700 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('شانس مانس', -30, 7)
  ctx.restore()
}

function drawCards(ctx, t) {
  ctx.save(); ctx.translate(150, 150)
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.translate((i - 1) * 42, (i - 1) * -12); ctx.rotate((i - 1) * -.12 + Math.sin(t * Math.PI) * .03)
    ctx.fillStyle = i === 1 ? COLORS.pale : COLORS.white; ctx.strokeStyle = i === 1 ? COLORS.orange : COLORS.line; ctx.lineWidth = 2
    ctx.beginPath(); ctx.roundRect(-38, -58, 76, 116, 10); ctx.fill(); ctx.stroke()
    ctx.fillStyle = COLORS.orange; ctx.fillRect(-18, -30, 36, 5); ctx.fillRect(-18, -16, 26, 4)
    ctx.restore()
  }
  ctx.restore()
}

function drawMessage(ctx, t, contact = false) {
  ctx.save(); ctx.translate(150, 150)
  ctx.fillStyle = COLORS.white; ctx.strokeStyle = COLORS.orange; ctx.lineWidth = 3
  ctx.beginPath(); ctx.roundRect(-90, -62, 180, 124, 22); ctx.fill(); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(-90, 34); ctx.lineTo(-110, 58); ctx.lineTo(-55, 53); ctx.fill(); ctx.stroke()
  ctx.fillStyle = COLORS.orange
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-32 + i * 32, 0, 5 + Math.sin(t * Math.PI + i) * 1.5, 0, Math.PI * 2); ctx.fill() }
  if (contact) { ctx.beginPath(); ctx.arc(66, -41, 12, 0, Math.PI * 2); ctx.fill() }
  ctx.restore()
}

function drawEnvelope(ctx, t) {
  ctx.save(); ctx.translate(150, 150 + Math.sin(t * Math.PI) * -6)
  ctx.fillStyle = COLORS.white; ctx.strokeStyle = COLORS.orange; ctx.lineWidth = 4
  ctx.beginPath(); ctx.roundRect(-94, -62, 188, 124, 14); ctx.fill(); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(-90, -55); ctx.lineTo(0, 12); ctx.lineTo(90, -55); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(-90, 55); ctx.lineTo(-22, 0); ctx.moveTo(90, 55); ctx.lineTo(22, 0); ctx.stroke()
  ctx.restore()
}

export default function ScrollSequence() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: true })
    const scroller = document.querySelector('.lucky-home')
    if (!canvas || !ctx || !scroller) return
    let frame = 0
    let progress = 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const render = () => {
      frame = 0
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = 300
      const height = 300
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr; canvas.height = height * dpr
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      // Five scenes need four transitions; progress 1 must land on scene 4 at t=0.
      const p = progress * 4
      const scene = Math.min(4, Math.floor(p))
      const t = p - scene
      const draw = (index, amount) => {
        ctx.globalAlpha = Math.min(1, amount) * .92
        if (index === 0) drawWheel(ctx, reduced ? 0 : progress * 1.5)
        if (index === 1) drawTicket(ctx, t)
        if (index === 2) drawCards(ctx, t)
        if (index === 3) drawMessage(ctx, t)
        if (index === 4) drawEnvelope(ctx, t)
      }
      draw(scene, 1 - t)
      if (scene < 4) draw(scene + 1, t)
      ctx.globalAlpha = 1
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(render) }
    const update = () => {
      const max = scroller.scrollHeight - scroller.clientHeight
      progress = max > 0 ? Math.max(0, Math.min(1, scroller.scrollTop / max)) : 0
      schedule()
    }
    scroller.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    update()
    return () => { scroller.removeEventListener('scroll', update); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame) }
  }, [])

  return <canvas ref={canvasRef} className="scroll-sequence" width="300" height="300" aria-hidden="true" />
}
