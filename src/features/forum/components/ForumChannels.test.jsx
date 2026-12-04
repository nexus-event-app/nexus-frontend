import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import ForumChannels from './ForumChannels'

describe('ForumChannels', () => {
  it('agrupa los temas en Comunidad, Aprender y Escaparate', () => {
    renderWithProviders(<ForumChannels />)
    const nav = screen.getByRole('navigation', { name: 'Temas del foro' })
    expect(within(nav).getByRole('list', { name: 'Comunidad' })).toHaveTextContent(
      'PresentacionesGeneralExperienciasNetworking',
    )
    expect(within(nav).getByRole('list', { name: 'Aprender' })).toHaveTextContent('Ayuda técnicaRecursos')
    expect(within(nav).getByRole('list', { name: 'Escaparate' })).toHaveTextContent('ProyectosPortfolio')
  })

  it('cada tema lleva a su lista y marca el que está abierto', () => {
    renderWithProviders(<ForumChannels category="PROYECTOS" />)
    const projects = screen.getByRole('link', { name: 'Proyectos' })
    expect(projects).toHaveAttribute('href', '/foro?categoria=proyectos')
    expect(projects).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Todos los temas' })).not.toHaveAttribute('aria-current')
  })
})
