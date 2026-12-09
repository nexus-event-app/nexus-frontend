import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { parseGuide } from '../utils/guideMarkdown'
import GuideContent from './GuideContent'

describe('GuideContent', () => {
  it('pinta los bloques de consola como un terminal que se puede recorrer con el teclado', () => {
    renderWithProviders(
      <GuideContent blocks={parseGuide('Mira dónde estás:\n\n```bash\n$ pwd\n/home/ana\n\n$ ls\n```\n\nFácil.')} />,
    )
    const terminal = screen.getByRole('region', { name: 'Terminal' })
    expect(terminal).toHaveAttribute('tabindex', '0')
    expect(terminal.textContent).toBe('$ pwd/home/ana $ ls')
    expect(screen.getByText('/home/ana')).toBeInTheDocument()
    expect(screen.getByText('Fácil.')).toBeInTheDocument()
  })

  it('un bloque de otro lenguaje lleva su nombre y no marca las líneas como órdenes', () => {
    renderWithProviders(<GuideContent blocks={parseGuide('```json\n{ "nivel": "junior" }\n```')} />)
    expect(screen.getByRole('region', { name: 'json' })).toHaveTextContent('{ "nivel": "junior" }')
  })

  it('pinta la cursiva y el código dentro de una negrita', () => {
    renderWithProviders(<GuideContent blocks={parseGuide('**`pwd`:** dónde estás, *sin tocar nada*.')} />)
    expect(screen.getByText('pwd', { selector: 'strong code' })).toBeInTheDocument()
    expect(screen.getByText('sin tocar nada', { selector: 'em' })).toBeInTheDocument()
  })
})
