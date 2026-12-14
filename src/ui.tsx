import { useEffect, useRef, type KeyboardEventHandler, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'
import { usePointerMotion } from './motion'

export function Monogram() {
  return <span className="monogram" aria-hidden="true"><span>A</span><span>P</span></span>
}

export function WordmarkLockup() {
  return <><span className="brand-name">Alice <i>Poulain</i></span>{' '}<small>Café</small></>
}

export function Wordmark({ footer = false, current = false }: { footer?: boolean; current?: boolean }) {
  return <a className={footer ? 'brand brand-footer' : 'brand'} href="#home" aria-current={current ? 'location' : undefined}>
    <WordmarkLockup /><span className="sr-only">, home</span>
  </a>
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><span aria-hidden="true" />{children}</p>
}

export function RevealLines({ first, second }: { first: ReactNode; second: ReactNode }) {
  return <span data-reveal="text">
    <span className="motion-line"><span>{first}</span></span>{' '}
    <span className="motion-line"><span>{second}</span></span>
  </span>
}

export function Action({ href, children, variant = 'solid', external = false, downward = false }: {
  href: string; children: ReactNode; variant?: 'solid' | 'outline' | 'text'; external?: boolean; downward?: boolean
}) {
  return <a className={'action action-' + variant} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
    <span>{children}</span>{downward
      ? <ArrowDownRight size={16} className="action-arrow arrow-down" aria-hidden="true" />
      : <ArrowUpRight size={16} className="action-arrow" aria-hidden="true" />}
  </a>
}

export function MagneticAction({ children, ...props }: Parameters<typeof Action>[0]) {
  const pointer = usePointerMotion<HTMLSpanElement>('magnet')
  return <span className="motion-magnet" {...pointer}><Action {...props}>{children}</Action></span>
}

export function Modal({ children, onClose, className = '', id, label, onKeyDown, open = true }: {
  children: ReactNode; onClose: () => void; className?: string; id?: string; label: string; onKeyDown?: KeyboardEventHandler<HTMLDialogElement>; open?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => {
    dialog.current?.close()
    onClose()
  }
  useEffect(() => {
    if (!open) return
    const element = dialog.current!
    element.showModal()
    document.body.classList.add('dialog-open')
    return () => {
      element.close()
      document.body.classList.remove('dialog-open')
    }
  }, [open])

  return <dialog ref={dialog} id={id} aria-label={label} className={'modal ' + className} onKeyDown={(event) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.key !== 'Tab') return
    const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [tabindex="0"]')]
    const edge = event.shiftKey ? controls[0] : controls.at(-1)
    if (document.activeElement !== edge) return
    event.preventDefault()
    const next = event.shiftKey ? controls.at(-1) : controls[0]
    next?.focus()
  }}
    onCancel={(event) => { event.preventDefault(); close() }}
    onClick={(event) => { if (event.target === event.currentTarget) close() }}>
    <div className="modal-inner">
      <button type="button" className="icon-button close" onClick={close} aria-label={'Close ' + label}><X size={23} aria-hidden="true" /></button>
      {children}
    </div>
  </dialog>
}
