import { useEffect, useState } from 'react'
import { SPECIAL_MENTIONS } from '../data/content.js'
import { fetchPublicVentures, isSupabaseConfigured } from '../lib/supabase.js'
import './Mentions.css'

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
  let best = null
  let bestLen = 0
  for (const item of ventures) {
    const name = compactName(item.name)
    if (!name) continue
    if (!name.includes(needle) && !needle.includes(name)) continue
    if (name.length > bestLen) {
      best = item
      bestLen = name.length
    }
  }
  return best?.logo || ''
}

export default function Mentions() {
  const [logos, setLogos] = useState({})

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let cancelled = false

    async function load() {
      try {
        const ventures = await fetchPublicVentures()
        if (cancelled) return
        const next = {}
        for (const category of SPECIAL_MENTIONS.categories) {
          for (const venture of category.ventures) {
            next[venture] = logoForVenture(ventures, venture)
          }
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
    <section id="menciones" className="mentions">
      <div className="container mentions__inner">
        <header className="mentions__header">
          <p className="mentions__eyebrow">{SPECIAL_MENTIONS.eyebrow}</p>
          <h2 className="mentions__title">{SPECIAL_MENTIONS.title}</h2>
        </header>

        <ul className="mentions__list">
          {SPECIAL_MENTIONS.categories.map((category) => (
            <li key={category.label} className="mentions__card">
              <h3 className="mentions__label">
                <span aria-hidden="true">{category.emoji}</span>
                {category.label}
              </h3>
              <ul className="mentions__ventures">
                {category.ventures.map((venture) => (
                  <li key={venture}>
                    {logos[venture] ? (
                      <img src={logos[venture]} alt="" />
                    ) : null}
                    {venture}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
