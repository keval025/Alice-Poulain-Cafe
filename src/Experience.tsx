import { useRef } from 'react'
import { ArrowDownRight } from 'lucide-react'
import { photos } from './content'
import { useScrollEssay, type MotionMode } from './motion'
import { Eyebrow } from './ui'
import { bundledImageSources } from './GalleryImage'
import './experience.css'

const chapters = [
  {
    title: 'Window light',
    copy: 'A quiet table where the morning light comes in.',
    photo: photos.room,
    width: 716,
    height: 535,
    tone: '#302d23',
  },
  {
    title: 'The first pour',
    copy: 'The hiss of steam. The first cup on the table.',
    photo: photos.espresso,
    width: 760,
    height: 504,
    tone: '#33201b',
  },
  {
    title: 'Pastry crumbs',
    copy: 'A dusting of sugar and one last bite to share.',
    photo: photos.powderedPastries,
    width: 760,
    height: 504,
    tone: '#3d252b',
  },
  {
    title: 'One more sip',
    copy: 'The cup cools while the conversation goes on.',
    photo: photos.cup,
    width: 716,
    height: 535,
    tone: '#272e27',
  },
]

export function Experience({ mode, hasGallery }: { mode: MotionMode; hasGallery: boolean }) {
  const section = useRef<HTMLElement>(null)
  useScrollEssay(section, mode)

  return <section ref={section} id="cafe-moments" className="experience" tabIndex={-1} aria-labelledby="experience-title">
    <header className="wrap experience-copy">
      <div>
        <Eyebrow>The café experience</Eyebrow>
        <h2 id="experience-title">A morning <em>at the café.</em></h2>
      </div>
      <div className="experience-aside">
        <p>Illustrative photography</p>
        <a className="text-link" href={hasGallery ? '#gallery' : '#visit'}>
          {hasGallery ? 'Skip to gallery' : 'Skip to visit'} <ArrowDownRight size={16} aria-hidden="true" />
        </a>
      </div>
    </header>
    <div className="essay-runway">
      <div className="essay-stage">
        <ol className="essay-chapters" role="list">
          {chapters.map(({ title, copy, photo, width, height, tone }, index) => <li className="essay-chapter" key={title} data-tone={tone}>
            <div className="essay-photo">
              <img src={photo.src} srcSet={bundledImageSources(photo.src)}
                sizes="(max-width: 730px) 90vw, (max-width: 899px) 55vw, 760px"
                alt={photo.alt} width={width} height={height} loading="lazy" decoding="async" />
            </div>
            <div className="essay-copy">
              <p className="essay-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
              <div className="essay-title-mask"><h3>{title}</h3></div>
              <p className="essay-description">{copy}</p>
            </div>
          </li>)}
        </ol>
        <nav className="essay-progress" aria-label="Photo essay chapters">
          {chapters.map(({ title }, index) => <button className="essay-progress-chapter" type="button" key={title}>
            <span className="essay-progress-line" aria-hidden="true"><span /></span>
            <span className="essay-progress-label">
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> <span>{title}</span>
            </span>
          </button>)}
        </nav>
      </div>
    </div>
  </section>
}
