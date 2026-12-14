import { useId, useState } from 'react'
import { ArrowUpRight, Coffee, Croissant, CupSoda, Plus, Sparkles, Sunrise } from 'lucide-react'
import { photos, price, type MenuItem } from './content'
import './coffee-mood.css'

const moods = [
  { id: 'slow', label: 'A Slow Morning', Icon: Sunrise, categories: ['coffee', 'coffees', 'brewed coffee', 'filter coffee', 'pour over', 'drip coffee'] },
  { id: 'sweet', label: 'Something Sweet', Icon: Croissant, categories: ['pastry', 'pastries', 'sweet pastries', 'dessert', 'desserts', 'sweets'] },
  { id: 'energy', label: 'A Little Energy', Icon: Sparkles, categories: ['espresso', 'espresso drinks', 'espresso beverages'] },
  { id: 'cozy', label: 'A Cozy Afternoon', Icon: Coffee, categories: ['tea', 'teas', 'hot tea', 'hot chocolate'] },
  { id: 'refreshing', label: 'Something Refreshing', Icon: CupSoda, categories: ['iced drinks', 'cold drinks', 'iced coffee', 'iced tea', 'cold brew', 'lemonade'] },
]

function categoryKey(category: string) {
  return category.toLowerCase().trim().replace(/[\s\-‐‑–—]+/g, ' ')
}

export function CoffeeMood({ items, onOpenItem }: { items: MenuItem[]; onOpenItem: (item: MenuItem) => void }) {
  const name = useId()
  const [selected, setSelected] = useState('')
  const available = moods.map(mood => ({
    ...mood,
    items: items.filter(item => mood.categories.includes(categoryKey(item.category))).slice(0, 3),
  })).filter(mood => mood.items.length)
  const result = available.find(mood => mood.id === selected)

  if (!available.length) return null

  return <details className="coffee-mood">
    <summary>
      <span className="mood-title">What's Your <em>Coffee Mood?</em></span>
      <Plus className="mood-toggle" size={20} aria-hidden="true" />
    </summary>
    <div className="mood-body">
      <figure className="mood-photo">
        <img src={photos.cup.src} alt="" width="716" height="535" loading="lazy" decoding="async" />
        <figcaption>Illustrative photography</figcaption>
      </figure>
      <div className="mood-content">
        <fieldset className="mood-choices">
          <legend>Choose a mood</legend>
          <div className="mood-options">
            {available.map(({ id, label, Icon }) => <label className="mood-option" key={id}>
              <input className="sr-only" name={name} type="radio" value={id} checked={selected === id} onChange={() => setSelected(id)} />
              <span><Icon size={18} aria-hidden="true" />{label}</span>
            </label>)}
          </div>
        </fieldset>
        <p className="sr-only" role="status">{result && `${result.items.length} ${result.items.length === 1 ? 'suggestion' : 'suggestions'} for ${result.label}.`}</p>
        {result && <ul className="mood-results" key={result.id} role="list" aria-label={'Menu suggestions for ' + result.label}>
          {result.items.map(item => <li key={item.id}>
            <button type="button" aria-haspopup="dialog" onClick={event => {
              event.currentTarget.focus({ preventScroll: true })
              onOpenItem(item)
            }}>
              <span><strong>{item.name}</strong><small>{item.category}</small></span>
              <span className="mood-result-price">{price(item.price)} <ArrowUpRight size={16} aria-hidden="true" /></span>
            </button>
          </li>)}
        </ul>}
      </div>
    </div>
  </details>
}
