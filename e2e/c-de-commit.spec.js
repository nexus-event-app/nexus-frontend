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

const COUNTDOWN_WORDS = [
  { path: `/${GAME_SLUG.es}`, start: 'Empezar a jugar', go: '¡Ya!' },
  { path: `/ca/${GAME_SLUG.ca}`, start: 'Comença a jugar', go: 'Som-hi!' },
  { path: `/en/${GAME_SLUG.en}`, start: 'Start playing', go: 'Go!' },
]

for (const { path, start, go } of COUNTDOWN_WORDS) {
  test(`«${go}» de la cuenta atrás cabe dentro de su círculo`, async ({ page }) => {
    await page.goto(path)
    await page.getByRole('button', { name: start }).click()
    const word = page.getByRole('timer').getByText(go, { exact: true })
    await expect(word).toBeVisible({ timeout: 10_000 })
    const wordWidth = await word.evaluate((element) => element.offsetWidth)
    const ringBox = await page.getByRole('timer').locator('svg').boundingBox()
    expect(wordWidth).toBeLessThanOrEqual(ringBox.width * 0.8)
  })
}

test('en el móvil «Responder» queda a la derecha de «Siguiente» y en el ordenador a la izquierda', async ({
  page,
  isMobile,
}) => {
  await page.goto(`/${GAME_SLUG.es}`)
  await page.getByRole('button', { name: 'Empezar a jugar' }).click()
  await expect(page.getByText('Con la A')).toBeVisible({ timeout: 10_000 })
  const [answer, next] = await Promise.all([
    page.getByRole('button', { name: 'Responder', exact: true }).boundingBox(),
    page.getByRole('button', { name: 'Siguiente' }).boundingBox(),
  ])
  if (isMobile) expect(answer.x).toBeGreaterThan(next.x)
  else expect(answer.x).toBeLessThan(next.x)
})
