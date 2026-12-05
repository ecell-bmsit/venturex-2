import {useEffect, useRef} from 'react'
import artwork from './tentacle-dots.json'

const {width, height, points} = artwork
const duration = 4600
const dotRadius = 1.65
const rightEdge = Math.max(...points.map(([x]) => x)) + dotRadius
const topEdge = Math.min(...points.map(([, y]) => y)) - dotRadius
const bottomEdge = Math.max(...points.map(([, y]) => y)) + dotRadius

function scatter(index, seed) {
  const value = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453
  return value - Math.floor(value)
}

// Trace the two left branches into the bottom bend and up the right side.
const sharedBend = [[.29, .88], [.45, .94], [.61, .73], [.74, .48], [.89, .25], [1, .19]]
const routes = [
  [[-.06, .19], [.10, .20], [.22, .34], [.26, .56], ...sharedBend],
  [[-.06, .86], [.08, .80], [.16, .65], [.23, .69], ...sharedBend],
].map((anchors) => anchors.slice(0, -1).flatMap((a, index) => {
  const b = anchors[index + 1]
  const before = anchors[Math.max(0, index - 1)]
  const after = anchors[Math.min(anchors.length - 1, index + 2)]
  return Array.from({length: 16}, (_, step) => {
    const t = step / 16
    return a.map((value, axis) => {
      const next = b[axis]
      const tangent = (next - before[axis]) / 2
      const nextTangent = (after[axis] - value) / 2
      return value + t * (tangent + t * (3 * (next - value) - 2 * tangent - nextTangent
        + t * (2 * (value - next) + tangent + nextTangent)))
    })
  })
}).map(([x, y]) => [x * width, y * height]))

const particles = points.map(([x, y], index) => {
  const upperStream = y < height * .51
  const route = routes[upperStream ? 0 : 1]
  let end = 1
  let bestDistance = Infinity
  for (let step = 1; step < route.length; step++) {
    const [px, py] = route[step]
    const distance = (px - x) ** 2 + (py - y) ** 2
    if (distance < bestDistance) {
      end = step
      bestDistance = distance
    }
  }
  const [endX, endY] = route[end]
  const spread = (scatter(index, 1) - .5) * height * .13
  const streamPhase = upperStream ? 0 : 170
  const launch = scatter(index, 4)
  const burst = launch < .12 ? 0 : launch < .62 ? 1 : launch < .89 ? 2 : 3
  let length = 0
  const path = []
  for (let step = 0; step <= end; step++) {
    const [ax, ay] = route[step]
    const settle = (step / end) ** 4
    const px = ax + (x - endX) * settle
    const py = ay + (y - endY) * settle + spread * (1 - settle)
    if (step > 0) {
      const previous = path[step - 1]
      const segment = Math.hypot(px - previous.x, py - previous.y)
      const incoming = path[step - 2]
      let corner = 0
      if (incoming && segment) {
        const dx = previous.x - incoming.x
        const dy = previous.y - incoming.y
        const incomingLength = Math.hypot(dx, dy)
        if (incomingLength) {
          const alignment = (dx * (px - previous.x) + dy * (py - previous.y)) / (incomingLength * segment)
          corner = Math.sqrt(Math.max(0, 1 - alignment))
        }
      }
      length += segment * (1 + 2.4 * corner)
    }
    path.push({x: px, y: py, length})
  }
  return {
    path,
    length,
    delay: 100 + streamPhase + [0, 330, 710, 1210][burst]
      + 220 * scatter(index, 3) + 240 * end / route.length,
    speed: 310 + 110 * scatter(index, 2),
    drift: (scatter(index, 6) - .5) * 9,
    depth: .45 + .45 * scatter(index, 5),
    x,
    y,
    refreshPhase: scatter(index, 8) < .20
      ? scatter(Math.floor(x / 24), Math.floor(y / 24) + 1) + scatter(index, 9) * .15
      : null,
  }
})

function samplePath(path, distance) {
  let left = 0
  let right = path.length - 1
  while (right - left > 1) {
    const middle = (left + right) >> 1
    if (path[middle].length < distance) left = middle
    else right = middle
  }
  const a = path[left]
  const b = path[right]
  const fraction = (distance - a.length) / (b.length - a.length || 1)
  return [a.x + (b.x - a.x) * fraction, a.y + (b.y - a.y) * fraction]
}

export default function AsciiTentacles() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let scaleX = 1
    let scaleY = 1
    let progress = reducedMotion.matches ? 1 : 0
    let settledTime = 0
    let frame = 0
    let lastTime
    let visible = false
    const steadyDots = new Path2D()
    const refreshingDots = particles.filter((dot) => {
      if (dot.refreshPhase !== null) return true
      steadyDots.moveTo(dot.x + dotRadius, dot.y)
      steadyDots.arc(dot.x, dot.y, dotRadius, 0, Math.PI * 2)
      return false
    })

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!scaleX || !scaleY) return
      ctx.save()
      ctx.scale(scaleX, scaleY)
      ctx.translate(0, -topEdge)
      ctx.fillStyle = '#0928c8'
      if (progress === 1) {
        ctx.fill(steadyDots)
        const refresh = visible && !document.hidden && !reducedMotion.matches
        const blend = refresh ? Math.max(0, Math.min(1, (settledTime - 650) / 500)) : 0
        for (const {x, y, refreshPhase} of refreshingDots) {
          const cycle = (settledTime / 3600 + refreshPhase) % 1
          const fade = cycle < .32 ? Math.sin(Math.PI * cycle / .32) ** 2 : 0
          ctx.globalAlpha = 1 - blend * fade
          ctx.beginPath()
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
        return
      }
      ctx.beginPath()
      for (const dot of particles) {
        const elapsed = progress * duration - dot.delay
        if (elapsed <= 0) continue
        const travelTime = Math.min(duration - dot.delay, 1000 * dot.length / dot.speed + 290)
        const local = Math.min(1, elapsed / travelTime)
        // Ramp into the current, cruise, then ease into the final position.
        const launch = Math.min(local, .16)
        const brake = Math.max(0, local - .68)
        const travel = (launch ** 2 / .32 + Math.max(0, local - .16) - brake ** 2 / .64) / .76
        const [x, pathY] = samplePath(dot.path, dot.length * Math.min(1, travel))
        const y = pathY + dot.drift * Math.sin(local * Math.PI) ** 2 * Math.sin(local * Math.PI * 3)
        const radius = dotRadius * (dot.depth + (1 - dot.depth) * travel)
        ctx.moveTo(x + radius, y)
        ctx.arc(x, y, radius, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.restore()
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      scaleX = canvas.width / rightEdge
      scaleY = canvas.height / (bottomEdge - topEdge)
      draw()
    }

    function animate(time) {
      frame = 0
      const delta = Math.min(50, time - (lastTime ?? time))
      if (progress < 1) progress = Math.min(1, progress + delta / duration)
      else settledTime += delta
      lastTime = time
      draw()
      frame = requestAnimationFrame(animate)
    }

    function syncMotion() {
      cancelAnimationFrame(frame)
      frame = 0
      lastTime = undefined
      if (reducedMotion.matches) {
        progress = 1
        draw()
      }
      if (visible && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(animate)
      else if (progress === 1) draw()
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncMotion()
    })
    visibilityObserver.observe(canvas)
    reducedMotion.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      reducedMotion.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
    }
  }, [])

  return <canvas ref={ref} className="ascii-tentacles" style={{aspectRatio: `${width}/${height}`}} role="img" aria-label="Blue dotted curling forms"/>
}
