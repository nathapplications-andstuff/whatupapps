import { describe, expect, it } from 'vitest'
import {
  findAppBySlug,
  getCarouselApps,
  getFeaturedApps,
  getNewApps,
  getVisibleApps,
  loadCatalog,
} from '../src/catalog/loadCatalog.ts'
import type { CatalogApp } from '../src/catalog/types.ts'

const sample: CatalogApp[] = [
  {
    slug: 'alpha',
    title: 'Alpha',
    tagline: 'A',
    description: 'A desc',
    status: 'live',
    urls: { play: '/Alpha' },
    media: { capsule: '', hero: '', screenshots: [] },
    tags: ['arcade'],
    featured: true,
    carouselOrder: 2,
    releasedAt: '2024-06-01',
  },
  {
    slug: 'beta',
    title: 'Beta',
    tagline: 'B',
    description: 'B desc',
    status: 'hidden',
    urls: { play: '/Beta' },
    media: { capsule: '', hero: '', screenshots: [] },
    tags: ['puzzle'],
    featured: true,
    carouselOrder: 1,
    releasedAt: '2025-01-01',
  },
  {
    slug: 'gamma',
    title: 'Gamma',
    tagline: 'G',
    description: 'G desc',
    status: 'coming-soon',
    urls: { play: '' },
    media: { capsule: '', hero: '', screenshots: [] },
    tags: ['arcade'],
    featured: false,
    carouselOrder: 9,
    releasedAt: '2025-06-01',
  },
]

describe('loadCatalog', () => {
  it('loads Bouncy Rail from apps/*.json', () => {
    const apps = loadCatalog()
    const bouncy = findAppBySlug(apps, 'bouncy-rail')
    expect(bouncy).toBeDefined()
    expect(bouncy?.title).toBe('Bouncy Rail')
    expect(bouncy?.featured).toBe(true)
    expect(bouncy?.urls.play).toMatch(/BouncyRail/)
    expect(bouncy?.media.capsule).toMatch(/\.png$/)
    expect(bouncy?.media.hero).toMatch(/\.png$/)
    expect(bouncy?.media.logo).toMatch(/logo\.svg$/)
  })

  it('loads Slip This Punch as featured live carousel app', () => {
    const apps = loadCatalog()
    const slip = findAppBySlug(apps, 'slip-this-punch')
    expect(slip).toBeDefined()
    expect(slip?.title).toBe('Slip This Punch')
    expect(slip?.tagline).toMatch(/Slip the glove/i)
    expect(slip?.status).toBe('live')
    expect(slip?.featured).toBe(true)
    expect(slip?.urls.play).toBe('https://slipthispunch.com/')
    expect(slip?.media.capsule).toMatch(/\.png$/)
    expect(slip?.media.logo).toMatch(/logo\.png$/)
  })

  it('loads Wooden park scan as featured live carousel app', () => {
    const apps = loadCatalog()
    const park = findAppBySlug(apps, 'wooden-park-scan')
    expect(park).toBeDefined()
    expect(park?.title).toBe('Wooden park scan')
    expect(park?.tagline).toMatch(/LiDAR/i)
    expect(park?.status).toBe('live')
    expect(park?.featured).toBe(true)
    expect(park?.urls.play).toMatch(/WoodenParkScan/)
    expect(park?.media.capsule).toMatch(/\.png$/)
    expect(park?.media.logo).toMatch(/logo\.svg$/)
  })

  it('loads PhingPhong as featured live carousel app', () => {
    const apps = loadCatalog()
    const phing = findAppBySlug(apps, 'phing-phong')
    expect(phing).toBeDefined()
    expect(phing?.title).toBe('PhingPhong')
    expect(phing?.tagline).toMatch(/buzz/i)
    expect(phing?.status).toBe('live')
    expect(phing?.featured).toBe(true)
    expect(phing?.urls.play).toMatch(/PhingPhong/)
    expect(phing?.media.capsule).toMatch(/\.png$/)
    expect(phing?.media.logo).toMatch(/logo\.svg$/)
  })

  it('loads Snake 3D as featured live carousel app', () => {
    const apps = loadCatalog()
    const snake = findAppBySlug(apps, 'snake-3d')
    expect(snake).toBeDefined()
    expect(snake?.title).toBe('Snake 3D')
    expect(snake?.tagline).toMatch(/free flight/i)
    expect(snake?.status).toBe('live')
    expect(snake?.featured).toBe(true)
    expect(snake?.urls.play).toMatch(/Snake3D/)
    expect(snake?.media.capsule).toMatch(/\.png$/)
    expect(snake?.media.logo).toMatch(/logo\.svg$/)
  })

  it('does not list Les Agrognomes, Électron, or La Note voyageuse', () => {
    const apps = loadCatalog()
    expect(findAppBySlug(apps, 'agrognomes')).toBeUndefined()
    expect(findAppBySlug(apps, 'electron')).toBeUndefined()
    expect(findAppBySlug(apps, 'la-note-voyageuse')).toBeUndefined()
    for (const app of apps) {
      expect(app.title).not.toMatch(/Agrognome|Électron|Electron|Cyberdéfense|La Note voyageuse/i)
      expect(app.slug).not.toMatch(/agrognome|electron|la-note-voyageuse/i)
      expect(app.urls.play).not.toMatch(/Agrognomes|\/Electron|LaNoteVoyageuse/i)
    }
  })

  it('carousel lists only real owned apps (no invented placeholders)', () => {
    const apps = loadCatalog()
    const carousel = getCarouselApps(apps)
    expect(carousel.map((a) => a.slug)).toEqual([
      'bouncy-rail',
      'slip-this-punch',
      'wooden-park-scan',
      'phing-phong',
      'snake-3d',
    ])
    expect(findAppBySlug(apps, 'pulse-lane')).toBeUndefined()
    expect(findAppBySlug(apps, 'sky-dock')).toBeUndefined()
    for (const app of apps) {
      expect(app.title).not.toMatch(/Pulse Lane|Sky Dock/i)
    }
  })
})


describe('catalog selectors', () => {
  it('hides hidden apps from visible lists', () => {
    expect(getVisibleApps(sample).map((a) => a.slug)).toEqual([
      'alpha',
      'gamma',
    ])
  })

  it('returns featured visible apps sorted by title', () => {
    expect(getFeaturedApps(sample).map((a) => a.slug)).toEqual(['alpha'])
  })

  it('orders carousel by carouselOrder and skips non-featured/hidden', () => {
    expect(getCarouselApps(sample).map((a) => a.slug)).toEqual(['alpha'])
  })

  it('sorts new apps by releasedAt descending', () => {
    expect(getNewApps(sample).map((a) => a.slug)).toEqual(['gamma', 'alpha'])
  })

  it('finds apps by slug', () => {
    expect(findAppBySlug(sample, 'gamma')?.title).toBe('Gamma')
    expect(findAppBySlug(sample, 'missing')).toBeUndefined()
  })
})
