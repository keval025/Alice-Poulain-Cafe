import { useEffect, useRef, type KeyboardEventHandler, type PointerEvent, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react'

export function Fleur({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 40 42" width="32" height="34" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
    <path d="M20 39c0-13 0-26 0-34m0 28c-9 0-13-8-12-14 8 1 11 5 12 14Zm0 0c9 0 13-8 12-14-8 1-11 5-12 14ZM20 22c-7-4-7-11 0-18 7 7 7 14 0 18ZM13 36h14"/>
  </svg>
}

export function Wordmark({ footer = false }: { footer?: boolean }) {
  return <a className={footer ? 'brand brand-footer' : 'brand'} href="#home" aria-label="Alice Poulain Cafe, home">
    <span>Alice Poulain</span><small>— CAFÉ —</small>
  </a>
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><span aria-hidden="true" />{children}</p>
}

export function Action({ href, children, variant = 'solid', external = false, downward = false }: {
  href: string; children: ReactNode; variant?: 'solid' | 'outline' | 'text'; external?: boolean; downward?: boolean
}) {
  function move(event: PointerEvent<HTMLAnchorElement>) {
    if (!matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
    const anchor = event.currentTarget
    const box = anchor.getBoundingClientRect()
    anchor.style.setProperty('--mx', (event.clientX - box.left - box.width / 2) * .12 + 'px')
    anchor.style.setProperty('--my', (event.clientY - box.top - box.height / 2) * .20 + 'px')
  }

  return <a className={'action action-' + variant} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
    onPointerMove={variant === 'text' ? undefined : move} onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty('--mx')
      event.currentTarget.style.removeProperty('--my')
    }}>
    <span>{children}</span>{downward ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}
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
