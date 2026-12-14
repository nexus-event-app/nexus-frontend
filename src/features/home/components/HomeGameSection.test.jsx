import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GAME_NAME, GAME_SLUG } from '@/shared/config/gameName'
import { renderWithProviders } from '@/test/render'
import HomeGameSection from './HomeGameSection'

describe('HomeGameSection', () => {
  it('presenta el juego con sus temáticas publicadas, sus tres niveles y lleva a jugar', () => {
    renderWithProviders(<HomeGameSection />)
    expect(screen.getByRole('region', { name: 'Repasa conceptos jugando' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: GAME_NAME.es })).toBeInTheDocument()
    const levels = within(screen.getByRole('region', { name: 'Tres niveles en cada temática' }))
    expect(levels.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '1Primeros pasosPara empezar',
      '2JuniorInsignia de plata',
      '3ProInsignia de oro',
    ])
    expect(screen.getByRole('link', { name: `Jugar a ${GAME_NAME.es}` })).toHaveAttribute('href', `/${GAME_SLUG.es}`)
  })

  it('cada temática publicada lleva al juego con esa temática elegida', () => {
    renderWithProviders(<HomeGameSection />)
    const themes = within(screen.getByRole('navigation', { name: 'Elige tu temática' }))
    expect(themes.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      `/${GAME_SLUG.es}`,
      `/${GAME_SLUG.es}?tema=cyber`,
      `/${GAME_SLUG.es}?tema=frontend`,
      `/${GAME_SLUG.es}?tema=backend`,
    ])
    expect(themes.getByRole('link', { name: /Ciberseguridad/ })).toHaveTextContent('Phishing, VPN, HTTPS…')
    expect(themes.getByRole('link', { name: /Backend/ })).toHaveTextContent('JSON, GET, WHERE…')
    expect(themes.queryByRole('link', { name: /Datos/ })).not.toBeInTheDocument()
  })
})
