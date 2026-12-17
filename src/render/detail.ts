import type { CatalogApp } from '../catalog/types.ts'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function renderAppDetail(app: CatalogApp): string {
  const shots = app.media.screenshots
    .map(
      (src) =>
        `<img class="gallery__shot" src="${escapeHtml(src)}" alt="" loading="lazy" width="640" height="360" />`,
    )
    .join('')

  const tags = app.tags
    .map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`)
    .join('')

  const playDisabled = app.status !== 'live' || !app.urls.play
  const playLabel =
    app.status === 'coming-soon' ? 'Coming soon' : playDisabled ? 'Unavailable' : 'Play now'

  return `
    <article class="detail">
      <a class="detail__back" href="/" data-nav="/">← Store</a>
      <div class="detail__hero" style="--detail-art: url('${escapeHtml(app.media.hero)}')"></div>
      <div class="detail__body">
        <p class="detail__brand">WhatUpApps</p>
        ${
          app.media.logo
            ? `<img class="detail__logo" src="${escapeHtml(app.media.logo)}" alt="" width="72" height="72" />`
            : ''
        }
        <h1 class="detail__title">${escapeHtml(app.title)}</h1>
        <p class="detail__tagline">${escapeHtml(app.tagline)}</p>
        <p class="detail__desc">${escapeHtml(app.description)}</p>
        <ul class="tag-list">${tags}</ul>
        <div class="detail__actions">
          ${
            playDisabled
              ? `<span class="btn btn--disabled" aria-disabled="true">${playLabel}</span>`
              : `<a class="btn btn--play" href="${escapeHtml(app.urls.play)}" target="_blank" rel="noopener noreferrer">${playLabel}</a>`
          }
        </div>
        ${shots ? `<div class="gallery">${shots}</div>` : ''}
      </div>
    </article>
  `
}

export function renderNotFound(): string {
  return `
    <section class="empty">
      <h1>App not found</h1>
      <p>That listing isn’t in the catalog.</p>
      <a class="btn btn--ghost" href="/" data-nav="/">Back to store</a>
    </section>
  `
}
