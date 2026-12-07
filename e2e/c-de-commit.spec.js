import { expect, expectAccessible, test } from './fixtures.js'
import { GAME_NAME, GAME_SLUG } from '../src/shared/config/gameName.js'

for (const theme of ['light', 'dark']) {
  test.describe(`${GAME_NAME.es} en tema ${theme === 'light' ? 'claro' : 'oscuro'}`, () => {
    test.use({ colorScheme: theme })

    test('las respuestas caen en el teclado, se destapan al final y cumple WCAG 2.2 AA', async ({ page, api }) => {
      await page.goto(`/${GAME_SLUG.es}`)
      await expect(page.getByRole('heading', { level: 1, name: GAME_NAME.es })).toBeVisible()
      await expectAccessible(page)
      await page.getByRole('button', { name: 'Empezar a jugar' }).click()
      await expect(page.getByRole('timer')).toBeVisible()
      await expect(page.getByText('Con la A')).toBeVisible({ timeout: 10_000 })
      await page.getByLabel('Tu respuesta para la letra A').fill('API')
      await page.keyboard.press('Enter')
      const keyboard = page.getByRole('figure', { name: 'Teclado de respuestas' })
      await expect(keyboard.getByText('API')).toBeVisible()
      await page.getByLabel('Tu respuesta para la letra B').fill('error')
      await page.keyboard.press('Enter')
      await page.getByRole('button', { name: 'Siguiente' }).click()
      await expect(page.getByLabel('Tu respuesta para la letra D')).toBeFocused()
      await expectAccessible(page)

      await page.getByRole('button', { name: 'Terminar la partida' }).click()
      await expect(page.getByRole('heading', { name: '¡Casi lo tienes!' })).toBeVisible({ timeout: 20_000 })
      const graded = JSON.parse(api.calls.find((call) => call.path === '/api/game/results').body)
      expect(graded).toEqual({ levelId: 'basics', language: 'es', answers: { A: 'API', B: 'error' } })
      await keyboard.getByRole('button', { name: /B: fallada/ }).click()
      await expect(page.getByRole('complementary', { name: 'Ver la pregunta de la B' })).toContainText('bug')
      await expectAccessible(page)
    })
  })
}
