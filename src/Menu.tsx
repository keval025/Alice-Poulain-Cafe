import { useRef, useState } from 'react'
import { ArrowUpRight, Coffee, Search, X } from 'lucide-react'
import { photos, price, type MenuItem } from './content'
import { type useMenu } from './data'
import { Eyebrow, Modal } from './ui'

type MenuSource = ReturnType<typeof useMenu>

function ItemDetails({ item, demo, close }: { item: MenuItem; demo: boolean; close: () => void }) {
  return <Modal label={item.name} onClose={close} className="item-dialog">
    {item.image && <img src={item.image} alt={item.name + (demo ? ', illustrative photograph' : '')} />}
    <div className="item-dialog-copy">
      <Eyebrow>{demo ? 'Sample menu · ' + item.category : item.category}</Eyebrow>
      <h3>{item.name}</h3>
      {item.description && <p>{item.description}</p>}
      {item.ingredients && <p><strong>Ingredients</strong> {item.ingredients}</p>}
      {item.dietary && item.dietary.length > 0 && <p className="dietary">{item.dietary.join(' · ')}</p>}
      <strong className="price">{price(item.price)}</strong>
    </div>
  </Modal>
}

export function MenuSection({ menu }: { menu: MenuSource }) {
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState<MenuItem>()
  const [selected, setSelected] = useState<MenuItem>()
  const searchInput = useRef<HTMLInputElement>(null)
  const categories = [...new Set(menu.items.map((item) => item.category))]
  const search = query.trim().toLocaleLowerCase()
  const filtered = menu.items.filter((item) => (!category || item.category === category) &&
    [item.name, item.description, item.category, ...item.dietary ?? []].some((value) => value?.toLocaleLowerCase().includes(search)))
  const display = (preview && filtered.includes(preview) && preview.image ? preview : filtered.find((item) => item.image))
  const demo = menu.status === 'demo'

  return <section className="menu-section section-space paper" id="menu" aria-labelledby="menu-title">
    <div className="wrap menu-sheet">
      <div className="menu-masthead">
        <div className="menu-heading"><Eyebrow>Alice Poulain Café</Eyebrow><h2 id="menu-title">The café <em>menu.</em></h2></div>
        <figure className="menu-photo">
          <img key={display?.image} src={display?.image || photos.cup.src} alt="" loading="lazy" width="620" height="700" />
          <figcaption>{display?.name || 'Coffee, slowly.'}</figcaption>
        </figure>
      </div>
      <div className="menu-main">
        <div className="menu-tools">
          <div className="categories" role="group" aria-label="Filter by category">
            {['', ...categories].map((name) => <button type="button" key={name} aria-pressed={name === category}
              onClick={() => { setCategory(name); setPreview(undefined) }}>{name || 'All'}</button>)}
          </div>
          <div className="search">
            <label htmlFor="menu-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Search the menu</span></label>
            <input ref={searchInput} id="menu-search" type="search" placeholder="Search menu" value={query} onChange={(event) => setQuery(event.target.value)} />
            {query && <button type="button" className="icon-button" aria-label="Clear menu search" onClick={() => { setQuery(''); searchInput.current?.focus() }}><X size={16} /></button>}
          </div>
        </div>
        {demo && <p className="sample-note">Sample menu · Items and prices are illustrative.</p>}
        {menu.status === 'loading' && <div role="status" className="skeleton"><span>Loading the menu…</span>{[1, 2, 3].map((i) => <i key={i} />)}</div>}
        {menu.status === 'error' && <div role="status" className="state"><p>The café menu is temporarily unavailable.</p><button type="button" className="text-button" onClick={menu.retry}>Try again</button></div>}
        {(menu.status === 'ready' || demo) && <>
          <div className="sr-only" role="status">{filtered.length} menu {filtered.length === 1 ? 'item' : 'items'}</div>
          {filtered.length === 0 ? <div className="state"><p>{menu.items.length ? 'No items match your search.' : 'The café menu will be available here soon.'}</p>{menu.items.length > 0 &&
            <button type="button" className="text-button" onClick={() => {
              setQuery('')
              setCategory('')
              searchInput.current?.focus()
            }}>Show all items</button>}</div> :
            <ul className="menu-list" key={category}>
              {filtered.map((item) => <li key={item.id}>
                <button className="menu-row" type="button" onPointerEnter={() => setPreview(item)} onFocus={() => setPreview(item)} onClick={() => setSelected(item)}>
                  <span><strong>{item.name}</strong>{item.featured && <span className="item-star"><span className="sr-only">Featured</span><span aria-hidden="true">✦</span></span>}
                    {item.description && <small>{item.description}</small>}
                    {item.dietary && item.dietary.length > 0 && <span className="dietary">{item.dietary.join(' · ')}</span>}
                  </span>
                  <span className="row-price">{price(item.price)}<ArrowUpRight size={16} /></span>
                </button>
              </li>)}
            </ul>}
        </>}
      </div>
    </div>
    {selected && <ItemDetails item={selected} demo={demo} close={() => setSelected(undefined)} />}
  </section>
}

export function Favorites({ menu }: { menu: MenuSource }) {
  const [selected, setSelected] = useState<MenuItem>()
  const favorites = menu.items.filter((item) => item.featured)
  if (!favorites.length) return null
  return <section className="favorites wrap section-space" aria-labelledby="favorites-title">
    <div className="section-heading favorites-heading">
      <h2 id="favorites-title">Café <em>favorites.</em></h2>
      {menu.status === 'demo' && <span className="sample-note">From the sample menu</span>}
    </div>
    <div className="favorites-grid">
      {favorites.map((item) => <button className="favorite" key={item.id} type="button" onClick={() => setSelected(item)}>
        <span className="favorite-photo">{item.image ? <img src={item.image} alt="" loading="lazy" width="640" height="480" /> : <Coffee size={46} strokeWidth={.9} />}<span className="favorite-arrow"><ArrowUpRight size={20} /></span></span>
        <span className="favorite-category">{item.category}</span>
        <span className="favorite-line"><strong>{item.name}</strong><span className="price">{price(item.price)}</span></span>
        <span className="favorite-description">{item.description}</span>
      </button>)}
    </div>
    {selected && <ItemDetails item={selected} demo={menu.status === 'demo'} close={() => setSelected(undefined)} />}
  </section>
}
