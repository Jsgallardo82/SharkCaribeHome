import { useEffect, useState } from 'react'
import { WINNERS } from '../data/content.js'
import { fetchPublicVentures, isSupabaseConfigured } from '../lib/supabase.js'
import './Winners.css'

const PODIUM_ORDER = [1, 0, 2]

function compactName(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
}

function logoForVenture(ventures, venture) {
  const needle = compactName(venture)
  if (!needle) return ''
  const hit = ventures.find((item) => {
    const name = compactName(item.name)
    if (!name) return false
    return name.includes(needle) || needle.includes(name)
  })
  return hit?.logo || ''
}

export default function Winners() {
  const [active, setActive] = useState(0)
  const [logos, setLogos] = useState({})
  const photo = WINNERS.photos[active]
  const places = PODIUM_ORDER.map((index) => WINNERS.places[index])

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let cancelled = false

    async function load() {
      try {
        const ventures = await fetchPublicVentures()
        if (cancelled) return
        const next = {}
        for (const winner of WINNERS.places) {
          next[winner.venture] = logoForVenture(ventures, winner.venture)
        }
        setLogos(next)
      } catch {
        if (!cancelled) setLogos({})
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section id="ganadores" className="winners">
      <div className="container winners__inner">
        <header className="winners__header">
          <p className="winners__eyebrow">{WINNERS.eyebrow}</p>
          <h2 className="winners__title">{WINNERS.title}</h2>
        </header>

        <figure className="winners__stage">
          <img src={photo.src} alt={photo.alt} className="winners__photo" />
        </figure>

        <div className="winners__thumbs" role="tablist" aria-label="Fotos de la premiación">
          {WINNERS.photos.map((item, i) => (
            <button
              key={item.src}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={`winners__thumb ${i === active ? 'is-active' : ''}`}
              aria-label={`Ver foto ${i + 1}`}
              onClick={() => setActive(i)}
            >
              <img src={item.src} alt="" />
            </button>
          ))}
        </div>

        <ol className="winners__podium">
          {places.map((winner) => (
            <li
              key={winner.place}
              className={`winners__place winners__place--${winner.tier}`}
            >
              <p className="winners__place-label">{winner.place}</p>
              {logos[winner.venture] ? (
                <span className="winners__logo">
                  <img src={logos[winner.venture]} alt={`Logo de ${winner.venture}`} />
                </span>
              ) : null}
              <p className="winners__name">{winner.name}</p>
              <p className="winners__venture">{winner.venture}</p>
              <p className="winners__amount">{winner.amount}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
