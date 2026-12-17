export const DEFAULT_HUE = 0

export const GLOVE_COLORS = [
  { name: 'Red', hue: 0 },
  { name: 'Orange', hue: 28 },
  { name: 'Gold', hue: 48 },
  { name: 'Green', hue: 128 },
  { name: 'Teal', hue: 174 },
  { name: 'Blue', hue: 214 },
  { name: 'Purple', hue: 278 },
  { name: 'Pink', hue: 328 },
]

export const FRAME_FRACTION = 0.52

export function wrapHue(hue) {
  let h = hue % 360
  if (h < 0) h += 360
  return h
}

export function isBackground(alpha, red, green, blue) {
  if (alpha < 16) return true
  const value = Math.max(red, green, blue) / 255
  const minC = Math.min(red, green, blue) / 255
  const saturation = value === 0 ? 0 : (value - minC) / value
  return value < 0.08 && saturation < 0.35
}

export function isLogoOrBlack(red, green, blue) {
  const value = Math.max(red, green, blue) / 255
  const minC = Math.min(red, green, blue) / 255
  const saturation = value === 0 ? 0 : (value - minC) / value
  if (value < 0.12) return true
  return saturation < 0.22 && value > 0.55
}

export function rgbToHsv(red, green, blue) {
  const r = red / 255
  const g = green / 255
  const b = blue / 255
  const maxC = Math.max(r, g, b)
  const minC = Math.min(r, g, b)
  const delta = maxC - minC
  let hue = 0
  if (delta !== 0) {
    if (maxC === r) hue = 60 * (((g - b) / delta) % 6)
    else if (maxC === g) hue = 60 * ((b - r) / delta + 2)
    else hue = 60 * ((r - g) / delta + 4)
  }
  const saturation = maxC === 0 ? 0 : delta / maxC
  return [wrapHue(hue), saturation, maxC]
}

export function hsvToRgb(hue, saturation, value) {
  const c = value * saturation
  const x = c * (1 - Math.abs((hue / 60) % 2 - 1))
  const m = value - c
  let r1 = 0
  let g1 = 0
  let b1 = 0
  if (hue < 60) [r1, g1, b1] = [c, x, 0]
  else if (hue < 120) [r1, g1, b1] = [x, c, 0]
  else if (hue < 180) [r1, g1, b1] = [0, c, x]
  else if (hue < 240) [r1, g1, b1] = [0, x, c]
  else if (hue < 300) [r1, g1, b1] = [x, 0, c]
  else [r1, g1, b1] = [c, 0, x]
  const r = clampByte((r1 + m) * 255)
  const g = clampByte((g1 + m) * 255)
  const b = clampByte((b1 + m) * 255)
  return (r << 16) | (g << 8) | b
}

export function recolorArgb(argb, targetHue) {
  const alpha = (argb >>> 24) & 0xff
  const red = (argb >> 16) & 0xff
  const green = (argb >> 8) & 0xff
  const blue = argb & 0xff
  if (alpha < 16) return 0
  if (isLogoOrBlack(red, green, blue)) {
    return ((alpha << 24) | (red << 16) | (green << 8) | blue) | 0
  }
  const hsv = rgbToHsv(red, green, blue)
  const rgb = hsvToRgb(wrapHue(targetHue), hsv[1], hsv[2])
  return ((alpha << 24) | rgb) | 0
}

export function recolorPixels(pixels, targetHue) {
  const out = new Array(pixels.length)
  for (let i = 0; i < pixels.length; i++) out[i] = recolorArgb(pixels[i], targetHue)
  return out
}

export function isBgSeed(argb) {
  const alpha = (argb >>> 24) & 0xff
  if (alpha < 16) return true
  const red = (argb >> 16) & 0xff
  const green = (argb >> 8) & 0xff
  const blue = argb & 0xff
  const value = Math.max(red, green, blue) / 255
  const minC = Math.min(red, green, blue) / 255
  const saturation = value === 0 ? 0 : (value - minC) / value
  return value < 0.16 && saturation < 0.55
}

export function knockOutBackground(pixels, width, height) {
  const out = pixels.slice()
  const background = new Array(out.length).fill(false)
  const queue = []
  const trySeed = (x, y) => {
    const i = y * width + x
    if (background[i] || !isBgSeed(out[i])) return
    background[i] = true
    queue.push(i)
  }
  for (let x = 0; x < width; x++) {
    trySeed(x, 0)
    trySeed(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y)
    trySeed(width - 1, y)
  }
  while (queue.length) {
    const i = queue.shift()
    const x = i % width
    const y = Math.floor(i / width)
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue
        const ni = ny * width + nx
        if (background[ni] || !isBgSeed(out[ni])) continue
        background[ni] = true
        queue.push(ni)
      }
    }
  }
  for (let i = 0; i < out.length; i++) {
    if (background[i]) out[i] = 0
  }
  return defringe(out, width, height, background)
}

export function cropToOpaque(pixels, width, height, pad = 4) {
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (((pixels[y * width + x] >>> 24) & 0xff) <= 16) continue
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }
  if (maxX < 0) return { pixels: [0], width: 1, height: 1 }
  minX = Math.max(0, minX - pad)
  minY = Math.max(0, minY - pad)
  maxX = Math.min(width - 1, maxX + pad)
  maxY = Math.min(height - 1, maxY + pad)
  const w = maxX - minX + 1
  const h = maxY - minY + 1
  const cropped = new Array(w * h)
  for (let y = 0; y < h; y++) {
    const src = (minY + y) * width + minX
    for (let x = 0; x < w; x++) cropped[y * w + x] = pixels[src + x]
  }
  return { pixels: cropped, width: w, height: h }
}

export function gloveSizePx(frameWidth, frameHeight) {
  return Math.max(64, Math.floor(Math.min(frameWidth, frameHeight) * FRAME_FRACTION))
}

export function gloveDestRect(frameWidth, frameHeight, gloveWidth, gloveHeight) {
  const target = gloveSizePx(frameWidth, frameHeight)
  const scale = target / Math.max(1, Math.max(gloveWidth, gloveHeight))
  const drawW = Math.max(1, gloveWidth * scale)
  const drawH = Math.max(1, gloveHeight * scale)
  const left = (frameWidth - drawW) / 2
  const top = (frameHeight - drawH) / 2
  return { left, top, right: left + drawW, bottom: top + drawH }
}

export function gloveSwatchCss(hue) {
  const rgb = hsvToRgb(wrapHue(hue), 0.78, 0.72)
  const r = (rgb >> 16) & 0xff
  const g = (rgb >> 8) & 0xff
  const b = rgb & 0xff
  return `rgb(${r}, ${g}, ${b})`
}

function defringe(pixels, width, height, background) {
  const out = pixels.slice()
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      if (background[i]) continue
      let nextToBg = false
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue
          if (background[ny * width + nx]) nextToBg = true
        }
      }
      if (!nextToBg) continue
      const argb = out[i]
      const red = (argb >> 16) & 0xff
      const green = (argb >> 8) & 0xff
      const blue = argb & 0xff
      const value = Math.max(red, green, blue) / 255
      const minC = Math.min(red, green, blue) / 255
      const saturation = value === 0 ? 0 : (value - minC) / value
      if (value < 0.12) out[i] = 0
      else if (value < 0.28 || saturation < 0.28) {
        const t = Math.min(1, Math.max(0, (value - 0.12) / 0.16))
        const alpha = Math.floor(t * 255)
        out[i] = ((alpha << 24) | (red << 16) | (green << 8) | blue) | 0
      }
    }
  }
  return out
}

function clampByte(n) {
  return Math.min(255, Math.max(0, Math.floor(n)))
}
