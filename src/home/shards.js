/* Hero exploded view — shard geometry (deterministic, built once).
   A jittered 4×5 grid over the mark, each cell split into two triangles.
   Every shard carries its own clip polygon + flight path as CSS variables;
   all motion lives in home.css. */
export const HERO_SHARDS = (() => {
  let seed = 7
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const COLS = 4, ROWS = 5
  const pts = []
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    const edgeX = x === 0 || x === COLS, edgeY = y === 0 || y === ROWS
    pts.push([
      (x / COLS) * 100 + (edgeX ? 0 : (rnd() - 0.5) * 14),
      (y / ROWS) * 100 + (edgeY ? 0 : (rnd() - 0.5) * 12),
    ])
  }
  const at = (x, y) => pts[y * (COLS + 1) + x]
  const shards = []
  const add = (tri) => {
    const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3
    const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3
    // grow each shard 12% about its centre so neighbours overlap (no seams)
    const poly = tri.map(([px, py]) => `${(cx + (px - cx) * 1.12).toFixed(2)}% ${(cy + (py - cy) * 1.12).toFixed(2)}%`).join(',')
    const ang = Math.atan2(cy - 50, cx - 50) + (rnd() - 0.5) * 0.9
    const dist = 70 + rnd() * 130
    shards.push({
      clipPath: `polygon(${poly})`,
      transformOrigin: `${cx.toFixed(1)}% ${cy.toFixed(1)}%`,
      '--dx': `${(Math.cos(ang) * dist).toFixed(0)}px`,
      '--dy': `${(Math.sin(ang) * dist).toFixed(0)}px`,
      '--dz': `${(rnd() * 240 - 40).toFixed(0)}px`,
      '--rx': `${((rnd() - 0.5) * 120).toFixed(0)}deg`,
      '--ry': `${((rnd() - 0.5) * 120).toFixed(0)}deg`,
      '--rz': `${((rnd() - 0.5) * 110).toFixed(0)}deg`,
      animationDelay: `${(0.35 + rnd() * 0.55).toFixed(2)}s`,
    })
  }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1)
    if ((x + y) % 2) { add([a, b, c]); add([a, c, d]) } else { add([a, b, d]); add([b, c, d]) }
  }
  return shards
})()

