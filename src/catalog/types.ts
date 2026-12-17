export type AppStatus = 'live' | 'coming-soon' | 'hidden'

export interface AppUrls {
  play: string
}

export interface AppMedia {
  capsule: string
  hero: string
  screenshots: string[]
  /** Optional brand mark / favicon art for listings that ship a logo. */
  logo?: string
}

export interface CatalogApp {
  slug: string
  title: string
  tagline: string
  description: string
  status: AppStatus
  urls: AppUrls
  media: AppMedia
  tags: string[]
  featured: boolean
  carouselOrder: number
  releasedAt: string
}
