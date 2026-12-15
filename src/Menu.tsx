import { lazy, Suspense, useRef, useState } from 'react'
import { ArrowUpRight, Coffee, Search, X } from 'lucide-react'
import { cafe, price, type MenuItem } from './content'
import { type useMenu } from './data'
import { Action, Eyebrow, Modal } from './ui'
import { MenuPreview, useDesktopMenuPreview } from './MenuPreview'
import { bundledImageSources } from './GalleryImage'
import './menu.css'

type MenuSource = ReturnType<typeof useMenu>
const CoffeeMood = lazy(async () => {
  try {
    const { CoffeeMood } = await import('./CoffeeMood')
    return { default: CoffeeMood }
  } catch {
    return { default: () => <p role="status">Coffee Mood is temporarily unavailable.</p> }
  }
})

function ItemPhoto({ image, name, demo }: { image: string; name: string; demo: boolean }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className="item-dialog-photo item-dialog-no-photo">Photograph unavailable</div>
  return <img className="item-dialog-photo" src={image} alt={name + (import.meta.env.CAFE_DEV_SAMPLES && demo ? ', illustrative photograph' : '')}
    srcSet={bundledImageSources(image)} sizes="(max-width: 630px) 100vw, 28rem"
    width="680" height="560" decoding="async" onError={() => setFailed(true)} />
}

function ItemDetails({ item, demo, close }: { item: MenuItem; demo: boolean; close: () => void }) {
  return <Modal label={item.name} onClose={close} className={'item-dialog' + (item.image ? ' item-dialog-with-photo' : '')}>
    {item.image && <div className="item-dialog-media"><ItemPhoto image={item.image} name={item.name} demo={demo} /></div>}
    <div className="item-dialog-copy">
      <Eyebrow>{import.meta.env.CAFE_DEV_SAMPLES && demo ? 'Sample menu · ' + item.category : item.category}</Eyebrow>
      <h3>{item.name}</h3>
      <p className="price">{price(item.price)}</p>
      {item.description && <p>{item.description}</p>}
      {(item.ingredients || !!item.dietary?.length) && <dl className="item-dialog-notes">
        {item.ingredients && <div><dt>Ingredients</dt><dd>{item.ingredients}</dd></div>}
        {!!item.dietary?.length && <div><dt>Dietary information</dt><dd>{item.dietary.join(' · ')}</dd></div>}
      </dl>}
    </div>
  </Modal>
}

function searchText(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase()
}

export function MenuSection({ menu }: { menu: MenuSource }) {
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [diet, setDiet] = useState('')
  const [previewId, setPreviewId] = useState<string>()
  const [selected, setSelected] = useState<MenuItem>()
  const searchInput = useRef<HTMLInputElement>(null)
  const menuSection = useRef<HTMLElement>(null)
  const desktop = useDesktopMenuPreview()
  const categories = [...new Set(menu.items.map((item) => item.category))]
  const dietaryOptions = [...new Set(menu.items.flatMap((item) => item.dietary ?? []).filter(Boolean))]
  const words = searchText(query.trim()).split(/\s+/).filter(Boolean)
  const filtered = menu.items.filter((item) => {
    if (category && item.category !== category) return false
    if (diet && !item.dietary?.includes(diet)) return false
    const text = searchText([item.name, item.description, item.category, ...(item.dietary ?? [])].join(' '))
    return words.every((word) => text.includes(word))
  })
  const display = filtered.find((item) => item.id === previewId) ??
    filtered.find((item) => item.featured && item.image) ??
    filtered.find((item) => item.image) ??
    filtered.find((item) => item.featured) ??
    filtered[0]
  const demo = import.meta.env.CAFE_DEV_SAMPLES && menu.status === 'demo'

  return <section className="menu-section section-space paper" data-link-only={menu.status === 'unavailable' ? '' : undefined}
    id="menu" tabIndex={-1} aria-labelledby="menu-title" ref={menuSection}>
    <div className="wrap menu-sheet">
      <header className="menu-masthead">
        <Eyebrow>Alice Poulain Café</Eyebrow>
        <h2 id="menu-title">The café <em>menu.</em></h2>
        {demo && <p className="sample-note">Sample menu · Development demo. Items, prices, and photography are illustrative.</p>}
      </header>
      <div className={'menu-spread' + (desktop && (menu.items.length || menu.status === 'loading') ? ' menu-spread-with-preview' : '')}>
        <div className="menu-main">
          {menu.items.length > 0 && <div className="menu-tools">
            <div className="categories" role="group" aria-label="Filter by category">
              {['', ...categories].map((name) => <button type="button" key={name} aria-pressed={name === category}
                onClick={() => { setCategory(name); setPreviewId(undefined) }}>{name || 'All'}</button>)}
            </div>
            <div className="menu-query">
              <div className="search">
                <label htmlFor="menu-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Search the menu</span></label>
                <input ref={searchInput} id="menu-search" type="search" placeholder="Search menu" value={query}
                  onChange={(event) => { setQuery(event.target.value); setPreviewId(undefined) }} />
                {query && <button type="button" className="icon-button" aria-label="Clear menu search" onClick={() => { setQuery(''); searchInput.current?.focus() }}><X size={16} /></button>}
              </div>
              {dietaryOptions.length > 0 && <label className="menu-diet" htmlFor="menu-diet">
                <span className="sr-only">Filter by dietary information</span>
                <select id="menu-diet" value={diet} onChange={(event) => { setDiet(event.target.value); setPreviewId(undefined) }}>
                  <option value="">Dietary information</option>
                  {dietaryOptions.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>}
            </div>
          </div>}
          <p role="status">
            {menu.status === 'loading' && 'Loading the menu…'}
            {menu.status === 'empty' && 'The café menu will be available here soon.'}
            {menu.status === 'error' && 'The café menu is temporarily unavailable.'}
          </p>
          {menu.status === 'loading' && <div className="skeleton" aria-hidden="true">{[1, 2, 3].map((i) => <i key={i} />)}</div>}
          {(menu.status === 'unavailable' || menu.status === 'empty' || menu.status === 'error') && <div className="state">
            {menu.status === 'error' && <button type="button" className="text-button"
              onClick={() => { menuSection.current?.focus({ preventScroll: true }); menu.retry() }}>Try again</button>}
            <div className="menu-external">
              <p>Browse the café’s current offerings and prices.</p>
              <Action href={cafe.hoursSource} external>View the current menu on Toast</Action>
            </div>
          </div>}
          {(menu.status === 'ready' || demo) && <>
            <div className="sr-only" role="status">{filtered.length} menu {filtered.length === 1 ? 'item' : 'items'}</div>
            {filtered.length === 0 ? <div className="state"><p>No items match your search.</p>
              <button type="button" className="text-button" onClick={() => {
                setQuery('')
                setCategory('')
                setDiet('')
                setPreviewId(undefined)
                searchInput.current?.focus()
              }}>Show all items</button></div> :
              <ul className="menu-list" key={category}>
                {filtered.map((item) => <li key={item.id}>
                  <button className="menu-row" type="button" aria-haspopup="dialog" data-previewed={desktop && display?.id === item.id ? '' : undefined}
                    onPointerEnter={(event) => { if (desktop && event.pointerType === 'mouse') setPreviewId(item.id) }}
                    onFocus={() => { if (desktop) setPreviewId(item.id) }}
                    onClick={(event) => { event.currentTarget.focus({ preventScroll: true }); setSelected(item) }}>
                    <span><strong>{item.name}</strong>{item.featured && <span className="item-star"><span className="sr-only"> Featured</span><span aria-hidden="true">✦</span></span>}
                      {item.description && <small>{item.description}</small>}
                      {item.dietary && item.dietary.length > 0 && <span className="dietary">{item.dietary.join(' · ')}</span>}
                    </span>
                    <span className="row-price">{price(item.price)}<ArrowUpRight size={16} aria-hidden="true" /></span>
                  </button>
                </li>)}
              </ul>}
          </>}
        </div>
        {desktop && display && <MenuPreview key={display.image ? 'with-photo' : 'without-photo'} item={display} />}
        {desktop && menu.status === 'loading' && <div className="menu-photo-skeleton" aria-hidden="true" />}
      </div>
      {menu.status === 'ready' && <Suspense fallback={null}><CoffeeMood items={menu.items} onOpenItem={setSelected} /></Suspense>}
    </div>
    {selected && <ItemDetails item={selected} demo={demo} close={() => setSelected(undefined)} />}
  </section>
}

function FavoritePhoto({ image }: { image?: string }) {
  const [failed, setFailed] = useState(false)
  return image && !failed
    ? <img src={image} alt="" loading="lazy" width="640" height="480" data-reveal="image" onError={() => setFailed(true)} />
    : <Coffee size={46} strokeWidth={.9} aria-hidden="true" />
}

export function Favorites({ menu }: { menu: MenuSource }) {
  const [selected, setSelected] = useState<MenuItem>()
  const favorites = menu.items.filter((item) => item.featured)
  const demo = import.meta.env.CAFE_DEV_SAMPLES && menu.status === 'demo'
  if (!favorites.length) return null
  return <section className="favorites wrap section-space" aria-labelledby="favorites-title">
    <div className="section-heading favorites-heading">
      <h2 id="favorites-title">Café <em>favorites.</em></h2>
      {demo && <span className="sample-note">From the sample menu</span>}
    </div>
    <div className="favorites-grid">
      {favorites.map((item) => <button className="favorite" key={item.id} type="button" aria-haspopup="dialog"
        onClick={(event) => { event.currentTarget.focus({ preventScroll: true }); setSelected(item) }}>
        <span className="favorite-photo"><FavoritePhoto key={item.image} image={item.image} /><span className="favorite-arrow"><ArrowUpRight size={20} /></span></span>
        <span className="favorite-category">{item.category}</span>
        <span className="favorite-line"><strong>{item.name}</strong><span className="price">{price(item.price)}</span></span>
        <span className="favorite-description">{item.description}</span>
      </button>)}
    </div>
    {selected && <ItemDetails item={selected} demo={demo} close={() => setSelected(undefined)} />}
  </section>
}
