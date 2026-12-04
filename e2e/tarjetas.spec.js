import { expect, test } from './fixtures.js'

async function clickArrowOf(page, card) {
  const hint = card.locator('footer [aria-hidden="true"]').last()
  await hint.scrollIntoViewIfNeeded()
  const box = await hint.boundingBox()
  const x = box.x + box.width - 12
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.click(x, y)
}

test.describe('La flecha de las tarjetas lleva a su página', () => {
  test.skip(({ isMobile }) => isMobile, 'En el móvil no hay ratón: se toca la tarjeta')

  test('noticia de la portada', async ({ page, signedIn }) => {
    expect(signedIn.id).toBeDefined()
    await page.goto('/')
    const card = page.locator('section[aria-labelledby="home-news"]').getByRole('article').first()
    await clickArrowOf(page, card)
    await expect(page).toHaveURL(/\/noticias\/\d+-[^/?]*$/)
  })

  test('noticia de la página de noticias', async ({ page, signedIn }) => {
    expect(signedIn.id).toBeDefined()
    await page.goto('/noticias')
    await clickArrowOf(page, page.getByRole('main').getByRole('article').first())
    await expect(page).toHaveURL(/\/noticias\/\d+-[^/?]*$/)
  })

  test('mensaje del foro en la portada', async ({ page }) => {
    await page.goto('/')
    const message = page.getByRole('region', { name: 'Últimos mensajes del foro' }).getByRole('article').first()
    await message.scrollIntoViewIfNeeded()
    const text = await message.getByText(/Bienvenida/).boundingBox()
    await page.mouse.click(text.x + 20, text.y + text.height / 2)
    await expect(page).toHaveURL(/\/foro\/23-hola-soy-lucia#comentario-50$/)
  })

  test('ruta de aprendizaje', async ({ page }) => {
    await page.goto('/rutas')
    const card = page.getByRole('list', { name: 'Rutas disponibles' }).getByRole('article').first()
    await clickArrowOf(page, card)
    await expect(page).toHaveURL(/\/rutas\/frontend$/)
  })
})
