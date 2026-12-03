import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import HomeRoscoSection from './HomeRoscoSection'

describe('HomeRoscoSection', () => {
  it('presenta el rosco con sus tres niveles y lleva a jugar', () => {
    renderWithProviders(<HomeRoscoSection />)
    expect(screen.getByRole('region', { name: 'Repasa conceptos jugando' })).toBeInTheDocument()
    expect(screen.getByText('Primeros pasos')).toBeInTheDocument()
    expect(screen.getByText('Junior')).toBeInTheDocument()
    expect(screen.getByText('Pro')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Jugar a La C de commit' })).toHaveAttribute('href', '/rosco-del-commit')
  })
})
