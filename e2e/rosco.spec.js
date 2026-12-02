import { expect, expectAccessible, test } from './fixtures.js'

for (const theme of ['light', 'dark']) {
  test.describe(`El rosco del commit en tema ${theme === 'light' ? 'claro' : 'oscuro'}`, () => {
    test.use({ colorScheme: theme })

    test('se juega con el teclado, marca aciertos y fallos y cumple WCAG 2.2 AA', async ({ page }) => {
      await page.goto('/rosco-del-commit')
      await page.getByRole('button', { name: 'Empezar el rosco' }).click()
      await expect(page.getByText('Empieza por A')).toBeVisible()
      await page.getByLabel('Tu respuesta para la letra A').fill('API')
      await page.keyboard.press('Enter')
      await expect(page.getByText('A: acertada')).toBeAttached()
      await page.getByLabel('Tu respuesta para la letra B').fill('error')
      await page.keyboard.press('Enter')
      await expect(page.getByText('B: fallada')).toBeAttached()
      await expect(page.getByLabel('Tu respuesta para la letra C')).toBeFocused()
      await expectAccessible(page)
    })
  })
}
