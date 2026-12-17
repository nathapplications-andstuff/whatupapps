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
