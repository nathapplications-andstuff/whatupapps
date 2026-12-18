import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

const root = process.cwd()
const siteRoot = join(root, 'public', 'Snake3D')

describe('Snake 3D static publish', () => {
  it('ships index.html under public/Snake3D for Pages path /Snake3D/', () => {
    const indexPath = join(siteRoot, 'index.html')
    expect(existsSync(indexPath)).toBe(true)
    const html = readFileSync(indexPath, 'utf8')
    expect(html).toContain('<title>Snake 3D</title>')
    expect(html).toContain('SNAKE 3D')
    expect(html).toContain('PLAY')
    expect(html).toContain('ENABLE TILT CONTROLS')
  })

  it('ships demo video sources next to the game', () => {
    expect(existsSync(join(siteRoot, 'demo.mp4'))).toBe(true)
    expect(existsSync(join(siteRoot, 'demo.webm'))).toBe(true)
    const html = readFileSync(join(siteRoot, 'index.html'), 'utf8')
    expect(html).toContain("demo.webm")
    expect(html).toContain("demo.mp4")
  })

  it('catalog play URL points at /Snake3D with featured carousel', () => {
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'snake-3d.json'), 'utf8'),
    ) as {
      title: string
      featured: boolean
      carouselOrder: number
      urls: { play: string }
      tags: string[]
    }
    expect(listing.title).toBe('Snake 3D')
    expect(listing.featured).toBe(true)
    expect(listing.carouselOrder).toBe(5)
    expect(listing.urls.play).toMatch(/Snake3D/)
    expect(listing.tags).toEqual(expect.arrayContaining(['arcade', '3d']))
  })
})
