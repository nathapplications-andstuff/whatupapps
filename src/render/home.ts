import type { CatalogApp } from '../catalog/types.ts'
import {
  getCarouselApps,
  getFeaturedApps,
  getNewApps,
} from '../catalog/loadCatalog.ts'
import { appPath } from '../router.ts'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function appTile(app: CatalogApp): string {
  return `
    <a class="tile" href="${appPath(app.slug)}" data-nav="${appPath(app.slug)}">
      <img class="tile__art" src="${escapeHtml(app.media.capsule)}" alt="" width="460" height="215" loading="lazy" />
      <div class="tile__meta">
        <h3 class="tile__title">${escapeHtml(app.title)}</h3>
        <p class="tile__tagline">${escapeHtml(app.tagline)}</p>
      </div>
    </a>
  `
}

function row(title: string, apps: CatalogApp[]): string {
  if (apps.length === 0) return ''
  return `
    <section class="row">
      <div class="row__head">
        <h2 class="row__title">${escapeHtml(title)}</h2>
      </div>
      <div class="row__track" role="list">
        ${apps.map(appTile).join('')}
      </div>
    </section>
  `
}

export function renderHome(apps: CatalogApp[]): string {
  const carousel = getCarouselApps(apps)
  const featured = getFeaturedApps(apps)
  const newest = getNewApps(apps)

  const slides =
    carousel.length === 0
      ? `<div class="carousel__empty">More apps coming soon.</div>`
      : carousel
          .map(
            (app, i) => `
      <article class="slide${i === 0 ? ' is-active' : ''}" data-slide-index="${i}" aria-hidden="${i === 0 ? 'false' : 'true'}">
        <div class="slide__visual" style="--slide-art: url('${escapeHtml(app.media.hero)}')"></div>
        <div class="slide__copy">
          <p class="slide__brand">WhatUpApps</p>
          <h1 class="slide__title">${escapeHtml(app.title)}</h1>
          <p class="slide__blurb">${escapeHtml(app.tagline)}</p>
          <div class="slide__actions">
            <a class="btn btn--play" href="${escapeHtml(app.urls.play)}" target="_blank" rel="noopener noreferrer">Play</a>
            <a class="btn btn--ghost" href="${appPath(app.slug)}" data-nav="${appPath(app.slug)}">Learn more</a>
          </div>
        </div>
      </article>
    `,
          )
          .join('')

  const dots =
    carousel.length > 1
      ? `<div class="carousel__dots" role="tablist" aria-label="Featured slides">
          ${carousel
            .map(
              (_, i) =>
                `<button type="button" class="carousel__dot${i === 0 ? ' is-active' : ''}" data-carousel-dot="${i}" aria-label="Go to slide ${i + 1}"></button>`,
            )
            .join('')}
        </div>`
      : ''

  const controls =
    carousel.length > 1
      ? `
      <button type="button" class="carousel__nav carousel__nav--prev" data-carousel-prev aria-label="Previous featured app">‹</button>
      <button type="button" class="carousel__nav carousel__nav--next" data-carousel-next aria-label="Next featured app">›</button>
    `
      : ''

  return `
    <section class="hero-carousel" data-carousel data-slide-count="${carousel.length}" aria-roledescription="carousel" aria-label="Featured apps">
      <div class="carousel__viewport">
        ${slides}
      </div>
      ${controls}
      ${dots}
    </section>
    ${row('Featured', featured)}
    ${row('New & noteworthy', newest)}
  `
}
