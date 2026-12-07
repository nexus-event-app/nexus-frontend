import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import GuideForm from './GuideForm'

const GUIDE = {
  title: 'Mi primera píldora',
  slug: 'mi-primera-pildora',
  description: 'Escrita por la comunidad.',
  content: 'Texto.',
  category: 'COMUNIDAD',
  published: true,
  author: { id: 12, name: 'Marta Ruiz' },
}

describe('GuideForm', () => {
  it('guarda quién ha creado la píldora a partir del enlace de su perfil', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn(() => Promise.resolve())
    renderWithProviders(<GuideForm guide={{ ...GUIDE, author: undefined }} onSubmit={onSubmit} onCancel={() => {}} />)
    await user.type(screen.getByLabelText(/Creada por/), 'https://primercommit.es/ca/perfil/12-marta-ruiz')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ authorId: 12 }))
  })

  it('enseña quién la creó, deja quitarlo y avisa si el enlace no es de un perfil', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn(() => Promise.resolve())
    renderWithProviders(<GuideForm guide={GUIDE} onSubmit={onSubmit} onCancel={() => {}} />)
    const field = screen.getByLabelText(/Creada por/)
    expect(field.value).toMatch(/\/perfil\/12-marta-ruiz$/)
    expect(screen.getByText(/Ahora sale «Creada por Marta Ruiz»/)).toBeInTheDocument()

    await user.clear(field)
    await user.type(field, 'Marta Ruiz')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText(/Pega el enlace de su perfil/)).toBeInTheDocument()

    await user.clear(field)
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ authorId: null }))
  })
})
