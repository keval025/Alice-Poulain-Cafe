import { ArrowDown } from 'lucide-react'
import { MagneticAction } from './ui'
import { heroLandscape, heroPortrait, heroPortraitAvif } from './heroImage'

export function Hero() {
  return <section className="hero" id="home" tabIndex={-1} aria-labelledby="hero-title">
    <div className="wrap hero-content">
      <p className="hero-location">Austin, Texas — South 1st Street</p>
      <h1 id="hero-title">
        <span className="hero-line motion-line"><span>A Little Taste</span></span>{' '}
        <span className="hero-line motion-line"><em>of Somewhere Lovely.</em></span>
      </h1>
      <p className="hero-intro">Coffee, conversation, and slow moments in the heart of Austin.</p>
      <div className="hero-actions">
        <MagneticAction href="#menu" downward>Explore Our Menu</MagneticAction>
        <MagneticAction href="#visit" variant="outline">Visit Us</MagneticAction>
      </div>
    </div>
    <figure className="hero-figure">
      <div className="hero-frame">
        <picture className="hero-media">
          <source {...heroPortraitAvif} width="760" height="1000" />
          <source {...heroPortrait} width="760" height="1000" />
          <img src="/images/hero.webp" srcSet={heroLandscape.srcSet} sizes={heroLandscape.sizes}
            alt="Illustration of a sunlit café counter with a brass espresso machine and pastries"
            fetchPriority="high" width="1536" height="1024" />
        </picture>
      </div>
      <figcaption>Illustrative café scene</figcaption>
    </figure>
    <div className="wrap hero-utility">
      <a className="hero-scroll" href="#story"><span><ArrowDown size={17} aria-hidden="true" /></span> Discover Our Story</a>
      <span className="hero-note" aria-hidden="true">Bonjour, y’all.</span>
    </div>
  </section>
}
