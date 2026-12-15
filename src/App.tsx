import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ArrowDownRight, ArrowUp, ArrowUpRight, Instagram, Menu } from 'lucide-react'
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

function Header({ main, mode, navigation }: {
  main: RefObject<HTMLElement | null>; mode: MotionMode; navigation: ReadonlyArray<typeof links[number]>
}) {
  const headerRef = useRef<HTMLElement>(null)
  const { scrolled, active } = usePageMotion(main, headerRef, mode, navigation)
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
        <nav aria-label="Main navigation">{navigation.filter(([, id]) => id !== 'home' && id !== 'visit').map(([name, id]) =>
          <a key={id} className={id === 'menu' ? 'nav-menu' : undefined} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{name}</a>
        )}</nav>
        <a className="nav-cta" href="#visit" aria-current={active === 'visit' ? 'location' : undefined}>Find Us <ArrowUpRight size={15} /></a>
        <button className="icon-button mobile-toggle" type="button" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="mobile-navigation" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={23} aria-hidden="true" /></button>
      </div>
    </header>
    <Modal id="mobile-navigation" label="navigation" className="mobile-menu" open={open} onClose={() => setOpen(false)}>
      <div className="mobile-menu-brand"><Monogram /><span>Alice <i>Poulain</i></span></div>
      <nav aria-label="Mobile navigation">{navigation.map(([name, id]) =>
        <a key={id} href={'#' + id}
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

function Story() {
  const photo = photos.sharedCoffee
  return <section className="story section-space" id="story" tabIndex={-1} aria-labelledby="story-title">
    <div className="wrap editorial-grid story-spread">
      <div className="story-copy">
        <Eyebrow>Our story</Eyebrow>
        <h2 id="story-title"><RevealLines first="A slower morning" second={<em>on South First.</em>} /></h2>
        <p className="story-intro">A coffee, a pastry, and time to catch up. That’s the invitation at Alice Poulain Cafe on South First.</p>
        <Action href="#cafe-moments" variant="text" downward>Explore the café</Action>
      </div>
      <figure className="story-lead">
        <img src={photo.src} srcSet={bundledImageSources(photo.src)} sizes="(max-width: 630px) 90vw, (max-width: 1510px) 48vw, 760px"
          alt={photo.alt} loading="lazy" decoding="async" width="760" height="504" />
        <figcaption>Illustrative café scene</figcaption>
      </figure>
    </div>
  </section>
}

function Visit() {
  return <section className="visit section-space paper" id="visit" tabIndex={-1} aria-labelledby="visit-title">
    <div className="wrap editorial-grid visit-spread">
      <div className="visit-details">
        <div className="visit-heading">
          <Eyebrow>Visit us · Austin, Texas</Eyebrow>
          <h2 id="visit-title"><RevealLines first="Find us on" second={<em>South First.</em>} /></h2>
        </div>
        <div className="visit-information">
          <div className="visit-copy">
            <h3>Address</h3>
            <address><strong>{cafe.name}</strong>{cafeAddress.map(line => <span key={line}>{line}</span>)}</address>
            <p>{cafe.priceRange} per person</p>
            <Action href={cafe.directions} external>Get Directions</Action>
          </div>
          <OpeningHours />
        </div>
      </div>
      <Postcard />
    </div>
  </section>
}

function Footer({ navigation }: { navigation: ReadonlyArray<typeof links[number]> }) {
  return <footer className="footer paper">
    <div className="wrap">
      <div className="footer-top">
        <address>2214 S 1st St<br />Austin, TX 78704</address>
        <nav className="footer-links" aria-label="Footer navigation">{navigation.map(([name, id]) => <a key={id} href={'#' + id}>{name}</a>)}</nav>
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
  const mode = useMotionMode()
  const hasGallery = gallery.status !== 'unavailable'
  const navigation = hasGallery ? links : publicLinks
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
    <Header main={main} mode={mode} navigation={navigation} />
    <main id="main" tabIndex={-1} ref={main}>
      <Hero />
      <Story />
      <MenuSection menu={menu} />
      <Favorites menu={menu} />
      <Experience mode={mode} hasGallery={hasGallery} />
      {hasGallery && <Gallery gallery={gallery} />}
      <InstagramSection galleryFallback={!hasGallery} />
      <Visit />
    </main>
    <Footer navigation={navigation} />
  </>
}

const publicLinks = links.filter(([, id]) => id !== 'gallery')
