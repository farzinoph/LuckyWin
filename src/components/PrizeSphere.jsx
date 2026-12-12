import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchRafflesWithCounts } from '../lib/raffles'

const GA = Math.PI * (3 - Math.sqrt(5))
const CARD_COUNT = 14

function fibonacciPoints(n) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = i * GA
    const x = Math.cos(theta) * rad
    const z = Math.sin(theta) * rad
    const lat = (Math.asin(y) * 180) / Math.PI
    const lon = (Math.atan2(x, z) * 180) / Math.PI
    pts.push({ x, y, z, lat, lon })
  }
  return pts
}

const points = fibonacciPoints(CARD_COUNT)

export default function PrizeSphere({ dollyRef }) {
  const navigate = useNavigate()
  const worldRef = useRef(null)
  const headlineRef = useRef(null)
  const cardRefs = useRef([])
  const internalDolly = useRef(0)
  const dolly = dollyRef || internalDolly
  const [items, setItems] = useState([])

  const state = useRef({
    tilt: -6,
    spin: 0,
    dragX: 0,
    dragY: 0,
    velX: 0,
    velY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
    downIdx: null,
    R: 150,
    camZ: 0,
  })

  // جایزه‌ها رو از دیتابیس می‌گیریم و برای پر شدن کره تکرارشون می‌کنیم
  useEffect(() => {
    let alive = true
    fetchRafflesWithCounts()
      .then((list) => {
        if (!alive || !list.length) return
        setItems(
          Array.from({ length: CARD_COUNT }, (_, i) => list[i % list.length]),
        )
      })
      .catch((err) => console.error(err))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const layout = () => {
      const w = window.innerWidth
      const wr = w <= 640 ? 0.42 : 0.3
      state.current.R = Math.max(100, Math.min(190, w * wr))
      const R = state.current.R
      points.forEach((p, i) => {
        const el = cardRefs.current[i]
        if (!el) return
        el.style.transform = `translate3d(${p.x * R}px, ${-p.y * R}px, ${p.z * R}px) rotateY(${p.lon}deg) rotateX(${p.lat}deg)`
      })
    }

    layout()
    window.addEventListener('resize', layout)

    let raf
    const tick = () => {
      const s = state.current

      if (!s.dragging) {
        s.dragX += s.velX + 0.045
        s.dragY += s.velY
        s.velX *= 0.94
        s.velY *= 0.94
        if (Math.abs(s.velX) < 0.002) s.velX = 0
        if (Math.abs(s.velY) < 0.002) s.velY = 0
      }
      s.dragY = Math.max(-30 - s.tilt, Math.min(30 - s.tilt, s.dragY))

      // دوربین با اسکرول به سمت کره نزدیک می‌شه
      const p = dolly.current
      const camZTarget = p * Math.min(120, s.R * 0.55)
      s.camZ += (camZTarget - s.camZ) * 0.08

      const sx = s.tilt + s.dragY
      const sy = s.spin + s.dragX

      if (worldRef.current) {
        worldRef.current.style.transform = `translateZ(${s.camZ}px) rotateY(${sy}deg) rotateX(${sx}deg)`
      }
      if (headlineRef.current) {
        headlineRef.current.style.transform = `rotateX(${-sx}deg) rotateY(${-sy}deg) translateZ(${s.R * 0.62}px)`
        headlineRef.current.style.opacity = String(Math.max(0, 1 - p * 0.7))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('resize', layout)
      cancelAnimationFrame(raf)
    }
  }, [items, dolly])

  const onPointerDown = (e) => {
    const s = state.current
    s.dragging = true
    s.moved = 0
    s.lastX = e.clientX
    s.lastY = e.clientY
    // کارتی که زیر ماوس بوده رو قبل از setPointerCapture یادمون نگه می‌داریم
    const card = e.target.closest('[data-idx]')
    s.downIdx = card ? Number(card.dataset.idx) : null
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    const s = state.current
    if (!s.dragging) return
    const dx = e.clientX - s.lastX
    const dy = e.clientY - s.lastY
    s.lastX = e.clientX
    s.lastY = e.clientY
    s.moved += Math.abs(dx) + Math.abs(dy)
    s.dragX += dx * 0.18
    s.dragY -= dy * 0.18
    s.velX = dx * 0.18
    s.velY = -dy * 0.18
  }

  const onPointerUp = () => {
    const s = state.current
    const wasClick = s.dragging && s.moved < 8
    s.dragging = false
    if (wasClick && s.downIdx !== null && items[s.downIdx]) {
      navigate(`/raffle/${items[s.downIdx].id}`)
    }
    s.downIdx = null
  }

  const onPointerCancel = () => {
    state.current.dragging = false
    state.current.downIdx = null
  }

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      className="relative w-full h-full touch-none select-none"
      style={{ perspective: 1000 }}
    >
      <div
        ref={worldRef}
        className="absolute top-1/2 left-1/2"
        style={{ width: 0, height: 0, transformStyle: 'preserve-3d', willChange: 'transform' }}
      >
        {items.map((it, i) => (
          <div
            key={i}
            data-idx={i}
            ref={(el) => (cardRefs.current[i] = el)}
            className="absolute cursor-pointer overflow-hidden rounded-2xl bg-white/95 shadow-xl"
            style={{
              width: 76,
              height: 76,
              marginLeft: -38,
              marginTop: -38,
              transformStyle: 'preserve-3d',
            }}
          >
            {it.image_url ? (
              <img
                src={it.image_url}
                alt={it.title}
                draggable={false}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <span className="text-2xl leading-none">{it.emoji}</span>
                <span className="mt-1 px-1 text-center text-[9px] font-bold leading-tight text-brand-700">
                  {it.title}
                </span>
              </div>
            )}
          </div>
        ))}

        <div
          ref={headlineRef}
          className="absolute top-0 left-0 pointer-events-none"
          style={{
            width: 'clamp(200px, 48vw, 300px)',
            marginLeft: 'calc(clamp(200px, 48vw, 300px) / -2)',
          }}
        >
          <div
            className="absolute top-0 left-0 w-full text-center"
            style={{ transform: 'translateY(-50%)' }}
          >
            <h2
              className="font-extrabold text-white leading-snug"
              style={{
                fontSize: 'clamp(1.1rem, 3.2vw, 1.7rem)',
                textShadow: '0 2px 20px rgba(0,0,0,.5)',
              }}
            >
              یک جایزه، یک برنده
            </h2>
          </div>
        </div>
      </div>
    </div>
  )
}