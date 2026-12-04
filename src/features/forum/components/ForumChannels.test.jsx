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

  it('cada tema lleva a su chat, Presentaciones es el primero y marca el que está abierto', () => {
    renderWithProviders(<ForumChannels category="PROYECTOS" />)
    const projects = screen.getByRole('link', { name: 'Proyectos' })
    expect(projects).toHaveAttribute('href', '/foro?categoria=proyectos')
    expect(projects).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('link')[0]).toHaveAccessibleName('Presentaciones')
    expect(screen.getByRole('link', { name: 'Presentaciones' })).toHaveAttribute('href', '/foro')
    expect(screen.queryByRole('link', { name: 'Todos los temas' })).not.toBeInTheDocument()
  })

  it('sin tema elegido abre Presentaciones', () => {
    renderWithProviders(<ForumChannels />)
    expect(screen.getByRole('link', { name: 'Presentaciones' })).toHaveAttribute('aria-current', 'page')
  })

  it('avisa de los temas con mensajes nuevos', () => {
    renderWithProviders(<ForumChannels fresh={new Set(['RECURSOS'])} />)
    expect(screen.getByRole('link', { name: /^Recursos\W+mensajes nuevos$/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'General' })).toBeInTheDocument()
  })
})
