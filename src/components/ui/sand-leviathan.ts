// A sand leviathan that surfaces from the ridgeline footer. It is rasterised on
// the footer's own grid, so it shares the Bayer dither and palette of the dunes.
//
// One pass: a hump travels under the sand, the worm breaks the surface, arches
// over and dives back in, and the sand it threw up settles.

const SIGN_MS = 2600
const BREACH_MS = 7200
const SETTLE_MS = 1400
export const LEVIATHAN_PASS_MS = SIGN_MS + BREACH_MS + SETTLE_MS

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const hash = (n: number) => {
  let h = Math.imul(n | 0, 374761393) + 668265263
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export type Leviathan = {
  /** Tone per cell, or -1 where the creature and its sand are not. */
  tone: Float32Array
  /** Draws the pass at `ms` into `tone`. `still` freezes it mid-arch for reduced motion. */
  draw: (ms: number, still: boolean) => void
  /** How far the sand is pushed up at column `x`, in cells, while it approaches. */
  hump: (x: number, ms: number) => number
}

/**
 * `ground` is the crest row of the ridge the worm lives behind, per column.
 * `at` is where it breaks the surface and `dir` which way it arches.
 */
export function createLeviathan(
  cols: number,
  rows: number,
  ground: (x: number) => number,
  at: number,
  dir: 1 | -1,
  darkPaper: boolean,
  scale = 1,
  ridden = false,
): Leviathan {
  const tone = new Float32Array(cols * rows).fill(-1)
  const radius = Math.max(3, Math.min(rows * 0.105, cols * 0.04) * scale)
  const span = Math.min(cols * 0.42, rows * 1.25) * (0.55 + 0.45 * scale)
  const x0 = Math.max(radius * 2, Math.min(cols - radius * 2, at))
  const x1 = Math.max(radius * 2, Math.min(cols - radius * 2, x0 + dir * span))
  const g0 = ground(Math.round(x0))
  const g1 = ground(Math.round(x1))
  // On a narrow grid the rider is drawn larger against the worm, or it reads as a speck.
  const narrow = cols < 260
  const tall = Math.max(narrow ? 22 : 12, radius * (narrow ? 2.7 : 1.95))
  // A ridden worm stays lower, leaving sky for whoever is standing on it.
  const clearance = ridden ? radius * 0.9 + tall + 2 : radius * 1.6
  const height = Math.max(radius * (ridden ? 1.6 : 2.5), Math.min(g0, g1) - Math.max(clearance, rows * 0.2))

  // The path: straight up out of the sand, half an ellipse, straight back down.
  const deep = rows - Math.min(g0, g1) + radius * 2
  const px: number[] = []
  const py: number[] = []
  const ps: number[] = []
  const push = (x: number, y: number) => {
    const n = px.length
    ps.push(n ? ps[n - 1] + Math.hypot(x - px[n - 1], y - py[n - 1]) : 0)
    px.push(x)
    py.push(y)
  }
  for (let y = g0 + deep; y > g0; y -= 1) push(x0, y)
  const enter = ps[ps.length - 1] ?? 0
  for (let i = 0; i <= 160; i++) {
    const u = i / 160
    const a = Math.PI * u
    // Ridden, it climbs fast and then runs long and level.
    const lift = ridden ? Math.pow(Math.max(0, Math.sin(a)), 0.5) : Math.sin(a)
    push(x0 + (x1 - x0) * (0.5 - 0.5 * Math.cos(a)), g0 + (g1 - g0) * u - height * lift)
  }
  const leave = ps[ps.length - 1]
  for (let y = g1 + 1; y <= g1 + deep; y += 1) push(x1, y)

  const length = (leave - enter) * 0.92
  const travel = leave - enter + length + radius

  /** Position and unit heading at arc length `s`. */
  let cursor = 0
  const place = (s: number) => {
    while (cursor < ps.length - 2 && ps[cursor + 1] < s) cursor++
    while (cursor > 0 && ps[cursor] > s) cursor--
    const step = ps[cursor + 1] - ps[cursor] || 1
    const f = clamp((s - ps[cursor]) / step)
    const dx = px[cursor + 1] - px[cursor]
    const dy = py[cursor + 1] - py[cursor]
    return { x: px[cursor] + dx * f, y: py[cursor] + dy * f, dx: dx / step, dy: dy / step }
  }

  /** Light in [0, 1] → tone. Lit means more ink on dark paper and less on light paper. */
  const shade = (light: number) => (darkPaper ? 0.14 + 0.8 * clamp(light) : 0.93 - 0.74 * clamp(light))

  const set = (x: number, y: number, value: number) => {
    const ix = Math.round(x)
    const iy = Math.round(y)
    if (ix >= 0 && iy >= 0 && ix < cols && iy < rows) tone[iy * cols + ix] = value
  }

  const disc = (cx: number, cy: number, r: number, paint: (ox: number, oy: number) => number) => {
    const reach = Math.ceil(r)
    for (let oy = -reach; oy <= reach; oy++) {
      for (let ox = -reach; ox <= reach; ox++) {
        if (ox * ox + oy * oy <= r * r) set(cx + ox, cy + oy, paint(ox / r, oy / r))
      }
    }
  }

  const body = (head: number, ms: number, open: number) => {
    const ring = radius * 0.95
    // Tail first, so each segment overlaps the one behind it.
    for (let back = length; back >= 0; back -= 0.8) {
      const s = head - back
      if (s < 0 || s > ps[ps.length - 1]) continue
      const p = place(s)
      const along = back / length
      const taper = 1 - 0.82 * smooth(0.5, 1, along)
      const neck = 0.9 + 0.1 * smooth(0, 0.12, along)
      // Plates swell toward their rear lip, then pinch into the next one.
      const phase = (back / ring) % 1
      const r = radius * taper * neck * (0.9 + 0.16 * phase)
      const wobble = Math.sin(back * 0.09 - ms * 0.004) * radius * 0.16 * along
      const groove = phase > 0.86 ? 0.34 : phase < 0.16 ? -0.16 : 0
      disc(p.x - p.dy * wobble, p.y + p.dx * wobble, r, (ox, oy) => {
        // Lit from above and to the left, with a dim bounce off the sand underneath.
        const d = Math.min(1, ox * ox + oy * oy)
        const lit = Math.max(0, -0.45 * ox - 0.75 * oy + 0.5 * Math.sqrt(1 - d))
        const grain = (hash(Math.round(ox * 9) * 31 + Math.round(oy * 9) * 977 + Math.floor(back / ring) * 7919) - 0.5) * 0.22
        return shade(0.16 + lit * 0.78 - groove + grain)
      })
    }
    // A rider holds the mouth half shut, steering more than roaring.
    if (head >= 0 && head <= ps[ps.length - 1]) mouth(place(head), ridden ? open * 0.55 : open)
    if (ridden) rider(head, ms)
  }

  // A hooded figure just behind the head, leaning back on two maker hooks.
  const rider = (head: number, ms: number) => {
    const s = head - radius * 3
    if (s < enter + radius * 0.6 || s > leave - radius * 0.6) return
    const p = place(s)
    // The outward side of the arch is the worm's back.
    const nx = p.dy * dir
    const ny = -p.dx * dir
    // Standing: mostly upright, tipped a little with the slope and back against the pull.
    let ux = nx * 0.45 - p.dx * 0.22
    let uy = ny * 0.45 - p.dy * 0.22 - 0.6
    const ul = Math.hypot(ux, uy) || 1
    ux /= ul
    uy /= ul
    const fx = -uy * dir
    const fy = ux * dir
    const footX = p.x + nx * radius * 0.86
    const footY = p.y + ny * radius * 0.86
    const cells = new Map<number, number>()
    const dot = (f: number, u: number, thick: number, value: number) => {
      const cx = footX + (fx * f + ux * u) * tall
      const cy = footY + (fy * f + uy * u) * tall
      const reach = Math.ceil(thick)
      for (let oy = -reach; oy <= reach; oy++) {
        for (let ox = -reach; ox <= reach; ox++) {
          if (ox * ox + oy * oy > thick * thick) continue
          const ix = Math.round(cx + ox)
          const iy = Math.round(cy + oy)
          if (ix >= 0 && iy >= 0 && ix < cols && iy < rows) cells.set(iy * cols + ix, value)
        }
      }
    }
    const limb = (f0: number, u0: number, f1: number, u1: number, thick: number, value = 0.93) => {
      const steps = Math.ceil(Math.hypot(f1 - f0, u1 - u0) * tall * 1.6) || 1
      for (let i = 0; i <= steps; i++) dot(f0 + ((f1 - f0) * i) / steps, u0 + ((u1 - u0) * i) / steps, thick, value)
    }
    const thick = tall * 0.075

    // Cloak first, torn out behind by the wind.
    const flap = (k: number) => Math.sin(ms * 0.011 - k * 2.6) * 0.09 * k
    for (let k = 0; k <= 1; k += 0.06) {
      const back = -0.08 - k * 0.78
      limb(back, 0.72 - k * 0.22 + flap(k), back + 0.04, 0.36 - k * 0.06 + flap(k + 0.4), 0.6, 0.72)
    }
    // Scarf, longer and thinner.
    for (let k = 0; k <= 1; k += 0.04) dot(-0.12 - k * 1.05, 0.82 + flap(k * 1.7) * 1.4 - k * 0.04, 0.6, 0.88)
    // Braced legs, bent at the knee.
    limb(0.24, 0, 0.16, 0.22, thick)
    limb(0.16, 0.22, -0.02, 0.4, thick)
    limb(-0.24, 0, -0.16, 0.2, thick)
    limb(-0.16, 0.2, -0.05, 0.4, thick)
    // Robe, torso and hooded head.
    limb(-0.04, 0.4, -0.12, 0.7, thick * 1.7)
    limb(-0.02, 0.38, 0.06, 0.24, thick * 1.2)
    dot(-0.13, 0.86, thick * 1.55, 0.93)
    dot(-0.08, 0.85, thick * 0.6, 0.5)
    // Arms to the hands, then a hook line on to the plate ahead.
    limb(-0.1, 0.68, 0.22, 0.56, thick * 0.8)
    limb(-0.12, 0.64, 0.14, 0.48, thick * 0.7)
    limb(0.22, 0.56, 0.86, 0.02, 0.55, 0.8)
    limb(0.14, 0.48, 0.6, -0.02, 0.55, 0.8)
    limb(0.86, 0.02, 0.8, -0.1, 0.6)

    // A rim of bare paper keeps the silhouette readable against the plates.
    for (const at of cells.keys()) {
      for (const next of [at - 1, at + 1, at - cols, at + cols]) {
        if (next >= 0 && next < tone.length && !cells.has(next) && tone[next] >= 0) tone[next] = 0.06
      }
    }
    for (const [at, value] of cells) tone[at] = value
  }

  // Three plated jaws that unfold around a dark, bristled throat.
  const mouth = (p: { x: number; y: number; dx: number; dy: number }, open: number) => {
    const r = radius * 0.94
    const throat = darkPaper ? 0 : 0.93
    const nx = -p.dy
    const ny = p.dx
    const reach = r * (0.55 + 1.05 * open)
    for (let t = 0; t <= reach; t += 0.7) {
      const q = t / reach
      const wide = r * (1 + 0.5 * open * Math.sin(q * Math.PI * 0.6))
      // Throat, seen at a slant.
      for (let w = -wide * 0.8; w <= wide * 0.8; w += 0.7) {
        if (q < 0.55 * open) set(p.x + p.dx * t + nx * w, p.y + p.dy * t + ny * w, throat)
      }
      for (const side of [-1, 0, 1]) {
        const spread = side * (r * 0.72 + open * r * 1.05 * Math.sin(q * Math.PI * 0.72)) * (1 - (1 - open) * q)
        const thick = r * (side === 0 ? 0.2 : 0.34) * (1 - q) + 0.6
        const cx = p.x + p.dx * t + nx * spread
        const cy = p.y + p.dy * t + ny * spread
        disc(cx, cy, thick, (ox, oy) => shade(0.44 - 0.4 * oy - 0.2 * ox - (q > 0.82 ? 0.3 : 0)))
        // Teeth along the inner edge.
        if (side !== 0 && open > 0.35 && Math.floor(t / 1.4) % 2 === 0 && q < 0.8) {
          for (let d = 0; d < r * 0.3; d += 0.7) set(cx - nx * side * (thick + d), cy - ny * side * (thick + d), shade(0.95))
        }
      }
    }
  }

  /** Sand thrown up where the body crosses the surface. */
  const spray = (x: number, y: number, ms: number, strength: number, seed: number) => {
    if (strength <= 0.01) return
    const count = Math.round(150 * strength)
    for (let i = 0; i < count; i++) {
      const life = 900 + hash(seed + i) * 700
      const age = ((ms + hash(seed + i * 3) * life) % life) / life
      const side = hash(seed + i * 5) - 0.5
      const gx = x + side * radius * 2.4 + side * radius * 5 * age
      const gy = y - (0.5 + hash(seed + i * 7)) * radius * 6 * age + radius * 7 * age * age
      set(gx, gy, shade(0.3 + hash(seed + i * 11) * 0.5))
      if (age < 0.35) set(gx + 1, gy, shade(0.45))
    }
    // A low, broken cloud hugging the entry.
    const wide = radius * 3.2 * (0.7 + 0.3 * strength)
    for (let ox = -wide; ox <= wide; ox++) {
      const tall = radius * 1.5 * strength * (1 - (ox / wide) ** 2)
      for (let oy = 0; oy < tall; oy++) {
        const n = hash(Math.round(ox + wide) * 53 + oy * 197 + Math.floor(ms / 110) * 13 + seed)
        if (n > 0.38 + (oy / tall) * 0.5) set(x + ox, y - oy, shade(0.32 + n * 0.25))
      }
    }
  }

  /** Grains sliding off the plates while it is in the air. */
  const shed = (head: number, ms: number) => {
    for (let i = 0; i < 90; i++) {
      const s = head - hash(i * 17) * length * 0.75
      if (s < enter || s > leave) continue
      const p = place(s)
      const age = ((ms + hash(i * 23) * 900) % 900) / 900
      const y = p.y + radius * 0.8 + age * age * radius * 6
      if (y < rows) set(p.x + (hash(i * 29) - 0.5) * radius * 1.6, y, shade(0.5 - age * 0.3))
    }
  }

  const headAt = (breach: number) => {
    // Quick out of the sand, a slow hang at the top, then a heavy dive.
    const eased = breach + Math.sin(breach * Math.PI * 2) * 0.07
    return enter + eased * travel
  }

  return {
    tone,
    draw(ms, still) {
      tone.fill(-1)
      if (still) {
        body(enter + travel * (ridden ? 0.6 : 0.46), 0, 0.75)
        return
      }
      const breach = (ms - SIGN_MS) / BREACH_MS
      if (breach < 0 || ms > LEVIATHAN_PASS_MS) return
      const head = headAt(clamp(breach))
      if (breach <= 1) {
        const open = smooth(0.08, 0.28, breach) * (1 - smooth(0.52, 0.68, breach))
        body(head, ms, open)
        shed(head, ms)
      }
      const rising = smooth(enter - radius * 2, enter + radius, head) * (1 - smooth(enter + length, enter + length + radius * 5, head))
      const diving = smooth(leave - radius * 2, leave + radius, head) * (1 - smooth(leave + length * 0.8, leave + length + radius, head))
      spray(x0, g0, ms, rising, 101)
      spray(x1, g1, ms, diving * (1 - smooth(1, 1 + SETTLE_MS / BREACH_MS, breach)), 5003)
    },
    hump(x, ms) {
      if (ms < 0 || ms > SIGN_MS + 600) return 0
      const t = clamp(ms / SIGN_MS)
      const centre = x0 - dir * cols * 0.24 * (1 - t)
      const d = (x - centre) / (radius * 1.5)
      const ripple = 0.8 + 0.2 * Math.sin(x * 0.9 - ms * 0.018)
      return Math.exp(-d * d) * radius * 0.95 * ripple * smooth(0, 0.25, t) * (1 - smooth(SIGN_MS, SIGN_MS + 600, ms))
    },
  }
}
