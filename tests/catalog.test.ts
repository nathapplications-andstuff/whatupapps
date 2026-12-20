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

  it('loads Les Agrognomes as featured live carousel app', () => {
    const apps = loadCatalog()
    const agro = findAppBySlug(apps, 'agrognomes')
    expect(agro).toBeDefined()
    expect(agro?.title).toBe('Les Agrognomes')
    expect(agro?.tagline).toMatch(/agronomy/i)
    expect(agro?.status).toBe('live')
    expect(agro?.featured).toBe(true)
    expect(agro?.urls.play).toMatch(/Agrognomes/)
    expect(agro?.media.capsule).toMatch(/\.png$/)
    expect(agro?.media.logo).toMatch(/logo\.svg$/)
  })

  it('loads Électron · Cyberdéfense as featured live carousel app', () => {
    const apps = loadCatalog()
    const electron = findAppBySlug(apps, 'electron')
    expect(electron).toBeDefined()
    expect(electron?.title).toBe('Électron · Cyberdéfense')
    expect(electron?.tagline).toMatch(/cyber defence/i)
    expect(electron?.status).toBe('live')
    expect(electron?.featured).toBe(true)
    expect(electron?.urls.play).toMatch(/Electron/)
    expect(electron?.media.capsule).toMatch(/\.png$/)
    expect(electron?.media.logo).toMatch(/logo\.svg$/)
  })

  it('loads La Note voyageuse as featured live carousel app', () => {
    const apps = loadCatalog()
    const note = findAppBySlug(apps, 'la-note-voyageuse')
    expect(note).toBeDefined()
    expect(note?.title).toBe('La Note voyageuse')
    expect(note?.tagline).toMatch(/music theory/i)
    expect(note?.status).toBe('live')
    expect(note?.featured).toBe(true)
    expect(note?.urls.play).toMatch(/LaNoteVoyageuse/)
    expect(note?.media.capsule).toMatch(/\.png$/)
    expect(note?.media.logo).toMatch(/logo\.svg$/)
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
      'agrognomes',
      'electron',
      'la-note-voyageuse',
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
