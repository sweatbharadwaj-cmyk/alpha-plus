import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import GlassOrb from './components/GlassOrb'
import { platforms, products, type Platform, type Product } from './data/catalog'

type Filter = 'All platforms' | Platform

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? 'icon icon--diagonal' : 'icon'}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path d="M4.2 10h11.3m-4.4-4.4 4.5 4.4-4.5 4.5" />
    </svg>
  )
}

function PlatformIcon({ platform }: { platform: Platform }) {
  if (platform === 'Windows') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 5.2 10.1 4v7H3zm8.3-1.4L21 2v9h-9.7zM3 12.5h7.1v7L3 18.3zm8.3 0H21v9.1l-9.7-1.8z" />
      </svg>
    )
  }
  if (platform === 'Android phone') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <rect x="6.8" y="2.8" width="10.4" height="18.4" rx="2.3" />
        <path d="M10 5.4h4m-2 12.8v.1" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect x="3.3" y="4.3" width="17.4" height="15.4" rx="2.2" />
      <path d="M10 17h4" />
    </svg>
  )
}

function ScrollScene({
  className,
  children,
}: {
  className: string
  children: ReactNode
}) {
  const sceneRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const bounds = scene.getBoundingClientRect()
        const progress = Math.max(
          0,
          Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)),
        )
        scene.style.setProperty('--scene-depth', `${(progress - 0.5) * 44}px`)
        scene.style.setProperty('--scene-depth-back', `${(progress - 0.5) * -22}px`)
        scene.style.setProperty('--scene-depth-front', `${(progress - 0.5) * 22}px`)
      })
    }

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return <section ref={sceneRef} className={`scroll-scene ${className}`}>{children}</section>
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: () => void }) {
  const latestRelease = product.releases[0]
  const downloadUrl = latestRelease?.downloadUrl

  return (
    <article className="product-card">
      <div className="product-card__top">
        {product.iconPath ? (
          <img
            className="product-mark product-mark--image"
            src={`${import.meta.env.BASE_URL}${product.iconPath.replace(/^\/+/, '')}`}
            alt=""
          />
        ) : (
          <span className="product-mark" aria-hidden="true">{product.name.slice(0, 1)}</span>
        )}
        <span className={`product-status${downloadUrl ? ' product-status--ready' : ''}`}>
          {downloadUrl ? 'Available' : 'Download pending'}
        </span>
      </div>
      <h3>{product.name}</h3>
      <p className="product-description">{product.description}</p>
      <div className="product-card__facts">
        <span>{latestRelease ? `Version ${latestRelease.version}` : 'Version pending'}</span>
        <span className="product-rating">
          {product.rating
            ? `★ ${product.rating.value.toFixed(1)}${product.rating.count ? ` · ${product.rating.count}` : ''}`
            : 'Not rated'}
        </span>
      </div>
      <div className="product-card__platforms">
        {product.platforms.map((platform) => (
          <span className="platform-chip" key={platform}>{platform}</span>
        ))}
      </div>
      <div className="product-card__actions">
        <button className="text-button" onClick={onOpen}>Details & versions <ArrowIcon /></button>
        {downloadUrl ? (
          <a className="install-button" href={downloadUrl} target="_blank" rel="noreferrer">
            Download <ArrowIcon diagonal />
          </a>
        ) : (
          <button className="install-button" disabled>Unavailable</button>
        )}
      </div>
    </article>
  )
}

function FeaturedShelfPreview() {
  return (
    <article className="featured-preview" aria-label="Non-downloadable app card layout preview">
      <div className="featured-preview__copy">
        <span className="preview-kicker">FEATURED SHELF <i /> UI PREVIEW</span>
        <h3>A brighter way<br />to discover.</h3>
        <p>
          This is a layout study, not a real application. Product names, ratings,
          versions, and install links will only appear when verified data is added.
        </p>
        <span className="preview-stamp">NON-DOWNLOADABLE PREVIEW</span>
      </div>
      <div className="featured-preview__card">
        <div className="preview-card__top">
          <span className="app-icon-placeholder" aria-hidden="true">α<span>+</span></span>
          <span className="preview-status">PREVIEW ONLY</span>
        </div>
        <span className="preview-card__field">APP NAME</span>
        <h4>App name goes here</h4>
        <p>Product summary will appear here.</p>
        <div className="preview-card__facts">
          <span>Windows</span><span>Version not supplied</span><span>Rating not supplied</span>
        </div>
        <button className="install-button install-button--preview" disabled>
          Download unavailable <ArrowIcon diagonal />
        </button>
      </div>
      <div className="featured-preview__art" aria-hidden="true">
        <span className="preview-orbit preview-orbit--one" />
        <span className="preview-orbit preview-orbit--two" />
        <span className="preview-orb" />
        <span className="preview-spark">✳</span>
      </div>
    </article>
  )
}

function VersionsDialog({
  product,
  onClose,
}: {
  product: Product
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    closeRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (!focusable.length) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus()
    }
  }, [onClose])

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="versions-dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <button ref={closeRef} className="dialog-close" onClick={onClose} aria-label="Close details">
          ×
        </button>
        <span className="eyebrow">PRODUCT DETAILS</span>
        <h2 id="dialog-title">{product.name}</h2>
        <p className="dialog-description">{product.description}</p>
        <div className="dialog-platforms">
          {product.platforms.map((platform) => (
            <span className="platform-chip" key={platform}>{platform}</span>
          ))}
        </div>
        <h3 className="dialog-subtitle">Version history</h3>
        <ul className="release-list">
          {product.releases.map((release) => (
            <li className="release-row" key={`${release.version}-${release.releasedAt}`}>
              <div>
                <strong>Version {release.version}</strong>
                <span>{new Date(`${release.releasedAt}T00:00:00`).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}</span>
                {release.fileSize && <span className="release-size">{release.fileSize}</span>}
                {release.notes && <p>{release.notes}</p>}
              </div>
              {release.downloadUrl ? (
                <a
                  className="download-link"
                  href={release.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Download <ArrowIcon diagonal />
                </a>
              ) : (
                <span className="release-unavailable">Download unavailable</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function App() {
  const [filter, setFilter] = useState<Filter>('All platforms')
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const closeDialog = useCallback(() => setSelectedProduct(null), [])
  const versionCount = products.reduce((count, product) => count + product.releases.length, 0)

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        event.key === '/' &&
        !selectedProduct &&
        !target?.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [selectedProduct])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesPlatform = filter === 'All platforms' || product.platforms.includes(filter)
      const matchesSearch = !query ||
        `${product.name} ${product.description}`.toLowerCase().includes(query)
      return matchesPlatform && matchesSearch
    })
  }, [filter, search])

  return (
    <>
      <a className="skip-link" href="#catalog">Skip to catalog</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Alpha Plus home">
          <span className="brand-symbol">α<span>+</span></span>
          <span>alpha<span className="brand-plus">plus</span></span>
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#platforms">Platforms</a>
          <a href="#story">The approach</a>
          <a className="nav-cta" href="#catalog">Browse catalog <ArrowIcon /></a>
        </nav>
      </header>

      <main id="top">
        <ScrollScene className="hero-scene">
        <section className="hero">
          <div className="hero-grain" aria-hidden="true" />
          <div className="hero-copy">
            <div className="eyebrow eyebrow--light"><span className="eyebrow-dot" /> A NEW HOME FOR SOFTWARE</div>
            <h1>Find your<br />next <span>favorite</span><br />thing.</h1>
            <p className="hero-description">
              A calmer way to explore Windows software, with Android editions alongside.
              Clear details, considered presentation, and every version in its place.
            </p>
            <a className="button button--primary" href="#catalog">
              Explore the catalog <ArrowIcon />
            </a>
            <div className="hero-meta">
              <span className="hero-meta__rule" />
              <span>WINDOWS FIRST <i /> BUILT FOR EVERY SCREEN</span>
            </div>
          </div>

          <div className="hero-art" role="img" aria-label="Abstract warm-lit glass sculpture with layered catalog panels">
            <div className="hero-art__halo" />
            <div className="hero-window hero-window--back"><i /><i /><i /><span /></div>
            <div className="hero-window hero-window--front">
              <div className="window-top"><span /><span /><span /><b>ALPHA / PLUS</b></div>
              <div className="window-content">
                <div className="window-label">A MORE CONSIDERED CATALOG</div>
                <div className="window-line window-line--wide" />
                <div className="window-line window-line--short" />
                <div className="window-pills"><i /><i /><i /></div>
              </div>
            </div>
            <GlassOrb />
            <span className="hero-art__caption">01 / AN OPEN CANVAS</span>
            <span className="hero-art__spark hero-art__spark--one">✳</span>
            <span className="hero-art__spark hero-art__spark--two">✦</span>
          </div>
          <div className="hero-index"><span>SCROLL TO EXPLORE</span><i /></div>
          <div className="hero-number">01<span>—</span>04</div>
        </section>
        </ScrollScene>

        <section className="intro-band" id="story">
          <div className="intro-band__label"><span>THE ALPHA PLUS POINT OF VIEW</span><i /></div>
          <div className="intro-band__copy">
            <p>Software discovery should feel <span>clear, considered, and human.</span></p>
            <span className="intro-band__note">Not another endless list. A better place to begin.</span>
          </div>
          <div className="intro-band__light" aria-hidden="true" />
        </section>

        <ScrollScene className="chapter chapter--paper">
          <div className="chapter-copy">
            <span className="eyebrow">01 / A WINDOWS-FIRST POINT OF VIEW</span>
            <h2>For the desktop<br />you make your own.</h2>
            <p>
              Start with Windows. Find software by platform, see the details that matter,
              and follow a version history without losing your place.
            </p>
            <a className="chapter-link" href="#platforms">See supported platforms <ArrowIcon /></a>
          </div>
          <div className="chapter-art chapter-art--desktop" aria-hidden="true">
            <div className="art-lightbeam" />
            <div className="desktop-orbit desktop-orbit--one" />
            <div className="desktop-orbit desktop-orbit--two" />
            <div className="desktop-slab desktop-slab--back" />
            <div className="desktop-slab desktop-slab--front">
              <div className="slab-mark">α<span>+</span></div>
              <span className="slab-rule slab-rule--one" />
              <span className="slab-rule slab-rule--two" />
              <span className="slab-rule slab-rule--three" />
            </div>
            <span className="art-caption art-caption--dark">A PLATFORM, IN FOCUS</span>
          </div>
          <span className="chapter-index">CHAPTER 01 <i /> 04</span>
        </ScrollScene>

        <section className="platform-section" id="platforms" aria-labelledby="platform-title">
          <div className="platform-section__head">
            <div>
              <span className="eyebrow">ALPHA PLUS / SOFTWARE STORE</span>
              <h2 id="platform-title">Discover<br />something good.</h2>
            </div>
            <p>A considered marketplace for Windows, with Android phone and tablet editions in the same clear view.</p>
          </div>
          <FeaturedShelfPreview />
          <div className="store-category-heading">
            <div>
              <span className="eyebrow">BROWSE BY DEVICE</span>
              <h3>Find your platform.</h3>
            </div>
            <span>03 CATEGORIES</span>
          </div>
          <div className="platform-grid">
            {platforms.map((platform, index) => (
              <button
                aria-pressed={filter === platform}
                className={`platform-card platform-card--${index + 1}`}
                key={platform}
                onClick={() => {
                  setFilter(platform)
                  document.getElementById('catalog')?.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? 'auto'
                      : 'smooth',
                  })
                }}
              >
                <span className="platform-card__number">0{index + 1}</span>
                <span className="platform-card__icon"><PlatformIcon platform={platform} /></span>
                <span className="platform-card__copy">
                  <strong>{platform}</strong>
                  <small>
                    {products
                      .filter((product) => product.platforms.includes(platform))
                      .reduce((count, product) => count + product.releases.length, 0)} versions
                  </small>
                </span>
                <span className="platform-card__arrow"><ArrowIcon /></span>
              </button>
            ))}
          </div>
        </section>

        <ScrollScene className="chapter chapter--night">
          <div className="chapter-copy chapter-copy--light">
            <span className="eyebrow eyebrow--light">02 / DETAILS WITHOUT THE NOISE</span>
            <h2>Every layer<br />has a reason.</h2>
            <p>
              Useful context up front. Versions collected together. The download link
              exactly where you expect it—when a real release is ready.
            </p>
            <div className="chapter-points">
              <span><i>01</i> Plain-language summaries</span>
              <span><i>02</i> Version history at a glance</span>
              <span><i>03</i> Download links with context</span>
            </div>
          </div>
          <div className="layered-art" aria-label="Preview of the product detail layout; illustrative only">
            <div className="layered-art__glow" />
            <div className="preview-label">LAYOUT STUDY <span>NOT A REAL PRODUCT</span></div>
            <div className="floating-sheet floating-sheet--back">
              <div className="sheet-line sheet-line--tiny" />
              <div className="sheet-line sheet-line--medium" />
              <div className="sheet-lines"><i /><i /><i /></div>
            </div>
            <div className="floating-sheet floating-sheet--front">
              <div className="sheet-window-bar"><i /><i /><i /><span>PRODUCT DETAIL / PREVIEW</span></div>
              <div className="sheet-main">
                <div className="sheet-gem">α<span>+</span></div>
                <div className="sheet-heading">
                  <span>PRODUCT NAME</span>
                  <i />
                  <i />
                </div>
                <div className="sheet-divider" />
                <div className="sheet-details">
                  <span>PLATFORM <b>Windows</b></span>
                  <span>VERSION HISTORY <b>Ready for entries</b></span>
                </div>
                <div className="sheet-download">Download link will appear here <ArrowIcon /></div>
              </div>
            </div>
            <span className="layered-art__foot">A quiet interface for important details.</span>
          </div>
          <span className="chapter-index chapter-index--light">CHAPTER 02 <i /> 04</span>
        </ScrollScene>

        <ScrollScene className="preview-story">
          <div className="preview-story__copy">
            <span className="eyebrow">03 / A RELEASE, PROPERLY PRESENTED</span>
            <h2>From first look<br />to latest version.</h2>
            <p>
              Product information and version history are ready to grow with the catalog.
              For now, this is only a layout preview—not a real app or release.
            </p>
          </div>
          <div className="detail-preview">
            <div className="detail-preview__header">
              <span>ALPHA PLUS / DETAIL VIEW</span>
              <span className="preview-badge">LAYOUT PREVIEW</span>
            </div>
            <div className="detail-preview__body">
              <div className="detail-preview__mark">α<span>+</span></div>
              <div className="detail-preview__identity">
                <span>PRODUCT NAME</span>
                <h3>Your software title</h3>
                <p>Product summary will appear here.</p>
              </div>
              <div className="detail-preview__meta">
                <span>PLATFORM</span><b>Windows</b>
                <span>VERSIONS</span><b>Added when available</b>
              </div>
              <div className="detail-preview__history">
                <div><strong>Version history</strong><span>Release metadata preview</span></div>
                <span className="history-placeholder">Version and date</span>
                <span className="history-placeholder">Release notes</span>
              </div>
              <button className="detail-preview__download" disabled>
                Download link pending <ArrowIcon />
              </button>
            </div>
            <div className="detail-preview__foot">Illustrative UI only · no product or release data</div>
          </div>
          <span className="chapter-index">CHAPTER 03 <i /> 04</span>
        </ScrollScene>

        <section className="catalog-section" id="catalog" aria-labelledby="catalog-title">
          <div className="catalog-topline">
            <div>
              <span className="eyebrow">YOUR SOFTWARE SHELF</span>
              <h2 id="catalog-title">Browse the<br />collection.</h2>
              <p className="catalog-intro">No filler. No mystery links. Just a growing collection of releases.</p>
            </div>
            <div className="catalog-count">
              <strong>{versionCount.toString().padStart(2, '0')}</strong>
              <span>REAL VERSIONS<br />PUBLISHED</span>
            </div>
          </div>
          <div className="catalog-toolbar">
            <div className="filter-list" role="group" aria-label="Filter by platform">
              {(['All platforms', ...platforms] as Filter[]).map((item) => (
                <button
                  aria-pressed={filter === item}
                  className={`filter-button${filter === item ? ' is-active' : ''}`}
                  key={item}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="search-box">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                <circle cx="8.8" cy="8.8" r="5.6" />
                <path d="m13 13 4 4" />
              </svg>
              <span className="visually-hidden">Search the catalog</span>
              <input
                ref={searchRef}
                type="search"
                placeholder="Search releases"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>/</kbd>
            </label>
          </div>

          {visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state" aria-live="polite">
              <div className="empty-illustration" aria-hidden="true">
                <span className="empty-orbit"><i /></span>
                <span className="empty-cube">α<span>+</span></span>
                <span className="empty-spark">✦</span>
              </div>
              <span className="eyebrow">A GENUINE EMPTY STATE</span>
              <h3>{search ? 'Nothing by that name yet.' : 'The first release is still ahead.'}</h3>
              <p>
                {search
                  ? 'Try another search, or choose another platform.'
                  : 'The collection is intentionally empty until real software and verified release links are supplied.'}
              </p>
              {filter !== 'All platforms' && (
                <button className="text-button empty-reset" onClick={() => setFilter('All platforms')}>
                  View all platforms <ArrowIcon />
                </button>
              )}
            </div>
          )}
        </section>

        <section className="closing-band">
          <div className="closing-band__flare" aria-hidden="true" />
          <span className="eyebrow eyebrow--light">ALPHA PLUS / SOFTWARE, WITH A LITTLE MORE INTENTION</span>
          <h2>Make room for<br /><span>something great.</span></h2>
          <a className="button button--gold" href="#catalog">Explore the catalog <ArrowIcon /></a>
          <span className="closing-band__orbit" aria-hidden="true" />
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand brand--footer" href="#top">
          <span className="brand-symbol">α<span>+</span></span>
          <span>alpha<span className="brand-plus">plus</span></span>
        </a>
        <p>Made for the curious. <span>© {new Date().getFullYear()} Alpha Plus</span></p>
        <a className="footer-top" href="#top">Back to top ↑</a>
      </footer>

      {selectedProduct && (
        <VersionsDialog product={selectedProduct} onClose={closeDialog} />
      )}
    </>
  )
}

export default App
