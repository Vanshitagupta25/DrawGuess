const hexToRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]

export function floodFill(ctx: CanvasRenderingContext2D, x: number, y: number, hex: string, tolerance = 70) {
  const { width, height } = ctx.canvas
  const sx = Math.floor(x)
  const sy = Math.floor(y)
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return

  const image = ctx.getImageData(0, 0, width, height)
  const d = image.data
  const [fr, fg, fb] = hexToRgb(hex)
  const start = (sy * width + sx) * 4
  const tr = d[start]
  const tg = d[start + 1]
  const tb = d[start + 2]
  if (Math.abs(tr - fr) + Math.abs(tg - fg) + Math.abs(tb - fb) <= 6) return

  const visited = new Uint8Array(width * height)
  const matches = (px: number, py: number) => {
    if (visited[py * width + px]) return false
    const i = (py * width + px) * 4
    return Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) <= tolerance
  }
  const paint = (px: number, py: number) => {
    visited[py * width + px] = 1
    const i = (py * width + px) * 4
    d[i] = fr
    d[i + 1] = fg
    d[i + 2] = fb
    d[i + 3] = 255
  }

  const stack: number[] = [sx, sy]
  while (stack.length) {
    const cy = stack.pop()!
    const cx = stack.pop()!
    let lx = cx
    while (lx >= 0 && matches(lx, cy)) lx--
    lx++
    let up = false
    let down = false
    for (let px = lx; px < width && matches(px, cy); px++) {
      paint(px, cy)
      if (cy > 0) {
        const m = matches(px, cy - 1)
        if (m && !up) {
          stack.push(px, cy - 1)
          up = true
        } else if (!m) up = false
      }
      if (cy < height - 1) {
        const m = matches(px, cy + 1)
        if (m && !down) {
          stack.push(px, cy + 1)
          down = true
        } else if (!m) down = false
      }
    }
  }
  ctx.putImageData(image, 0, 0)
}
