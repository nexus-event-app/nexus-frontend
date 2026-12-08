import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GAME_NAME } from '@/shared/config/gameName'
import { renderWithProviders } from '@/test/render'
import GameWordmark from './GameWordmark'

describe('GameWordmark', () => {
  it('pinta el nombre del juego en teclas y lo lee entero, no letra a letra', () => {
    renderWithProviders(
      <h1>
        <GameWordmark />
      </h1>,
    )
    expect(screen.getByRole('heading', { level: 1, name: GAME_NAME.es })).toBeInTheDocument()
    const keys = screen.getByRole('heading').querySelector('[aria-hidden="true"]')
    expect(keys.textContent).toBe(GAME_NAME.es.toUpperCase())
  })
})
