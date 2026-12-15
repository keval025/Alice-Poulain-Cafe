import { useEffect, useId, useRef, useState } from 'react'
import { Copy, RotateCw, Share2 } from 'lucide-react'
import { cafe, cafeAddress } from './content'
import { usePointerMotion } from './motion'
import { Action, Monogram, WordmarkLockup } from './ui'
import './postcard.css'

function Postage() {
  return <span className="postcard-postage" aria-hidden="true">
    <span className="postcard-postmark"><span>Austin<br />Texas</span></span>
    <span className="postcard-stamp"><Monogram /><span>ATX</span></span>
  </span>
}

export function Postcard() {
  const [flipped, setFlipped] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [manualCopy, setManualCopy] = useState<{ label: string; value: string }>()
  const copyInput = useRef<HTMLInputElement>(null)
  const sharing = useRef(false)
  const back = useId()
  const pointer = usePointerMotion<HTMLDivElement>('tilt')

  useEffect(() => {
    if (!manualCopy) return
    copyInput.current?.focus()
    copyInput.current?.select()
  }, [manualCopy])

  async function copyText(value: string, label: string) {
    setFeedback('')
    setManualCopy(undefined)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value)
        setFeedback(label + ' copied.')
        return
      }
    } catch {
      // Clipboard access can be denied even when the API is present.
    }
    setManualCopy({ label, value })
    setFeedback('Copy ' + (label === 'Address' ? 'the address' : 'the café link') + ' from the field below.')
  }

  async function shareCafe() {
    if (sharing.current) return
    setFeedback('')
    setManualCopy(undefined)
    const url = new URL(location.pathname, location.origin)
    url.hash = 'visit'
    const payload = { title: cafe.name, text: cafe.address, url: url.href }

    if (typeof navigator.share === 'function' && (typeof navigator.canShare !== 'function' || navigator.canShare(payload))) {
      sharing.current = true
      try {
        await navigator.share(payload)
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      } finally {
        sharing.current = false
      }
    }
    await copyText(url.href, 'Café link')
  }

  return <section className="visit-postcard" aria-label="With Love, From Austin.">
    <div className="postcard-stage" {...pointer}>
      <div className="postcard-tilt">
        <div className="postcard-card" data-flipped={flipped ? '' : undefined}>
          <div className="postcard-face postcard-front" inert={flipped} aria-hidden={flipped}>
            <div className="postcard-art">
              <img src="/images/austin-postcard.webp" alt="Illustrated view of the Austin skyline across Lady Bird Lake at sunset"
                srcSet="/images/austin-postcard-560.webp 560w, /images/austin-postcard.webp 1000w"
                sizes="(max-width: 820px) 90vw, (max-width: 1510px) 45vw, 660px"
                loading="lazy" decoding="async" width="1000" height="667" />
              <h3 className="postcard-greeting"><span>With Love,</span>{' '}<span>From Austin.</span></h3>
              <Postage />
            </div>
            <div className="postcard-imprint">
              <div className="brand postcard-wordmark"><WordmarkLockup /></div>
              <p>Lady Bird Lake <span>·</span> Austin, Texas</p>
            </div>
          </div>
          <div className="postcard-face postcard-back" id={back} inert={!flipped} aria-hidden={!flipped}>
            <div className="postcard-message">
              <p className="postcard-salutation">Bonjour, Austin.</p>
              <p>Come in for a coffee, something sweet, and a slow moment on South First. We’re glad you’re here.</p>
              <p className="postcard-signature">With love, Alice</p>
            </div>
            <address className="postcard-address">
              <strong>{cafe.name}</strong>
              {cafeAddress.map(line => <span key={line}>{line}</span>)}
            </address>
            <Postage />
          </div>
        </div>
      </div>
    </div>
    <div className="postcard-controls">
      <button type="button" className="action action-solid postcard-turn" aria-controls={back} aria-expanded={flipped}
        onClick={() => setFlipped(!flipped)}>
        {flipped ? 'Show postcard front' : 'Read the postcard'} <RotateCw size={16} aria-hidden="true" />
      </button>
      <div className="postcard-actions">
        <Action href={cafe.directions} external variant="text">Get Directions</Action>
        <button type="button" className="text-button postcard-tool" onClick={() => void copyText(cafeAddress.join('\n'), 'Address')}>
          <Copy size={16} aria-hidden="true" /> Copy Address
        </button>
        <button type="button" className="text-button postcard-tool" onClick={() => void shareCafe()}>
          <Share2 size={16} aria-hidden="true" /> Share Cafe
        </button>
      </div>
    </div>
    <p className="postcard-status" role="status">{feedback}</p>
    {manualCopy && <label className="postcard-manual-copy">
      {manualCopy.label}
      <input ref={copyInput} type="text" value={manualCopy.value.replaceAll('\n', ', ')} readOnly />
    </label>}
  </section>
}
