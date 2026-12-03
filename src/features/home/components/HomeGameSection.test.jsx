import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import HomeGameSection from './HomeGameSection'

describe('HomeGameSection', () => {
  it('presenta La C de commit con sus tres niveles y lleva a jugar', () => {
    renderWithProviders(<HomeGameSection />)
    expect(screen.getByRole('region', { name: 'Repasa conceptos jugando' })).toBeInTheDocument()
    expect(screen.getByText('Primeros pasos')).toBeInTheDocument()
    expect(screen.getByText('Junior')).toBeInTheDocument()
    expect(screen.getByText('Pro')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Jugar a La C de commit' })).toHaveAttribute('href', '/la-c-de-commit')
  })
})
