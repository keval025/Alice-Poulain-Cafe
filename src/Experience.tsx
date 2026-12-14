import { useLayoutEffect, useRef } from 'react'
import { ArrowDownRight } from 'lucide-react'
import { photos } from './content'
import { useScrollEssay, type MotionMode } from './motion'
import { Eyebrow } from './ui'
import './experience.css'

const chapters = [
  {
    title: 'The Beginning',
    copy: 'Find a seat by the window. Take a breath and let the morning in.',
    photo: photos.room,
    width: 716,
    height: 535,
    tone: '#302d23',
  },
  {
    title: 'The First Pour',
    copy: 'The scent of espresso drifts over. For a second, all there is is the warmth of the cup.',
    photo: photos.espresso,
    width: 760,
    height: 504,
    tone: '#33201b',
  },
  {
    title: 'Something Sweet',
    copy: 'A dusting of sugar, a buttery bite, and a few crumbs left on the plate.',
    photo: photos.powderedPastries,
    width: 760,
    height: 504,
    tone: '#3d252b',
  },
  {
    title: 'A Moment to Yourself',
    copy: 'There’s time for one last sip before you step back outside.',
    photo: photos.cup,
    width: 716,
    height: 535,
    tone: '#272e27',
  },
]

export function Experience({ mode }: { mode: MotionMode }) {
  const section = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    // The section may mount after the browser's initial fragment lookup.
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (entry?.type === 'navigate' && location.hash === '#cafe-moments' && scrollY === 0) {
      section.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [])
  useScrollEssay(section, mode)

  return <section ref={section} id="cafe-moments" className="experience" tabIndex={-1} aria-labelledby="experience-title">
    <header className="wrap experience-copy">
      <div>
        <Eyebrow>The café experience</Eyebrow>
        <h2 id="experience-title">From the First Sip <em>to the Last Crumb.</em></h2>
      </div>
      <div className="experience-aside">
        <p>Illustrative photography</p>
        <a className="text-link" href="#gallery">Skip to gallery <ArrowDownRight size={16} aria-hidden="true" /></a>
      </div>
    </header>
    <div className="essay-runway">
      <div className="essay-stage">
        <ol className="essay-chapters" role="list">
          {chapters.map(({ title, copy, photo, width, height, tone }, index) => <li className="essay-chapter" key={title} data-tone={tone}>
            <div className="essay-photo">
              <img src={photo.src} alt={photo.alt} width={width} height={height} loading="lazy" decoding="async" />
            </div>
            <div className="essay-copy">
              <p className="essay-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
              <div className="essay-title-mask"><h3>{title}</h3></div>
              <p className="essay-description">{copy}</p>
            </div>
          </li>)}
        </ol>
        <div className="essay-progress" aria-hidden="true">
          {chapters.map(({ title }, index) => <div className="essay-progress-chapter" key={title}>
            <span className="essay-progress-line"><span /></span>
            <span className="essay-progress-label">{String(index + 1).padStart(2, '0')} <span>{title}</span></span>
          </div>)}
        </div>
      </div>
    </div>
  </section>
}
