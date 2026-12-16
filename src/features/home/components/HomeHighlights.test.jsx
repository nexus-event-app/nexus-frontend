import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import HomeHighlights from './HomeHighlights'

describe('HomeHighlights', () => {
  it('lleva al juego y a las píldoras desde sus tarjetas', () => {
    renderWithProviders(<HomeHighlights />)

    expect(screen.getByRole('heading', { level: 2, name: 'Aprende con nosotros' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Alfabyte' })).toHaveAttribute('href', '/alfabyte')
    expect(screen.getByRole('link', { name: 'Aprende algo nuevo cada día' })).toHaveAttribute('href', '/guias')
  })
})
