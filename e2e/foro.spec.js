import { forumMessages } from './data.js'
import { expect, expectAccessible, test } from './fixtures.js'

const json = (body, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) })

test.describe('Foro como chat', () => {
  test('abre en Presentaciones con los temas a la izquierda', async ({ page, isMobile }) => {
    await page.goto('/foro')
    const channels = page.getByRole('navigation', { name: 'Temas del foro' })
    await expect(channels.getByRole('link', { name: /^Presentaciones/ })).toHaveAttribute('aria-current', 'page')
    await expect(channels.getByRole('link', { name: 'Todos los temas' })).toHaveCount(0)
    const chat = page.getByRole('list', { name: 'Mensajes de Presentaciones' })
    await expect(chat).toContainText(forumMessages[0].content)
    if (!isMobile) {
      const nav = await channels.boundingBox()
      const list = await chat.boundingBox()
      expect(nav.x + nav.width).toBeLessThanOrEqual(list.x)
    }
  })

  test('sin cuenta se lee pero para escribir hay que entrar', async ({ page }) => {
    await page.goto('/foro')
    await expect(page.getByRole('list', { name: 'Mensajes de Presentaciones' })).toContainText('¡Bienvenida!')
    await expect(page.getByRole('textbox')).toHaveCount(0)
    await expect(page.getByText(/Para escribir y dar me gusta, entra con tu cuenta/)).toBeVisible()
  })

  test('con cuenta se escribe directamente sin formulario de nueva discusión', async ({ page, api, signedIn }) => {
    expect(signedIn.id).toBeTruthy()
    api.on('POST', '/api/forum/messages', () =>
      json(
        {
          ...forumMessages[0],
          id: 24,
          discussionId: 24,
          discussionSlug: 'me-presento',
          content: 'Me presento: aprendo React y busco equipo',
          createdAt: '2026-11-03T09:00:00',
        },
        201,
      ),
    )
    await page.goto('/foro')
    const box = page.getByRole('textbox', { name: 'Escribe un mensaje en Presentaciones' })
    await box.fill('Me presento: aprendo React y busco equipo')
    await box.press('Enter')

    await expect(page.getByRole('list', { name: 'Mensajes de Presentaciones' })).toContainText(
      'Me presento: aprendo React y busco equipo',
    )
    await expect(box).toHaveValue('')
    const sent = api.calls.find((call) => call.method === 'POST' && call.path === '/api/forum/messages')
    expect(JSON.parse(sent.body)).toMatchObject({ category: 'PRESENTACIONES', replyToKind: null, replyToId: null })
  })

  test('responder cita el mensaje y se envía como respuesta', async ({ page, api, signedIn }) => {
    expect(signedIn.id).toBeTruthy()
    await page.goto('/foro')
    await page.getByRole('button', { name: 'Responder a Marta Ejemplo' }).click()
    await expect(page.getByText(/Respondiendo a/)).toContainText('Marta Ejemplo')
    const box = page.getByRole('textbox', { name: 'Escribe un mensaje en Presentaciones' })
    await expect(box).toBeFocused()
    await box.fill('¡Gracias, Marta!')
    await box.press('Enter')
    await expect
      .poll(() => api.calls.find((call) => call.method === 'POST' && call.path === '/api/forum/messages')?.body)
      .toContain('"replyToKind":"COMMENT","replyToId":50')
  })

  test('cambiar de tema abre su chat y la dirección antigua de nueva discusión lleva al foro', async ({
    page,
    api,
  }) => {
    await page.goto('/foro')
    await page
      .getByRole('navigation', { name: 'Temas del foro' })
      .getByRole('link', { name: /^Proyectos/ })
      .click()
    await expect(page).toHaveURL(/\/foro\?categoria=proyectos$/)
    await expect(page.getByRole('heading', { name: 'Proyectos', level: 2 })).toBeVisible()
    await expect(page.getByText('Aún no hay mensajes en Proyectos')).toBeVisible()
    await expect.poll(() => api.calls.some((call) => call.path === '/api/forum/channels/PROYECTOS/messages')).toBe(true)

    await page.goto('/foro/nueva?categoria=ayuda-tecnica')
    await expect(page).toHaveURL(/\/foro\?categoria=ayuda-tecnica$/)
  })

  test('las conversaciones antiguas siguen abriendo por su dirección', async ({ page }) => {
    await page.goto('/foro/21-por-donde-empiezo-con-java')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('¿Por dónde empiezo con Java?')
    await expect(page.getByRole('button', { name: /mejor respuesta/ })).toHaveCount(0)
    await expect(page.getByRole('link', { name: /Ir al chat de Ayuda técnica/ })).toHaveAttribute(
      'href',
      '/foro?categoria=ayuda-tecnica',
    )
    await expectAccessible(page)
  })

  test('un mensaje con varios párrafos se lee entero en su columna', async ({ page, api }) => {
    const paragraphs = [
      'Cada semana añadimos las más votadas al glosario.',
      '¡Dale me gusta a las que también quieras!',
    ]
    api.on('GET', /^\/api\/forum\/channels\/GENERAL\/messages$/, () =>
      json({
        messages: [{ ...forumMessages[0], category: 'GENERAL', replyTo: null, content: paragraphs.join('\n\n') }],
        hasMore: false,
      }),
    )
    await page.goto('/foro?categoria=general')
    const message = page.getByRole('list', { name: 'Mensajes de General' }).getByRole('article')
    const author = await message.getByRole('link', { name: 'Lucía Prueba' }).boundingBox()
    for (const text of paragraphs) {
      const box = await message.getByText(text).boundingBox()
      expect(box.x).toBeGreaterThanOrEqual(author.x - 1)
      expect(box.width).toBeGreaterThan(200)
    }
  })

  test('un mensaje con título, lista y párrafos se lee entero en su columna', async ({ page, api }) => {
    const closing = 'Cada semana añadimos las más votadas al glosario.'
    const content = `Propuestas de esta semana:\n• API\n• Hook\n${closing}`
    api.on('GET', /^\/api\/forum\/channels\/GENERAL\/messages$/, () =>
      json({
        messages: [
          { ...forumMessages[0], category: 'GENERAL', title: 'Glosario colaborativo', replyTo: null, content },
        ],
        hasMore: false,
      }),
    )
    await page.goto('/foro?categoria=general')
    const message = page.getByRole('list', { name: 'Mensajes de General' }).getByRole('article')
    const author = await message.getByRole('link', { name: 'Lucía Prueba' }).boundingBox()
    const box = await message.getByText(closing).boundingBox()
    expect(box.x).toBeGreaterThanOrEqual(author.x - 1)
    expect(box.width).toBeGreaterThan(200)
  })

  test('el chat enseña las normas del foro', async ({ page }) => {
    await page.goto('/foro')
    await page.getByRole('link', { name: 'Normas del foro' }).first().click()
    await expect(page).toHaveURL(/#normas-del-foro$/)
  })
})
