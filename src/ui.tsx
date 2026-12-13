import { useEffect, useRef, type KeyboardEventHandler, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'

export function Monogram() {
  return <span className="monogram" aria-hidden="true"><span>A</span><span>P</span></span>
}

export function Wordmark({ footer = false }: { footer?: boolean }) {
  return <a className={footer ? 'brand brand-footer' : 'brand'} href="#home">
    <span className="brand-name">Alice <i>Poulain</i></span>{' '}<small>Café</small><span className="sr-only">, home</span>
  </a>
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><span aria-hidden="true" />{children}</p>
}

export function Action({ href, children, variant = 'solid', external = false, downward = false }: {
  href: string; children: ReactNode; variant?: 'solid' | 'outline' | 'text'; external?: boolean; downward?: boolean
}) {
  return <a className={'action action-' + variant} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
    <span>{children}</span>{downward ? <ArrowDownRight size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
  </a>
}

export function Modal({ children, onClose, className = '', label, onKeyDown }: {
  children: ReactNode; onClose: () => void; className?: string; label: string; onKeyDown?: KeyboardEventHandler<HTMLDialogElement>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => {
    dialog.current?.close()
    onClose()
  }
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    document.body.classList.add('dialog-open')
    return () => {
      element.close()
      document.body.classList.remove('dialog-open')
    }
  }, [])

  return <dialog ref={dialog} aria-label={label} className={'modal ' + className} onKeyDown={onKeyDown}
    onCancel={(event) => { event.preventDefault(); close() }}
    onClick={(event) => { if (event.target === event.currentTarget) close() }}>
    <div className="modal-inner">
      <button type="button" className="icon-button close" onClick={close} aria-label={'Close ' + label}><X size={23} /></button>
      {children}
    </div>
  </dialog>
}
