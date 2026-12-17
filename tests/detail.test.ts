import { describe, expect, it } from 'vitest'
import { renderAppDetail } from '../src/render/detail.ts'
import type { CatalogApp } from '../src/catalog/types.ts'

const base: CatalogApp = {
  slug: 'demo',
  title: 'Demo',
  tagline: 'Tag',
  description: 'Desc',
  status: 'live',
  urls: { play: '/Demo' },
  media: {
    capsule: '/media/demo/capsule.png',
    hero: '/media/demo/hero.png',
    screenshots: ['/media/demo/shot-1.png'],
  },
  tags: ['arcade'],
  featured: true,
  carouselOrder: 1,
  releasedAt: '2026-01-01',
}

describe('renderAppDetail', () => {
  it('includes logo mark when media.logo is set', () => {
    const html = renderAppDetail({
      ...base,
      media: { ...base.media, logo: '/media/demo/logo.svg' },
    })
    expect(html).toContain('class="detail__logo"')
    expect(html).toContain('src="/media/demo/logo.svg"')
  })

  it('omits logo mark when media.logo is absent', () => {
    const html = renderAppDetail(base)
    expect(html).not.toContain('detail__logo')
  })
})
