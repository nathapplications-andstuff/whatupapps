import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()

describe('store listing media', () => {
  it('ships real PNG media for Bouncy Rail (not SVG placeholders)', () => {
    const dir = join(root, 'public', 'media', 'bouncy-rail')
    for (const file of ['capsule.png', 'hero.png', 'shot-1.png', 'shot-2.png', 'logo.svg', 'favicon.svg']) {
      expect(existsSync(join(dir, file))).toBe(true)
    }
    expect(existsSync(join(dir, 'capsule.svg'))).toBe(false)
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'bouncy-rail.json'), 'utf8'),
    ) as {
      media: { capsule: string; hero: string; logo?: string; screenshots: string[] }
    }
    expect(listing.media.capsule).toBe('/media/bouncy-rail/capsule.png')
    expect(listing.media.hero).toBe('/media/bouncy-rail/hero.png')
    expect(listing.media.logo).toBe('/media/bouncy-rail/logo.svg')
    expect(listing.media.screenshots.every((s) => s.endsWith('.png'))).toBe(true)
  })

  it('ships Slip This Punch media from glove branding', () => {
    const dir = join(root, 'public', 'media', 'slip-this-punch')
    for (const file of ['capsule.png', 'hero.png', 'shot-1.png', 'shot-2.png', 'logo.png']) {
      expect(existsSync(join(dir, file))).toBe(true)
    }
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'slip-this-punch.json'), 'utf8'),
    ) as { media: { capsule: string; logo?: string } }
    expect(listing.media.capsule).toBe('/media/slip-this-punch/capsule.png')
    expect(listing.media.logo).toBe('/media/slip-this-punch/logo.png')
  })

  it('publishes Bouncy Rail site favicon next to the live app', () => {
    expect(existsSync(join(root, 'public', 'BouncyRail', 'favicon.svg'))).toBe(true)
    expect(existsSync(join(root, 'public', 'BouncyRail', 'logo.png'))).toBe(true)
    const html = readFileSync(join(root, 'public', 'BouncyRail', 'index.html'), 'utf8')
    expect(html).toContain('href="favicon.svg"')
  })

  it('ships Wooden park scan media from the LiDAR texture', () => {
    const dir = join(root, 'public', 'media', 'wooden-park-scan')
    for (const file of [
      'capsule.png',
      'hero.png',
      'shot-1.png',
      'shot-2.png',
      'logo.svg',
    ]) {
      expect(existsSync(join(dir, file))).toBe(true)
    }
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'wooden-park-scan.json'), 'utf8'),
    ) as { media: { capsule: string; hero: string; logo?: string } }
    expect(listing.media.capsule).toBe('/media/wooden-park-scan/capsule.png')
    expect(listing.media.hero).toBe('/media/wooden-park-scan/hero.png')
    expect(listing.media.logo).toBe('/media/wooden-park-scan/logo.svg')
  })

  it('ships PhingPhong media in Material You purple', () => {
    const dir = join(root, 'public', 'media', 'phing-phong')
    for (const file of [
      'capsule.png',
      'hero.png',
      'shot-1.png',
      'shot-2.png',
      'logo.svg',
    ]) {
      expect(existsSync(join(dir, file))).toBe(true)
    }
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'phing-phong.json'), 'utf8'),
    ) as { media: { capsule: string; hero: string; logo?: string } }
    expect(listing.media.capsule).toBe('/media/phing-phong/capsule.png')
    expect(listing.media.hero).toBe('/media/phing-phong/hero.png')
    expect(listing.media.logo).toBe('/media/phing-phong/logo.svg')
  })

  it('ships Snake 3D media from demo frames', () => {
    const dir = join(root, 'public', 'media', 'snake-3d')
    for (const file of [
      'capsule.png',
      'hero.png',
      'shot-1.png',
      'shot-2.png',
      'logo.svg',
    ]) {
      expect(existsSync(join(dir, file))).toBe(true)
    }
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'snake-3d.json'), 'utf8'),
    ) as { media: { capsule: string; hero: string; logo?: string } }
    expect(listing.media.capsule).toBe('/media/snake-3d/capsule.png')
    expect(listing.media.hero).toBe('/media/snake-3d/hero.png')
    expect(listing.media.logo).toBe('/media/snake-3d/logo.svg')
  })

  it('ships Électron and La Note voyageuse media from title screenshots', () => {
    expect(existsSync(join(root, 'public', 'media', 'agrognomes'))).toBe(false)
    for (const slug of ['electron', 'la-note-voyageuse']) {
      const dir = join(root, 'public', 'media', slug)
      for (const file of ['capsule.png', 'hero.png', 'shot-1.png', 'shot-2.png', 'logo.svg']) {
        expect(existsSync(join(dir, file)), `${slug}/${file}`).toBe(true)
      }
      const listing = JSON.parse(
        readFileSync(join(root, 'apps', `${slug}.json`), 'utf8'),
      ) as { media: { capsule: string; hero: string; logo?: string } }
      expect(listing.media.capsule).toBe(`/media/${slug}/capsule.png`)
      expect(listing.media.hero).toBe(`/media/${slug}/hero.png`)
      expect(listing.media.logo).toBe(`/media/${slug}/logo.svg`)
    }
  })
})


