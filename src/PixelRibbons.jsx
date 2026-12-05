import {useEffect, useRef} from 'react'
import trace from './inspo4-pixels.json'

const {cell, pixels} = trace
const palette = ['', '#123dff', '#090a0f']

function noise(x, y) {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return value - Math.floor(value)
}

const fixed = []
const refreshing = []
let topEdge = Infinity
let bottomEdge = 0
let rightEdge = 0
for (const [x, y, color] of pixels) {
  if (!color) continue
  topEdge = Math.min(topEdge, y)
  bottomEdge = Math.max(bottomEdge, y + cell - 1)
  rightEdge = Math.max(rightEdge, x + cell - 1)
  if (color === 1 && noise(x, y) < .20) {
    const tilePhase = noise(Math.floor(x / 24), Math.floor(y / 24))
    refreshing.push({x, y, phase: tilePhase + noise(y + 1, x) * .15, period: 2600 + 1000 * tilePhase})
  } else {
    fixed.push({x, y, color})
  }
}

export default function PixelRibbons() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas.getContext('2d')
    const base = document.createElement('canvas')
    const baseContext = base.getContext('2d')
    if (!context || !baseContext) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let frame = 0
    let scaleX = 1
    let scaleY = 1
    let lastPaint = 0

    function draw(time) {
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(base, 0, 0)
      context.save()
      context.setTransform(scaleX, 0, 0, scaleY, 0, -topEdge * scaleY)
      context.fillStyle = palette[1]
      for (const {x, y, phase, period} of refreshing) {
        const cycle = time === undefined ? 1 : (time / period + phase) % 1
        const dip = cycle < .32 ? Math.sin(Math.PI * cycle / .32) ** 2 : 0
        context.globalAlpha = 1 - dip
        context.fillRect(x, y, cell - 1, cell - 1)
      }
      context.restore()
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = base.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = base.height = Math.round(canvas.clientHeight * ratio)
      if (!canvas.width || !canvas.height) return
      scaleX = canvas.width / rightEdge
      scaleY = canvas.height / (bottomEdge - topEdge)
      baseContext.setTransform(scaleX, 0, 0, scaleY, 0, -topEdge * scaleY)
      for (const {x, y, color} of fixed) {
        baseContext.fillStyle = palette[color]
        baseContext.fillRect(x, y, cell - 1, cell - 1)
      }
      draw()
    }

    function animate(time) {
      if (time - lastPaint >= 32 && canvas.width && canvas.height) {
        draw(time)
        lastPaint = time
      }
      frame = requestAnimationFrame(animate)
    }

    function syncMotion() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !reducedMotion.matches) {
        frame = requestAnimationFrame(animate)
      } else if (canvas.width && canvas.height) {
        draw()
      }
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncMotion()
    })
    visibilityObserver.observe(canvas)
    document.addEventListener('visibilitychange', syncMotion)
    reducedMotion.addEventListener('change', syncMotion)
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', syncMotion)
      reducedMotion.removeEventListener('change', syncMotion)
    }
  }, [])

  return <canvas ref={ref} className="pixel-ribbons" aria-label="Pixelated curved ribbons in black, blue and white, recreated from the supplied geometric print" role="img"/>
}
