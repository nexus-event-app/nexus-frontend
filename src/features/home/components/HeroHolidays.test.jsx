import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import HeroHolidays from './HeroHolidays'

describe('HeroHolidays', () => {
  it('desea felices fiestas debajo de la ilustración navideña', () => {
    renderWithProviders(<HeroHolidays />)
    expect(screen.getByRole('figure')).toHaveTextContent('¡Felices fiestas!')
  })
})
