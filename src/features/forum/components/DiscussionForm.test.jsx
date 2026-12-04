import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import DiscussionForm from './DiscussionForm'

const EMPTY = { title: '', content: '', category: 'GENERAL', demoUrl: '', repoUrl: '' }

describe('DiscussionForm', () => {
  it('pide los enlaces solo al elegir Proyectos o Portfolio', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DiscussionForm initialValues={EMPTY} submitLabel="Publicar" onSubmit={vi.fn()} />)
    expect(screen.queryByLabelText('Enlace a la demo (opcional)')).not.toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText(/Categoría/), 'PROYECTOS')
    expect(screen.getByLabelText('Enlace a la demo (opcional)')).toBeInTheDocument()
    expect(screen.getByLabelText('Enlace al código (opcional)')).toBeInTheDocument()
  })

  it('envía los enlaces de un proyecto', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    renderWithProviders(
      <DiscussionForm initialValues={{ ...EMPTY, category: 'PROYECTOS' }} submitLabel="Publicar" onSubmit={onSubmit} />,
    )
    await user.type(screen.getByLabelText(/Título/), 'Mi app de recetas')
    await user.type(screen.getByLabelText(/Contenido/), 'Mi primer proyecto con React.')
    await user.type(screen.getByLabelText('Enlace a la demo (opcional)'), 'https://recetario.example.com')
    await user.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'PROYECTOS', demoUrl: 'https://recetario.example.com', repoUrl: '' }),
    )
  })
})
