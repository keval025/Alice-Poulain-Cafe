import { useEffect, useRef, useState, type RefObject } from 'react'
import { ArrowDownRight, ArrowUp, ArrowUpRight, Instagram, MapPin, Menu, Pause, Play } from 'lucide-react'
import { cafe, links, photos } from './content'
import { useGallery, useMenu } from './data'
import { Action, Eyebrow, Monogram, Modal, RevealLines, Wordmark } from './ui'
import { MenuSection, Favorites } from './Menu'
import { Gallery, InstagramSection } from './Gallery'
import { Hero } from './Hero'
import { useEditorialReveals, useMotionMode, usePageMotion, useScrollEssay, type SectionId } from './motion'

function Header({ headerRef, scrolled, active }: { headerRef: RefObject<HTMLElement | null>; scrolled: boolean; active: SectionId }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const desktop = matchMedia('(min-width: 821px)')
    const close = () => { if (desktop.matches) setOpen(false) }
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [])

  return <>
    <header ref={headerRef} className={'header' + (scrolled ? ' header-filled' : '')}>
      <div className="nav-shell">
        <Wordmark current={active === 'home'} />
        <nav aria-label="Main navigation">{links.filter(([, id]) => id !== 'home' && id !== 'visit').map(([name, id]) =>
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{name}</a>
        )}</nav>
        <a className="nav-cta" href="#visit" aria-current={active === 'visit' ? 'location' : undefined}>Find Us <ArrowUpRight size={15} /></a>
        <button className="icon-button mobile-toggle" type="button" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={26} /></button>
      </div>
    </header>
    <Modal label="navigation" className="mobile-menu" open={open} onClose={() => setOpen(false)}>
      <Monogram />
      <nav aria-label="Mobile navigation">{links.map(([name, id], i) =>
        <a key={id} style={{ transitionDelay: 'calc(' + i + ' * var(--motion-menu-stagger))' }} href={'#' + id}
          aria-current={active === id ? 'location' : undefined} onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.currentTarget.closest('dialog')?.close()
            setOpen(false)
          }}>{name} <ArrowUpRight size={21} /></a>
      )}</nav>
      <a className="text-link" href={cafe.instagram} target="_blank" rel="noreferrer"><Instagram size={16} /> @alicepoulaincafe</a>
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
      <div className="story-visual">
        <figure className="story-lead">
          <img src={photos.room.src} alt={photos.room.alt} loading="lazy" width="716" height="535" data-reveal="image" />
          <figcaption>Window light · Illustrative photography</figcaption>
        </figure>
        <figure className="story-detail photo-plate">
          <img src={photos.cup.src} alt={photos.cup.alt} loading="lazy" width="716" height="535" />
          <figcaption>Take your time.</figcaption>
        </figure>
      </div>
      <div className="story-copy" data-reveal="fade">
        <span className="story-margin" aria-hidden="true">South Austin</span>
        <p>A little French spirit and a whole lot of Austin. Settle in with a cup, share something sweet, and stay awhile.</p>
        <Action href="#cafe-moments" variant="text" downward>Explore the Café</Action>
      </div>
    </div>
  </section>
}

function Experience({ mode }: { mode: ReturnType<typeof useMotionMode> }) {
  const section = useRef<HTMLElement>(null)
  useScrollEssay(section, mode)

  return <section ref={section} id="cafe-moments" className="experience" tabIndex={-1} aria-labelledby="experience-title">
    <div className="wrap experience-copy">
      <div><Eyebrow>The café experience</Eyebrow><h2 id="experience-title"><RevealLines first="From the first sip" second={<em>to the last crumb.</em>} /></h2></div>
      <p data-reveal="fade">A quiet cup. A buttery flake. A few minutes to yourself.<small>Illustrative photography</small></p>
    </div>
    <div className="experience-images">
      {[photos.espresso, photos.powderedPastries, photos.sharedCoffee].map((photo) =>
        <figure key={photo.src} className="moment">
          <div className="moment-image" data-reveal="image">
            <img src={photo.src} alt={photo.alt} loading="lazy" width="760" height="504" data-essay-image />
          </div>
          <figcaption>{photo.caption}</figcaption>
        </figure>
      )}
    </div>
  </section>
}

function Postcard() {
  return <figure className="visit-postcard photo-plate">
    <img src="/images/austin-postcard.webp" alt="Illustration of the Austin skyline across Lady Bird Lake at sunset" loading="lazy" width="1000" height="667" />
    <figcaption>Lady Bird Lake · Austin, Texas</figcaption>
    <span className="stamp" aria-hidden="true"><Monogram /><span>ATX</span></span>
  </figure>
}

function Visit() {
  const [map, setMap] = useState(false)
  return <section className="visit section-space paper" id="visit" tabIndex={-1} aria-labelledby="visit-title">
    <div className="wrap editorial-grid visit-spread">
      <div className="visit-heading">
        <Eyebrow>Visit us · Austin, Texas</Eyebrow>
        <h2 id="visit-title"><RevealLines first="Find us on" second={<em>South First.</em>} /></h2>
        <p className="visit-note" aria-hidden="true">With love, from Austin.</p>
      </div>
      <Postcard />
      <div className="visit-copy">
        <h3>Address</h3>
        <address><strong>Alice Poulain Cafe</strong><br />2214 S 1st St<br />Austin, TX 78704<br />United States</address>
        <p>$10–20 per person</p>
        <div className="visit-actions"><Action href={cafe.directions} external>Get Directions</Action><a className="text-link" href={cafe.instagram} target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram</a></div>
      </div>
      <div className="visit-hours" data-time-zone={cafe.timeZone}>
        <h3>Opening hours</h3>
        <dl>{cafe.hours.map(([day, time]) => <div key={day}><dt>{day}</dt><dd>{time}</dd></div>)}</dl>
        <small>Times are local to Austin. Holiday hours may vary.</small>
        <a className="text-link" href={cafe.hoursSource} target="_blank" rel="noreferrer">Published hours <ArrowUpRight size={14} /></a>
      </div>
      <div className="map-panel">
        {map ? <iframe title="Google Maps location for Alice Poulain Cafe" src={cafe.map} referrerPolicy="no-referrer-when-downgrade" ref={(frame) => { frame?.focus({ preventScroll: true }) }} allowFullScreen /> :
          <div className="map-preview">
            <span className="map-road" aria-hidden="true">S 1st St</span><span className="map-road map-road-b" aria-hidden="true">W Live Oak St</span><span className="map-road map-road-c" aria-hidden="true">W Oltorf St</span>
            <div className="map-pin"><MapPin size={24} /><strong>Alice Poulain Cafe</strong></div>
            <button type="button" onClick={() => setMap(true)} className="map-button">Load Google Map <ArrowUpRight size={15} /></button>
            <span className="map-code">Illustrative map · 66VR+FJ</span>
          </div>}
      </div>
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
      <div className="footer-bottom"><small>© {new Date().getFullYear()} Alice Poulain Cafe</small><a href="#home">Back to top <ArrowUp size={16} /></a></div>
    </div>
  </footer>
}

export default function App() {
  const menu = useMenu()
  const gallery = useGallery()
  const main = useRef<HTMLElement>(null)
  const header = useRef<HTMLElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const mode = useMotionMode()
  const navigation = usePageMotion(main, header, progress, mode)
  useEditorialReveals(main, mode)

  return <>
    <a className="skip" href="#main">Skip to main content <ArrowDownRight size={15} /></a>
    <Header headerRef={header} {...navigation} />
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
