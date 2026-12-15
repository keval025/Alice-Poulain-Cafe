import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ArrowDownRight, ArrowUp, ArrowUpRight, Instagram, MapPin, Menu, Pause, Play } from 'lucide-react'
import { cafe, cafeAddress, links, photos } from './content'
import { useGallery, useMenu } from './data'
import { Action, Eyebrow, Monogram, Modal, RevealLines, Wordmark } from './ui'
import { MenuSection, Favorites } from './Menu'
import { Gallery, InstagramSection } from './Gallery'
import { Hero } from './Hero'
import { useEditorialReveals, useMotionMode, usePageMotion, type MotionMode } from './motion'
import { Experience } from './Experience'
import { Postcard } from './Postcard'
import { OpeningHours } from './OpeningHours'
import { bundledImageSources } from './GalleryImage'

function Header({ main, progress, mode }: {
  main: RefObject<HTMLElement | null>; progress: RefObject<HTMLDivElement | null>; mode: MotionMode
}) {
  const headerRef = useRef<HTMLElement>(null)
  const { scrolled, active } = usePageMotion(main, headerRef, progress, mode)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const compact = matchMedia('(max-width: 820px), (max-width: 1024px) and (pointer: coarse)')
    const close = () => { if (!compact.matches) setOpen(false) }
    compact.addEventListener('change', close)
    return () => compact.removeEventListener('change', close)
  }, [])

  return <>
    <header ref={headerRef} className={'header' + (scrolled ? ' header-filled' : '')}>
      <div className="nav-shell">
        <Wordmark current={active === 'home'} />
        <nav aria-label="Main navigation">{links.filter(([, id]) => id !== 'home' && id !== 'visit').map(([name, id]) =>
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{name}</a>
        )}</nav>
        <a className="nav-cta" href="#visit" aria-current={active === 'visit' ? 'location' : undefined}>Find Us <ArrowUpRight size={15} /></a>
        <button className="icon-button mobile-toggle" type="button" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="mobile-navigation" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={23} aria-hidden="true" /></button>
      </div>
    </header>
    <Modal id="mobile-navigation" label="navigation" className="mobile-menu" open={open} onClose={() => setOpen(false)}>
      <div className="mobile-menu-brand"><Monogram /><span>Alice <i>Poulain</i></span></div>
      <nav aria-label="Mobile navigation">{links.map(([name, id], i) =>
        <a key={id} style={{ transitionDelay: 'calc(' + i + ' * var(--motion-menu-stagger))' }} href={'#' + id}
          aria-current={active === id ? 'location' : undefined} onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.currentTarget.closest('dialog')?.close()
            setOpen(false)
          }}>{name} <ArrowUpRight size={19} aria-hidden="true" /></a>
      )}</nav>
      <div className="mobile-menu-actions">
        <Action href={cafe.directions} external>Get Directions</Action>
        <a className="text-link" href={cafe.instagram} target="_blank" rel="noreferrer"><Instagram size={16} aria-hidden="true" /> Instagram</a>
      </div>
    </Modal>
  </>
}

function Marquee() {
  const [paused, setPaused] = useState(false)
  const words = ['Bonjour', 'Good Coffee', 'Slow Mornings', 'Austin, Texas', 'Something Sweet', 'Alice Poulain']
  return <div className="marquee">
    <div className="marquee-window" aria-hidden="true"><div className={'marquee-track' + (paused ? ' paused' : '')}>
      {[0, 1].map((copy) => <div key={copy}>{words.map((word) => <span key={word}><span>{word}</span><b>✦</b></span>)}</div>)}
    </div></div>
    <button className="icon-button marquee-toggle" type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play marquee' : 'Pause marquee'}>
      {paused ? <Play size={15} /> : <Pause size={15} />}
    </button>
  </div>
}

function Story() {
  return <section className="story section-space" id="story" tabIndex={-1} aria-labelledby="story-title">
    <div className="wrap editorial-grid story-spread">
      <div className="story-heading">
        <Eyebrow>Our story</Eyebrow>
        <h2 id="story-title"><RevealLines first="A slower morning" second={<em>on South First.</em>} /></h2>
      </div>
      <div className="story-copy" data-reveal="fade">
        <p>A little French spirit and a whole lot of Austin. Settle in with a cup, share something sweet, and stay awhile.</p>
        <Action href="#cafe-moments" variant="text" downward>Explore the Café</Action>
      </div>
      <div className="story-visual">
        <figure className="story-lead">
          <img src={photos.room.src} srcSet={bundledImageSources(photos.room.src)}
            sizes="(max-width: 820px) 76vw, (max-width: 1510px) 48vw, 716px"
            alt={photos.room.alt} loading="lazy" decoding="async" width="716" height="535" data-reveal="image" />
          <figcaption>Window light · Illustrative photography</figcaption>
        </figure>
        <figure className="story-detail photo-plate">
          <img src={photos.cup.src} srcSet={bundledImageSources(photos.cup.src)}
            sizes="(max-width: 820px) 34vw, (max-width: 1510px) 23vw, 360px"
            alt={photos.cup.alt} loading="lazy" decoding="async" width="716" height="535" />
          <figcaption>Take your time.</figcaption>
        </figure>
      </div>
    </div>
  </section>
}

function Visit() {
  const [map, setMap] = useState(false)
  return <section className="visit section-space paper" id="visit" tabIndex={-1} aria-labelledby="visit-title">
    <div className="wrap editorial-grid visit-spread">
      <div className="visit-heading">
        <Eyebrow>Visit us · Austin, Texas</Eyebrow>
        <h2 id="visit-title"><RevealLines first="Find us on" second={<em>South First.</em>} /></h2>
      </div>
      <div className="visit-copy">
        <h3>Address</h3>
        <address><strong>{cafe.name}</strong>{cafeAddress.map(line => <span key={line}>{line}</span>)}</address>
        <p className="visit-price">{cafe.priceRange} per person</p>
        <div className="visit-actions"><Action href={cafe.directions} external>Get Directions</Action></div>
      </div>
      <OpeningHours />
      <div className="map-panel">
        {map ? <iframe title="Google Maps location for Alice Poulain Cafe" src={cafe.map} referrerPolicy="no-referrer-when-downgrade" ref={(frame) => { frame?.focus({ preventScroll: true }) }} allowFullScreen /> :
          <div className="map-preview">
            <span className="map-road" aria-hidden="true">S 1st St</span><span className="map-road map-road-b" aria-hidden="true">W Live Oak St</span><span className="map-road map-road-c" aria-hidden="true">W Oltorf St</span>
            <div className="map-pin"><MapPin size={24} /><strong>Alice Poulain Cafe</strong></div>
            <button type="button" onClick={() => setMap(true)} className="map-button">Load Google Map <ArrowUpRight size={15} /></button>
            <span className="map-code">Illustrative map · 66VR+FJ</span>
          </div>}
      </div>
      <Postcard />
    </div>
  </section>
}

function Footer() {
  return <footer className="footer paper">
    <div className="wrap">
      <div className="footer-top">
        <address>2214 S 1st St<br />Austin, TX 78704</address>
        <nav className="footer-links" aria-label="Footer navigation">{links.map(([name, id]) => <a key={id} href={'#' + id}>{name}</a>)}</nav>
        <div className="footer-social"><a href={cafe.directions} target="_blank" rel="noreferrer">Get Directions <ArrowUpRight size={14} /></a><a href={cafe.instagram} target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={14} /></a></div>
      </div>
      <div className="footer-brand"><Wordmark footer /></div>
      <div className="footer-bottom"><small suppressHydrationWarning>© {new Date().getFullYear()} Alice Poulain Cafe</small><a href="#home">Back to top <ArrowUp size={16} /></a></div>
    </div>
  </footer>
}

export default function App() {
  const menu = useMenu()
  const gallery = useGallery()
  const main = useRef<HTMLElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const mode = useMotionMode()
  useEditorialReveals(main, mode)
  useLayoutEffect(() => {
    // React may mount after the browser's initial fragment lookup.
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (entry?.type === 'navigate' && location.hash && scrollY === 0) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [])

  return <>
    <a className="skip" href="#main">Skip to main content <ArrowDownRight size={15} /></a>
    <Header main={main} progress={progress} mode={mode} />
    <div className="progress" ref={progress} aria-hidden="true" />
    <main id="main" tabIndex={-1} ref={main}>
      <Hero />
      <Marquee />
      <Story />
      <MenuSection menu={menu} />
      <Favorites menu={menu} />
      <Experience mode={mode} />
      <Gallery gallery={gallery} />
      <InstagramSection gallery={gallery} />
      <Visit />
    </main>
    <Footer />
  </>
}
