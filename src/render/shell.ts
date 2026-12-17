export function renderShell(contentHtml: string): string {
  return `
    <div class="site">
      <div class="site__atmosphere" aria-hidden="true"></div>
      <header class="topbar">
        <a class="brand" href="/" data-nav="/">
          <span class="brand__mark">WU</span>
          <span class="brand__name">WhatUpApps</span>
        </a>
        <nav class="topbar__nav" aria-label="Primary">
          <a href="/" data-nav="/">Store</a>
        </nav>
      </header>
      <main class="main">${contentHtml}</main>
      <footer class="footer">
        <p>WhatUpApps — browser games &amp; apps.</p>
      </footer>
    </div>
  `
}
