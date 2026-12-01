'use client'

import { useEffect, useRef } from 'react'

const N = 18
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const
type Dir = keyof typeof DIRS
const KEYS: Record<string, Dir> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
}
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' }
const BEST_KEY = 'jk-snake-best'

/**
 * snake.exe — plays itself (breadth-first search to the food) until a visitor takes over.
 * The board is plain DOM cells updated in place; React renders it once.
 */
export function Snake() {
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const scoreEl = useRef<HTMLSpanElement>(null)
  const bestEl = useRef<HTMLSpanElement>(null)
  const modeEl = useRef<HTMLSpanElement>(null)
  const hintEl = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const board = root.current
    const cellsHost = grid.current
    if (!board || !cellsHost) return
    const cells = Array.from(cellsHost.children) as HTMLElement[]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let snake: number[] = []
    let dir: Dir = 'right'
    const queue: Dir[] = []
    let food = -1
    let mode: 'auto' | 'play' | 'over' = 'auto'
    let score = 0
    let best = 0
    try {
      best = Number(localStorage.getItem(BEST_KEY)) || 0
    } catch {}
    let timer = 0
    let visible = false

    const xy = (i: number) => [i % N, Math.floor(i / N)] as const
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x)
    const move = (i: number, d: Dir) => {
      const [x, y] = xy(i)
      return at(x + DIRS[d][0], y + DIRS[d][1])
    }

    const setText = () => {
      if (scoreEl.current) scoreEl.current.textContent = String(score)
      if (bestEl.current) bestEl.current.textContent = String(best)
      if (modeEl.current) modeEl.current.textContent = mode === 'auto' ? 'Autopilot' : mode === 'play' ? 'Your turn' : 'Crashed'
      if (hintEl.current) {
        hintEl.current.textContent =
          mode === 'auto' ? 'Click the grid to take over' : mode === 'play' ? 'Arrows or WASD to steer · Esc hands back' : 'Press Enter for another run'
      }
      board.dataset.mode = mode
      board.dataset.cursor = mode === 'play' ? '' : 'Play'
    }

    const paint = () => {
      for (const c of cells) c.className = 'snake__cell'
      snake.forEach((i, k) => cells[i]?.classList.add(k === 0 ? 'is-head' : 'is-body'))
      if (food >= 0) cells[food]?.classList.add('is-food')
    }

    const placeFood = () => {
      const taken = new Set(snake)
      const free: number[] = []
      for (let i = 0; i < N * N; i++) if (!taken.has(i)) free.push(i)
      food = free[Math.floor(Math.random() * free.length)] ?? -1
    }

    const reset = () => {
      const y = Math.floor(N / 2)
      snake = [at(6, y), at(5, y), at(4, y)]
      dir = 'right'
      queue.length = 0
      score = 0
      placeFood()
      paint()
      setText()
    }

    // Shortest path to the food that avoids the body; if none, the move that keeps most room.
    const autopilot = (): Dir => {
      const body = new Set(snake.slice(0, -1))
      const head = snake[0]
      const prev = new Map<number, number>([[head, -1]])
      const q = [head]
      while (q.length) {
        const cur = q.shift()!
        if (cur === food) break
        for (const d of Object.keys(DIRS) as Dir[]) {
          const n = move(cur, d)
          if (n < 0 || body.has(n) || prev.has(n)) continue
          prev.set(n, cur)
          q.push(n)
        }
      }
      if (prev.has(food)) {
        let step = food
        while (prev.get(step) !== head) step = prev.get(step)!
        return (Object.keys(DIRS) as Dir[]).find((d) => move(head, d) === step)!
      }
      let bestDir: Dir = dir
      let bestRoom = -1
      for (const d of Object.keys(DIRS) as Dir[]) {
        const n = move(head, d)
        if (n < 0 || body.has(n)) continue
        const seen = new Set([n])
        const stack = [n]
        while (stack.length && seen.size < 200) {
          const c = stack.pop()!
          for (const dd of Object.keys(DIRS) as Dir[]) {
            const m = move(c, dd)
            if (m >= 0 && !body.has(m) && !seen.has(m)) {
              seen.add(m)
              stack.push(m)
            }
          }
        }
        if (seen.size > bestRoom) {
          bestRoom = seen.size
          bestDir = d
        }
      }
      return bestDir
    }

    const gameOver = () => {
      mode = 'over'
      board.classList.add('is-crash')
      window.setTimeout(() => board.classList.remove('is-crash'), 420)
      setText()
      schedule()
    }

    const tick = () => {
      if (mode === 'over') return
      if (mode === 'auto') dir = autopilot()
      else {
        const next = queue.shift()
        if (next && next !== OPPOSITE[dir]) dir = next
      }
      const head = move(snake[0], dir)
      const willEat = head === food
      const body = willEat ? snake : snake.slice(0, -1)
      if (head < 0 || body.includes(head)) {
        if (mode === 'play') return gameOver()
        return reset()
      }
      const tail = snake[snake.length - 1]
      snake.unshift(head)
      if (willEat) {
        if (mode === 'play') {
          score++
          if (score > best) {
            best = score
            try {
              localStorage.setItem(BEST_KEY, String(best))
            } catch {}
          }
          setText()
        }
        placeFood()
        if (food >= 0) cells[food].classList.add('is-food')
        cells[head].classList.remove('is-food')
      } else {
        snake.pop()
        cells[tail].className = 'snake__cell'
      }
      cells[snake[1]].classList.replace('is-head', 'is-body')
      cells[head].classList.add('is-head')
    }

    function schedule() {
      window.clearInterval(timer)
      timer = 0
      const running = mode === 'play' || (mode === 'auto' && visible && !reduce)
      if (running) timer = window.setInterval(tick, mode === 'play' ? 92 : 125)
    }

    const play = () => {
      if (mode !== 'play') {
        reset()
        mode = 'play'
        setText()
        schedule()
      }
      board.focus({ preventScroll: true })
    }
    const stop = () => {
      mode = 'auto'
      reset()
      schedule()
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mode !== 'auto') {
        e.preventDefault()
        return stop()
      }
      if ((e.key === 'Enter' || e.key === ' ') && mode !== 'play') {
        e.preventDefault()
        return play()
      }
      const d = KEYS[e.key]
      if (!d) return
      e.preventDefault()
      if (mode !== 'play') play()
      const last = queue[queue.length - 1] ?? dir
      if (d !== last && d !== OPPOSITE[last] && queue.length < 3) queue.push(d)
    }
    let sx = 0
    let sy = 0
    const onDown = (e: PointerEvent) => {
      sx = e.clientX
      sy = e.clientY
    }
    const onUp = (e: PointerEvent) => {
      const dx = e.clientX - sx
      const dy = e.clientY - sy
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
        if (mode !== 'play') play()
        return
      }
      const d: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'
      if (mode !== 'play') play()
      const last = queue[queue.length - 1] ?? dir
      if (d !== OPPOSITE[last] && queue.length < 3) queue.push(d)
    }
    const onBlur = () => {
      if (mode === 'over') stop()
    }
    const onSummon = () => {
      board.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
      play()
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (!visible && mode === 'play') {
        mode = 'auto'
        reset()
      }
      schedule()
    })
    io.observe(board)

    board.addEventListener('keydown', onKey)
    board.addEventListener('pointerdown', onDown)
    board.addEventListener('pointerup', onUp)
    board.addEventListener('blur', onBlur)
    window.addEventListener('jk:snake', onSummon)
    reset()
    return () => {
      window.clearInterval(timer)
      io.disconnect()
      board.removeEventListener('keydown', onKey)
      board.removeEventListener('pointerdown', onDown)
      board.removeEventListener('pointerup', onUp)
      board.removeEventListener('blur', onBlur)
      window.removeEventListener('jk:snake', onSummon)
    }
  }, [])

  return (
    <div className="win snake">
      <div className="win__bar">
        <span>Grid 18 × 18</span>
        <span>
          Eaten <span ref={scoreEl}>0</span> · record <span ref={bestEl}>0</span>
        </span>
        <span ref={modeEl} className="snake__mode">
          Autopilot
        </span>
      </div>
      <div
        ref={root}
        className="snake__board"
        tabIndex={0}
        role="application"
        aria-label="Snake game. Press Enter to play; arrow keys or WASD to steer; Escape to stop."
        data-mode="auto"
        data-cursor="Play"
      >
        <div ref={grid} className="snake__grid" style={{ '--n': N } as React.CSSProperties}>
          {Array.from({ length: N * N }, (_, i) => (
            <span key={i} className="snake__cell" />
          ))}
        </div>
      </div>
      <span ref={hintEl} className="snake__hint">
        Click the grid to take over
      </span>
    </div>
  )
}
