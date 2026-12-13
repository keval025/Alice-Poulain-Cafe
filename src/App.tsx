import { useEffect, useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowUp, ArrowUpRight, Coffee, Instagram, MapPin, Menu, Pause, Play } from 'lucide-react'
import { cafe, links, photos } from './content'
import { useGallery, useMenu } from './data'
import { Action, Eyebrow, Fleur, Modal, Wordmark } from './ui'
import { MenuSection, Favorites } from './Menu'
import { Gallery, InstagramSection } from './Gallery'

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 36)
    update()
    window.addEventListener('scroll', update, { passive: true })
    const desktop = matchMedia('(min-width: 821px)')
    const close = () => { if (desktop.matches) setOpen(false) }
    desktop.addEventListener('change', close)
    return () => {
      window.removeEventListener('scroll', update)
      desktop.removeEventListener('change', close)
    }
  }, [])

  return <>
    <header className={'header' + (scrolled ? ' header-filled' : '')}>
      <div className="nav-shell">
        <Wordmark />
        <nav aria-label="Main navigation">{links.map(([name, id]) => <a key={id} href={'#' + id}>{name}</a>)}</nav>
        <a className="nav-cta" href="#visit">Find Us <ArrowUpRight size={15} /></a>
        <button className="icon-button mobile-toggle" type="button" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={26} /></button>
      </div>
    </header>
    {open && <Modal label="navigation" className="mobile-menu" onClose={() => setOpen(false)}>
      <Fleur />
      <nav aria-label="Mobile navigation">{links.map(([name, id], i) =>
        <a key={id} style={{ animationDelay: i * 45 + 'ms' }} href={'#' + id} onClick={() => setOpen(false)}>{name} <ArrowUpRight size={21} /></a>
      )}</nav>
      <a className="text-link" href={cafe.instagram} target="_blank" rel="noreferrer"><Instagram size={16} /> @alicepoulaincafe</a>
    </Modal>}
  </>
}

function Preloader() {
  const [loading, setLoading] = useState(() => {
    try { return !localStorage.getItem('alice-welcome') && !matchMedia('(prefers-reduced-motion: reduce)').matches }
    catch { return false }
  })
  useEffect(() => {
    if (!loading) return
    const done = () => {
      try { localStorage.setItem('alice-welcome', '1') } catch { /* Optional preference. */ }
      setLoading(false)
    }
    const timer = setTimeout(done, 720)
    window.addEventListener('keydown', done, { once: true })
    return () => { clearTimeout(timer); window.removeEventListener('keydown', done) }
  }, [loading])
  return loading && <div className="preloader" aria-hidden="true"><Coffee strokeWidth={1} size={38} /><span>Alice Poulain</span><i /></div>
}

function Hero() {
  return <section className="hero" id="home" aria-labelledby="hero-title">
    <picture className="hero-media">
      <source media="(max-width: 680px)" srcSet="/images/hero-small.webp" />
      <img src="/images/hero.webp" alt="" fetchPriority="high" width="1536" height="1024" />
    </picture>
    <div className="hero-wash" />
    <div className="hero-content wrap">
      <Eyebrow>Parisian soul, Austin heart</Eyebrow>
      <h1 id="hero-title"><span>A Little Taste</span><em>of Somewhere Lovely.</em></h1>
      <p>Coffee, conversation, and slow moments<br className="desktop-break" /> in the heart of Austin.</p>
      <div className="hero-actions">
        <Action href="#menu" downward>Explore Our Menu</Action>
        <Action href="#visit" variant="outline">Come Say Bonjour</Action>
      </div>
    </div>
    <div className="hero-base wrap">
      <a href="#story"><ArrowDown size={17} /> Scroll to explore</a>
      <span className="hero-note">Bonjour, y’all.</span>
      <span><MapPin size={14} /> Austin, Texas</span>
    </div>
  </section>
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
  return <section className="story section-space wrap" id="story">
    <div className="story-visual" data-reveal>
      <img className="story-main" src={photos.room.src} alt={photos.room.alt} loading="lazy" width="720" height="620" />
      <figure><img src={photos.cup.src} alt={photos.cup.alt} loading="lazy" width="300" height="260" /><figcaption>Take your time.</figcaption></figure>
    </div>
    <div className="story-copy">
      <Eyebrow>Our little corner of Austin</Eyebrow>
      <h2>Good Things<br />Take Their <em>Time.</em></h2>
      <p>A place to slow down, sip something wonderful, and make an ordinary day feel a little more special.</p>
      <p>A little French spirit and a whole lot of Austin. Settle in with a cup, share something sweet, and stay awhile.</p>
      <Action href="#cafe-moments" variant="text" downward>Discover Our Cafe</Action>
      <Fleur className="story-fleur" />
    </div>
  </section>
}

function Experience() {
  const lines = ['The first pour of the morning.', 'Something sweet on the side.', 'A table worth lingering at.']
  return <section id="cafe-moments" className="experience" data-moment="0">
    <div className="wrap experience-inner">
      <div className="experience-copy">
        <Eyebrow>Make a moment of it</Eyebrow>
        <h2>From the First Sip<br />to the <em>Last Crumb.</em></h2>
        <p className="experience-intro">A quiet cup. A buttery flake. A few minutes to yourself.</p>
        <div className="chapter-lines" aria-hidden="true">{lines.map((line) => <span key={line}>{line}</span>)}</div>
      </div>
      <div className="experience-images">
        {[photos.espresso, photos.powderedPastries, photos.sharedCoffee].map((photo) =>
          <figure key={photo.src} data-reveal className="moment"><img src={photo.src} alt={photo.alt} loading="lazy" width="650" height="480" /><figcaption>{photo.caption}</figcaption></figure>
        )}
      </div>
    </div>
  </section>
}

function Postcard() {
  return <section className="postcard-section section-space wrap" aria-labelledby="postcard-title">
    <div className="postcard">
      <div className="postcard-photo"><img src="/images/austin-postcard.webp" alt="Illustration of the Austin skyline across Lady Bird Lake at sunset" loading="lazy" width="1000" height="667" /><span>Lady Bird Lake · Austin, TX</span></div>
      <div className="postcard-message">
        <div className="stamp" aria-hidden="true"><Fleur /><span>ATX</span></div>
        <Eyebrow>A postcard from South First</Eyebrow>
        <h2 id="postcard-title">With Love,<br /><em>From Austin.</em></h2>
        <address>2214 S 1st St<br />Austin, TX 78704</address>
        <Action href="#visit" variant="text" downward>Come Visit Us</Action>
      </div>
    </div>
  </section>
}

function Visit() {
  const [map, setMap] = useState(false)
  return <section className="visit section-space" id="visit">
    <div className="wrap visit-grid">
      <div className="visit-copy">
        <Eyebrow>Find us on South First</Eyebrow>
        <h2>Come Say <em>Bonjour.</em></h2>
        <address><strong>Alice Poulain Cafe</strong><br />2214 S 1st St<br />Austin, TX 78704<br />United States</address>
        <p>$10–20 per person</p>
        <div className="visit-hours" data-time-zone={cafe.timeZone}>
          <a className="text-link" href={cafe.hoursSource} target="_blank" rel="noreferrer">Published hours <ArrowUpRight size={14} /></a>
          <dl>{cafe.hours.map(([day, time]) => <div key={day}><dt>{day}</dt><dd>{time}</dd></div>)}</dl>
          <small>Times are local to Austin. Holiday hours may vary.</small>
        </div>
        <div className="visit-actions"><Action href={cafe.directions} external>Get Directions</Action><a className="text-link" href={cafe.instagram} target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram</a></div>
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
  return <footer className="footer">
    <div className="wrap">
      <div className="footer-top">
        <div><Fleur /><Wordmark footer /><p>Life happens. <em>Coffee helps.</em></p></div>
        <div className="footer-links"><nav aria-label="Footer navigation">{links.map(([name, id]) => <a key={id} href={'#' + id}>{name}</a>)}</nav>
        <div><address>2214 S 1st St<br />Austin, TX 78704</address><a href={cafe.directions} target="_blank" rel="noreferrer">Get Directions <ArrowUpRight size={14} /></a><a href={cafe.instagram} target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={14} /></a></div></div>
      </div>
      <div className="footer-bottom"><small>© {new Date().getFullYear()} Alice Poulain Cafe</small><a href="#home">Back to top <ArrowUp size={16} /></a></div>
    </div>
  </footer>
}

function useEditorialMotion() {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const hero = document.querySelector<HTMLElement>('.hero-media')
    const progress = document.querySelector<HTMLElement>('.progress')
    const storyNote = document.querySelector<HTMLElement>('.story-visual figure')
    const experience = document.querySelector<HTMLElement>('.experience')
    const moments = Array.from(document.querySelectorAll<HTMLElement>('.moment'))
    let frame = 0
    function update() {
      frame = 0
      const total = document.documentElement.scrollHeight - innerHeight
      progress?.style.setProperty('--progress', String(total > 0 ? scrollY / total : 0))
      const moving = innerWidth > 820 && !preference.matches
      if (hero && scrollY < innerHeight * 1.2) hero.style.setProperty('--parallax', moving ? scrollY * .15 + 'px' : '0px')
      if (storyNote) {
        const bounds = storyNote.parentElement!.getBoundingClientRect()
        if (bounds.bottom > 0 && bounds.top < innerHeight) storyNote.style.setProperty('--parallax', moving ? (bounds.top / innerHeight - .5) * 32 + 'px' : '0px')
      }
      let closest = 0
      let distance = Infinity
      moments.forEach((element, index) => {
        const bounds = element.getBoundingClientRect()
        if (bounds.bottom < 0 || bounds.top > innerHeight) return
        element.style.setProperty('--parallax', moving ? (bounds.top / innerHeight - .5) * 46 + 'px' : '0px')
        const centerDistance = Math.abs((bounds.top + bounds.height / 2) - innerHeight / 2)
        if (centerDistance < distance) { closest = index; distance = centerDistance }
      })
      if (experience && moving && experience.dataset.moment !== String(closest)) experience.dataset.moment = String(closest)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update) }
    let observer: IntersectionObserver | undefined
    if (!preference.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.animate([{ clipPath: 'inset(8% 0 0)', opacity: .72 }, { clipPath: 'inset(0)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.25,1)' })
          observer?.unobserve(entry.target)
        }
      }, { threshold: .18 })
      document.querySelectorAll('[data-reveal]').forEach((element) => observer?.observe(element))
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    preference.addEventListener('change', schedule)
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      preference.removeEventListener('change', schedule)
    }
  }, [])
}

export default function App() {
  const menu = useMenu()
  const gallery = useGallery()
  useEditorialMotion()

  return <>
    <a className="skip" href="#main">Skip to main content <ArrowDownRight size={15} /></a>
    <Preloader />
    <Header />
    <div className="progress" aria-hidden="true" />
    <main id="main" tabIndex={-1}>
      <Hero />
      <Marquee />
      <Story />
      <MenuSection menu={menu} />
      <Favorites menu={menu} />
      <Experience />
      <Gallery gallery={gallery} />
      <Postcard />
      <InstagramSection gallery={gallery} />
      <Visit />
    </main>
    <Footer />
  </>
}
