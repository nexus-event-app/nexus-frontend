import { expect, expectAccessible, test } from './fixtures.js'
import { GAME_SLUG } from '../src/shared/config/gameName.js'

const PAGES = [
  '/',
  '/noticias',
  '/empleo',
  '/foro',
  '/foro/21-por-donde-empiezo-con-java',
  '/testimonios',
  '/buscar?q=react',
  '/sobre-el-proyecto',
  '/rutas',
  '/rutas/frontend',
  '/en/learning-paths/data',
  '/glosario',
  '/guias',
  '/guias/que-hacer-despues-de-un-bootcamp',
  '/guias/como-preparar-tu-primera-entrevista-tecnica',
  '/en/guides',
  '/en/glossary',
  '/eventos',
  '/en/events',
  '/login',
  '/registro',
  '/en/about',
  '/contacto',
  '/en/contact',
  `/${GAME_SLUG.es}`,
  `/en/${GAME_SLUG.en}`,
]

const PRIVATE_PAGES = [
  '/noticias/1-novedades-de-react-19',
  '/noticias/3-what-is-new-in-react-19',
  '/empleo/11-desarrollador-frontend-junior',
  '/notificaciones',
  '/foro/21-por-donde-empiezo-con-java',
  '/rutas/ia',
  '/perfil/7-lucia-prueba',
  '/perfil/editar',
  '/foro?categoria=proyectos',
  '/eventos/nuevo',
  '/eventos',
]

for (const theme of ['light', 'dark']) {
  test.describe(`Accesibilidad en tema ${theme === 'light' ? 'claro' : 'oscuro'}`, () => {
    test.use({ colorScheme: theme })

    for (const path of PAGES) {
      test(`${path} cumple WCAG 2.2 AA`, async ({ page }) => {
        await page.goto(path)
        await expect(page.getByRole('main')).toBeVisible()
        await expect(page.getByRole('main')).not.toHaveAttribute('aria-busy', 'true')
        await expect(page.locator('main [aria-busy="true"]')).toHaveCount(0)
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
        await expect(page.locator('div:not(#root)')).toHaveCount(0)
        await expectAccessible(page)
      })
    }

    for (const path of PRIVATE_PAGES) {
      test(`${path} (con sesión) cumple WCAG 2.2 AA`, async ({ page, signedIn }) => {
        expect(signedIn.id).toBeDefined()
        await page.goto(path)
        await expect(page.getByRole('main')).not.toHaveAttribute('aria-busy', 'true')
        await expect(page.getByRole('main').getByRole('list').first()).toBeVisible()
        await expect(page.locator('main [aria-busy="true"]')).toHaveCount(0)
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
        await expect(page.locator('div:not(#root)')).toHaveCount(0)
        await expectAccessible(page)
      })
    }
  })
}

test.describe('Ampliación al 400 % (320 px de ancho)', () => {
  test.use({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' })

  const withoutSideScroll = async (page, path) => {
    await page.goto(path)
    await expect(page.getByRole('main')).not.toHaveAttribute('aria-busy', 'true')
    await expect(page.locator('main [aria-busy="true"]')).toHaveCount(0)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
      .toBeLessThanOrEqual(0)
  }

  for (const path of PAGES) {
    test(`${path} se lee sin desplazarse de lado`, async ({ page }) => {
      await withoutSideScroll(page, path)
    })
  }

  for (const path of ['/perfil/7-lucia-prueba', '/notificaciones', '/perfil/editar', '/eventos/nuevo']) {
    test(`${path} (con sesión) se lee sin desplazarse de lado`, async ({ page, signedIn }) => {
      expect(signedIn.id).toBeDefined()
      await withoutSideScroll(page, path)
    })
  }
})
