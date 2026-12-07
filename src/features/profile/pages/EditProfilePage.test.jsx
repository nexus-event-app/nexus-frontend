import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { profileService } from '../services/profileService'
import EditProfilePage from './EditProfilePage'
import { GAME_NAME } from '@/shared/config/gameName'

const profile = {
  id: 7,
  name: 'Lucía Prueba',
  headline: '',
  bio: '',
  technologies: [],
  githubUrl: null,
  linkedinUrl: null,
  avatarUrl: null,
  memberSince: '2026-11-02T10:00:00',
  achievements: ['cyber-pro'],
  showAchievements: false,
}

describe('EditProfilePage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('las insignias empiezan sin mostrarse y, al marcarlas, salen en la vista previa y se guardan', async () => {
    vi.spyOn(profileService, 'getOwn').mockResolvedValue(profile)
    const update = vi.spyOn(profileService, 'update').mockResolvedValue({ ...profile, showAchievements: true })
    const user = userEvent.setup()
    renderWithProviders(<EditProfilePage />, { auth: { user: { id: 7, name: 'Lucía Prueba', emailVerified: true } } })

    const toggle = await screen.findByRole('checkbox', {
      name: new RegExp(`Mostrar mis insignias de ${GAME_NAME.es} en mi perfil público`),
    })
    expect(toggle).not.toBeChecked()
    expect(screen.queryByRole('list', { name: /Insignias/ })).not.toBeInTheDocument()

    await user.click(toggle)
    expect(screen.getByRole('list', { name: `Insignias de ${GAME_NAME.es}` })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Guardar perfil' }))
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ name: 'Lucía Prueba', showAchievements: true }))
  })
})
