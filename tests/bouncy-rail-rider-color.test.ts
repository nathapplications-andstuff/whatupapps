import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

const root = process.cwd()
const siteRoot = join(root, 'public', 'BouncyRail')

type RiderKit = {
  paintRider: (
    ctx: FakeCtx,
    w: number,
    h: number,
    image: { width: number; height: number; fill: [number, number, number, number] } | null,
    blackout: boolean,
  ) => string
  knockOutPixels: (data: Uint8ClampedArray) => Uint8ClampedArray
  blackOutPixels: (data: Uint8ClampedArray) => Uint8ClampedArray
}

type FakeCtx = {
  globalCompositeOperation: string
  clearRect: (x: number, y: number, w: number, h: number) => void
  drawImage: (
    image: { fill: [number, number, number, number] },
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ) => void
  getImageData: (x: number, y: number, w: number, h: number) => { data: Uint8ClampedArray }
  putImageData: (frame: { data: Uint8ClampedArray }, x: number, y: number) => void
}

function makeCanvas(w: number, h: number) {
  const data = new Uint8ClampedArray(w * h * 4)
  const ctx: FakeCtx = {
    globalCompositeOperation: 'source-over',
    clearRect() {
      data.fill(0)
    },
    drawImage(image, dx, dy, dw, dh) {
      const [r, g, b, a] = image.fill
      const x0 = Math.max(0, Math.floor(dx))
      const y0 = Math.max(0, Math.floor(dy))
      const x1 = Math.min(w, Math.ceil(dx + dw))
      const y1 = Math.min(h, Math.ceil(dy + dh))
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * w + x) * 4
          data[i] = r
          data[i + 1] = g
          data[i + 2] = b
          data[i + 3] = a
        }
      }
    },
    getImageData() {
      return { data }
    },
    putImageData(frame) {
      data.set(frame.data)
    },
  }
  return { ctx, data }
}

function firstOpaque(data: Uint8ClampedArray) {
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 0) return [data[i], data[i + 1], data[i + 2], data[i + 3]]
  }
  return null
}

describe('Bouncy Rail default rider color', () => {
  let kit!: RiderKit

  beforeAll(async () => {
    const moduleShim = { exports: {} as RiderKit }
    new Function('module', readFileSync(join(siteRoot, 'rider.js'), 'utf8'))(moduleShim)
    kit = moduleShim.exports
    expect(kit?.paintRider).toBeTypeOf('function')
  })

  it('paints the sample rider in full color when blackout is off', () => {
    const { ctx, data } = makeCanvas(8, 8)
    const mode = kit.paintRider(
      ctx,
      8,
      8,
      { width: 8, height: 8, fill: [48, 96, 180, 255] },
      false,
    )
    expect(mode).toBe('photo')
    expect(firstOpaque(data)).toEqual([48, 96, 180, 255])
  })

  it('still blacks out a photo when the rider checkbox is on', () => {
    const { ctx, data } = makeCanvas(8, 8)
    const mode = kit.paintRider(
      ctx,
      8,
      8,
      { width: 8, height: 8, fill: [48, 96, 180, 255] },
      true,
    )
    expect(mode).toBe('photo-silhouette')
    expect(firstOpaque(data)).toEqual([0, 0, 0, 255])
  })

  it('does not force blackout for the default sample rider', () => {
    const home = readFileSync(join(siteRoot, 'home.js'), 'utf8')
    const html = readFileSync(join(siteRoot, 'index.html'), 'utf8')
    expect(home).toContain('const blackout = $("blackout").checked;')
    expect(home).not.toContain('defaultRider || $("blackout").checked')
    expect(home).not.toContain('box.disabled = defaultRider')
    expect(home).toContain('The default rider is on the rail.')
    expect(home).not.toContain('blacked out')
    expect(html).toContain('<input id="blackout" type="checkbox">')
    expect(html).not.toContain('id="blackout" type="checkbox" checked disabled')
    expect(html).toContain('full color')
    expect(html).not.toContain('The default rider stays blacked out')
  })
})
