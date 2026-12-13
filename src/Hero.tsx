import type { PointerEvent, ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { Action } from './ui'

function HeroAction({ href, children, secondary = false }: {
  href: string
  children: ReactNode
  secondary?: boolean
}) {
  function followPointer(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== 'mouse' || !matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return

    const target = event.currentTarget
    const bounds = target.getBoundingClientRect()
    const horizontal = (event.clientX - bounds.left) / bounds.width - .5
    const vertical = (event.clientY - bounds.top) / bounds.height - .5
    target.style.setProperty('--magnet-x', horizontal * 12 + 'px')
    target.style.setProperty('--magnet-y', vertical * 8 + 'px')
  }

  return <span className="hero-magnet" onPointerMove={followPointer} onPointerLeave={(event) => {
    event.currentTarget.style.removeProperty('--magnet-x')
    event.currentTarget.style.removeProperty('--magnet-y')
  }}>
    <Action href={href} variant={secondary ? 'outline' : 'solid'} downward={!secondary}>{children}</Action>
  </span>
}

export function Hero() {
  return <section className="hero" id="home" aria-labelledby="hero-title">
    <div className="wrap hero-content">
      <p className="hero-location">Austin, Texas — South 1st Street</p>
      <h1 id="hero-title">
        <span className="hero-line"><span>A Little Taste</span></span>{' '}
        <span className="hero-line"><em>of Somewhere Lovely.</em></span>
      </h1>
      <p className="hero-intro">Coffee, conversation, and slow moments in the heart of Austin.</p>
      <div className="hero-actions">
        <HeroAction href="#menu">Explore Our Menu</HeroAction>
        <HeroAction href="#visit" secondary>Come Say Bonjour</HeroAction>
      </div>
    </div>
    <figure className="hero-figure">
      <div className="hero-frame">
        <picture className="hero-media">
          <source media="(max-width: 630px)" srcSet="/images/hero-small.webp" width="760" height="1000" />
          <img src="/images/hero.webp" alt="Illustration of a sunlit café counter with a brass espresso machine and pastries" fetchPriority="high" width="1536" height="1024" />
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
