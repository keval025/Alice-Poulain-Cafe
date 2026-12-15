import { ArrowDown } from 'lucide-react'
import { Action } from './ui'
import { heroLandscape, heroPortrait, heroPortraitAvif } from './heroImage'

export function Hero() {
  return <section className="hero" id="home" tabIndex={-1} aria-labelledby="hero-title">
    <div className="wrap hero-spread">
      <div className="hero-content">
        <p className="hero-location">South Austin · Texas</p>
        <h1 id="hero-title">
          <span className="hero-line motion-line"><span>South First,</span></span>{' '}
          <span className="hero-line motion-line"><em>slowly.</em></span>
        </h1>
        <p className="hero-intro">Coffee, pastries, and time to sit awhile.</p>
        <div className="hero-actions">
          <Action href="#menu" downward>Explore Our Menu</Action>
          <Action href="#visit" variant="text">Visit Us</Action>
        </div>
      </div>
      <figure className="hero-figure">
        <div className="hero-frame">
          <picture className="hero-media">
            <source {...heroPortraitAvif} width="768" height="513" />
            <source {...heroPortrait} width="768" height="513" />
            <img src="/images/editorial-hero-1536.webp" srcSet={heroLandscape.srcSet} sizes={heroLandscape.sizes}
              alt="A flaky croissant in the foreground with a dark coffee cup behind it"
              fetchPriority="high" width="1536" height="1026" />
          </picture>
        </div>
        <figcaption><span>Editorial photograph</span><span>Inc inductgroup</span></figcaption>
      </figure>
      <div className="hero-utility">
        <a className="hero-scroll" href="#story"><ArrowDown size={16} aria-hidden="true" /> Discover Our Story</a>
      </div>
    </div>
  </section>
}
