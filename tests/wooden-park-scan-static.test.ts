import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

const root = process.cwd()
const siteRoot = join(root, 'public', 'WoodenParkScan')

describe('Wooden park scan static publish', () => {
  it('ships index.html under public/WoodenParkScan for Pages path /WoodenParkScan/', () => {
    const indexPath = join(siteRoot, 'index.html')
    expect(existsSync(indexPath)).toBe(true)
    const html = readFileSync(indexPath, 'utf8')
    expect(html).toContain('<title>Wooden park scan</title>')
    expect(html).toContain('iPhone LiDAR scan from Scaniverse')
    expect(html).toContain('three@0.147.0')
    expect(html).toContain('GLTFLoader')
  })

  it('is self-contained besides CDN three.js (embedded geo + texture)', () => {
    const html = readFileSync(join(siteRoot, 'index.html'), 'utf8')
    expect(html).toContain('id="geo"')
    expect(html).toContain('data:image/jpeg;base64,')
    expect(html).toContain('cdn.jsdelivr.net/npm/three@0.147.0')
    // Shared store Back script is the only allowed local asset reference.
    expect(html).toContain('src="../shared/store-back.js"')
    const localAssets = [
      ...html.matchAll(/src=["'](?!https?:)([^"']+\.(?:js|glb|gltf|png|jpg))["']/g),
    ].map((m) => m[1])
    expect(localAssets).toEqual(['../shared/store-back.js'])
  })

  it('catalog play URL points at /WoodenParkScan', () => {
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'wooden-park-scan.json'), 'utf8'),
    ) as { title: string; featured: boolean; urls: { play: string } }
    expect(listing.title).toBe('Wooden park scan')
    expect(listing.featured).toBe(true)
    expect(listing.urls.play).toMatch(/WoodenParkScan/)
  })
})
