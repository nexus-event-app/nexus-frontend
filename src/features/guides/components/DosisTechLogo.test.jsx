import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import DosisTechLogo from './DosisTechLogo'

describe('DosisTechLogo', () => {
  it('se lee como Dosis tech', () => {
    renderWithProviders(
      <h2>
        <DosisTechLogo />
      </h2>,
    )

    expect(screen.getByRole('heading', { name: 'Dosis tech' })).toBeInTheDocument()
  })
})
