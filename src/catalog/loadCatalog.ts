import type { CatalogApp } from './types.ts'

const catalogModules = import.meta.glob('../../apps/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, CatalogApp>

/** Load every catalog JSON entry from `apps/*.json`. */
export function loadCatalog(): CatalogApp[] {
  return Object.values(catalogModules).map(normalizeApp)
}

function normalizeApp(raw: CatalogApp): CatalogApp {
  return {
    ...raw,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    media: {
      capsule: raw.media?.capsule ?? '',
      hero: raw.media?.hero ?? '',
      screenshots: Array.isArray(raw.media?.screenshots)
        ? raw.media.screenshots
        : [],
      ...(raw.media?.logo ? { logo: raw.media.logo } : {}),
    },
    urls: {
      play: raw.urls?.play ?? '',
    },
  }
}

export function getVisibleApps(apps: CatalogApp[]): CatalogApp[] {
  return apps.filter((app) => app.status !== 'hidden')
}

export function getFeaturedApps(apps: CatalogApp[]): CatalogApp[] {
  return getVisibleApps(apps)
    .filter((app) => app.featured)
    .sort((a, b) => a.title.localeCompare(b.title))
}

export function getCarouselApps(apps: CatalogApp[]): CatalogApp[] {
  return getVisibleApps(apps)
    .filter((app) => app.featured && Number.isFinite(app.carouselOrder))
    .sort((a, b) => a.carouselOrder - b.carouselOrder)
}

export function getAppsByTag(apps: CatalogApp[], tag: string): CatalogApp[] {
  const needle = tag.toLowerCase()
  return getVisibleApps(apps).filter((app) =>
    app.tags.some((t) => t.toLowerCase() === needle),
  )
}

export function findAppBySlug(
  apps: CatalogApp[],
  slug: string,
): CatalogApp | undefined {
  return apps.find((app) => app.slug === slug)
}

export function getNewApps(apps: CatalogApp[]): CatalogApp[] {
  return getVisibleApps(apps)
    .slice()
    .sort(
      (a, b) =>
        new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime(),
    )
}
