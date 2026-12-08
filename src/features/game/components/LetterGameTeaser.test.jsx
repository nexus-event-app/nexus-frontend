import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GAME_NAME, GAME_SLUG } from '@/shared/config/gameName'
import { renderWithProviders } from '@/test/render'
import LetterGameTeaser from './LetterGameTeaser'

describe('LetterGameTeaser', () => {
  it('presenta el juego con su nombre en teclas y lleva a jugar', () => {
    renderWithProviders(<LetterGameTeaser />)
    const title = screen.getByRole('heading', { level: 2, name: GAME_NAME.es })
    expect(title.querySelector('[aria-hidden="true"]')).toHaveTextContent(GAME_NAME.es.toUpperCase())
    expect(screen.getByRole('link', { name: /Jugar|Probar|Empezar/ })).toHaveAttribute('href', `/${GAME_SLUG.es}`)
  })
})
