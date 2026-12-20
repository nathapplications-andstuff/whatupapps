import { inflateSync } from 'node:zlib'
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

function paeth(a: number, b: number, c: number) {
  const p = a + b - c
  const pa = Math.abs(p - a)
  const pb = Math.abs(p - b)
  const pc = Math.abs(p - c)
  if (pa <= pb && pa <= pc) return a
  if (pb <= pc) return b
  return c
}

function readPngRgb(path: string) {
  const buf = readFileSync(path)
  if (buf.subarray(0, 8).toString('binary') !== '\x89PNG\r\n\x1a\n') {
    throw new Error(`${path} is not a PNG`)
  }
  let offset = 8
  let width = 0
  let height = 0
  let bitDepth = 0
  let colorType = 0
  const idat: Buffer[] = []
  while (offset + 8 <= buf.length) {
    const len = buf.readUInt32BE(offset)
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii')
    const data = buf.subarray(offset + 8, offset + 8 + len)
    if (type === 'IHDR') {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      bitDepth = data[8]
      colorType = data[9]
      if (data[12] !== 0) throw new Error(`${path} is interlaced`)
    } else if (type === 'IDAT') {
      idat.push(data)
    } else if (type === 'IEND') {
      break
    }
    offset += 12 + len
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`${path} needs 8-bit RGB or RGBA`)
  }
  const bpp = colorType === 6 ? 4 : 3
  const inflated = inflateSync(Buffer.concat(idat))
  const stride = width * bpp
  const rgb = Buffer.alloc(width * height * 3)
  let src = 0
  let prev = Buffer.alloc(stride)
  for (let y = 0; y < height; y++) {
    const filter = inflated[src]
    src += 1
    const row = Buffer.from(inflated.subarray(src, src + stride))
    src += stride
    for (let i = 0; i < stride; i++) {
      const left = i >= bpp ? row[i - bpp] : 0
      const up = prev[i]
      const upLeft = i >= bpp ? prev[i - bpp] : 0
      if (filter === 1) row[i] = (row[i] + left) & 255
      else if (filter === 2) row[i] = (row[i] + up) & 255
      else if (filter === 3) row[i] = (row[i] + Math.floor((left + up) / 2)) & 255
      else if (filter === 4) row[i] = (row[i] + paeth(left, up, upLeft)) & 255
      else if (filter !== 0) throw new Error(`${path} has unknown PNG filter ${filter}`)
    }
    for (let x = 0; x < width; x++) {
      const s = x * bpp
      const d = (y * width + x) * 3
      rgb[d] = row[s]
      rgb[d + 1] = row[s + 1]
      rgb[d + 2] = row[s + 2]
    }
    prev = row
  }
  return { width, height, rgb }
}

function nearBlackCount(path: string) {
  const { rgb } = readPngRgb(path)
  let n = 0
  for (let i = 0; i < rgb.length; i += 3) {
    if (rgb[i] < 12 && rgb[i + 1] < 12 && rgb[i + 2] < 12) n += 1
  }
  return n
}

describe('Bouncy Rail black rider silhouettes', () => {
  let kit!: RiderKit

  beforeAll(async () => {
    const moduleShim = { exports: {} as RiderKit }
    new Function('module', readFileSync(join(siteRoot, 'rider.js'), 'utf8'))(moduleShim)
    kit = moduleShim.exports
    expect(kit?.paintRider).toBeTypeOf('function')
  })

  it('paints a photo as a solid black silhouette when blackout is on', () => {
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

  it('keeps dark and light rider pixels in the solid silhouette', () => {
    const dark = kit.blackOutPixels(new Uint8ClampedArray([10, 10, 10, 255, 250, 250, 250, 255, 0, 0, 0, 0]))
    expect(Array.from(dark.slice(0, 4))).toEqual([0, 0, 0, 255])
    expect(Array.from(dark.slice(4, 8))).toEqual([0, 0, 0, 255])
    expect(dark[11]).toBe(0)
  })

  it('always blacks out the rider on the ride page', () => {
    const home = readFileSync(join(siteRoot, 'home.js'), 'utf8')
    const html = readFileSync(join(siteRoot, 'index.html'), 'utf8')
    const gif = readFileSync(join(siteRoot, 'studies', 'rider-gif.html'), 'utf8')
    expect(home).toContain('const blackout = true;')
    expect(home).toContain('box.checked = true;')
    expect(home).toContain('box.disabled = true;')
    expect(home).toContain('The default rider is on the rail, blacked out.')
    expect(html).toContain('<input id="blackout" type="checkbox" checked disabled>')
    expect(html).toContain('The default rider stays blacked out')
    expect(html).toContain('solid black silhouette')
    expect(html).not.toContain('full color')
    expect(html).toContain('src="../shared/store-back.js"')
    expect(gif).toContain('RiderKit.blackOutPixels(px)')
  })

  it('ships store and rail scene art with black rider silhouettes', () => {
    const files = [
      join(root, 'public', 'media', 'bouncy-rail', 'capsule.png'),
      join(root, 'public', 'media', 'bouncy-rail', 'hero.png'),
      join(root, 'public', 'media', 'bouncy-rail', 'shot-1.png'),
      join(root, 'public', 'media', 'bouncy-rail', 'shot-2.png'),
      join(siteRoot, 'rails', 'coil-spring', 'rider-scene.png'),
      join(siteRoot, 'rails', 'one-piece-coil', 'rider-scene.png'),
      join(siteRoot, 'rails', 'conic-coil', 'rider-scene.png'),
      join(siteRoot, 'rails', 'parabolic-leaf', 'rider-scene.png'),
      join(siteRoot, 'rails', 'c-coil', 'rider-scene.png'),
    ]
    for (const file of files) {
      expect(nearBlackCount(file), file).toBeGreaterThan(8000)
    }
  })
})
