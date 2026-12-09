import { describe, expect, it } from 'vitest'
import { extractFaq, parseGuide, parseInline, plainText } from './guideMarkdown'

describe('formato de las guías', () => {
  it('reconoce apartados, párrafos y listas', () => {
    const blocks = parseGuide(
      'Intro en\ndos líneas.\n\n## 1. Haz balance\n\n- Uno\n- Dos\n\n1. Primero\n2. Segundo\n\n### Detalle',
    )
    expect(blocks.map((block) => block.type)).toEqual(['p', 'h2', 'ul', 'ol', 'h3'])
    expect(blocks[0].content).toEqual([{ type: 'text', text: 'Intro en dos líneas.' }])
    expect(blocks[1]).toMatchObject({ id: '1-haz-balance', text: '1. Haz balance' })
    expect(blocks[2].items).toHaveLength(2)
  })

  it('da un id distinto a dos apartados con el mismo título', () => {
    const ids = parseGuide('## Resumen\n\n## Resumen').map((block) => block.id)
    expect(ids).toEqual(['resumen', 'resumen-2'])
  })

  it('negritas y enlaces internos o seguros; el resto queda como texto', () => {
    expect(parseInline('Ve a **eventos** o al [foro](/foro).')).toEqual([
      { type: 'text', text: 'Ve a ' },
      { type: 'strong', text: 'eventos' },
      { type: 'text', text: ' o al ' },
      { type: 'link', text: 'foro', href: '/foro', internal: true },
      { type: 'text', text: '.' },
    ])
    expect(parseInline('[MDN](https://developer.mozilla.org)')[0]).toMatchObject({ type: 'link', internal: false })
    expect(parseInline('[malo](javascript:alert(1))')[0]).toMatchObject({ type: 'text' })
    expect(parseInline('[raro](//evil.example)')[0]).toEqual({ type: 'text', text: 'raro' })
  })

  it('el código puede ir dentro de una negrita', () => {
    expect(parseInline('**`pwd`:** te dice dónde estás')).toEqual([
      {
        type: 'strong',
        text: 'pwd:',
        content: [
          { type: 'code', text: 'pwd' },
          { type: 'text', text: ':' },
        ],
      },
      { type: 'text', text: ' te dice dónde estás' },
    ])
  })

  it('la cursiva va entre asteriscos sueltos, sin confundirla con negritas ni multiplicaciones', () => {
    expect(parseInline('Piensas *«¿y si lo rompo?»* y **paras**.')).toEqual([
      { type: 'text', text: 'Piensas ' },
      { type: 'em', text: '«¿y si lo rompo?»' },
      { type: 'text', text: ' y ' },
      { type: 'strong', text: 'paras' },
      { type: 'text', text: '.' },
    ])
    expect(parseInline('2 * 3 * 4')).toEqual([{ type: 'text', text: '2 * 3 * 4' }])
  })

  it('una lista con líneas en blanco entre sus puntos sigue siendo una sola lista', () => {
    const blocks = parseGuide('* Uno\n\n* Dos\n\n* Tres\n\n1. Primero\n\n2. Segundo')
    expect(blocks.map((block) => [block.type, block.items.length])).toEqual([
      ['ul', 3],
      ['ol', 2],
    ])
  })

  it('reconoce el código dentro del texto', () => {
    expect(parseInline('Escribe `git status` antes.')).toEqual([
      { type: 'text', text: 'Escribe ' },
      { type: 'code', text: 'git status' },
      { type: 'text', text: ' antes.' },
    ])
  })

  it('el texto plano sirve para calcular el tiempo de lectura', () => {
    expect(plainText('## Título\n\n**Hola** [foro](/foro)')).toBe(' Título\n\nHola foro')
  })
})

describe('preguntas frecuentes de las píldoras', () => {
  it('saca cada pregunta con su respuesta en texto plano para Google y las IA', () => {
    const blocks = parseGuide(
      'Intro.\n\n## Preguntas frecuentes\n\n### ¿Es normal?\n\nSí, **muy** normal.\n\n- Le pasa a [mucha gente](/foro).\n\n### ¿Sin respuesta?\n\n## Otro apartado\n\n### No es FAQ\n\nTexto.',
    )
    expect(extractFaq(blocks)).toEqual([{ question: '¿Es normal?', answer: 'Sí, muy normal. Le pasa a mucha gente.' }])
  })

  it('reconoce el apartado en catalán e inglés y devuelve nada si no lo hay', () => {
    expect(extractFaq(parseGuide('## Preguntes freqüents\n\n### Què?\n\nAixò.'))).toHaveLength(1)
    expect(extractFaq(parseGuide('## Frequently asked questions\n\n### What?\n\nThis.'))).toHaveLength(1)
    expect(extractFaq(parseGuide('## Resumen\n\nNada.'))).toEqual([])
  })
})

describe('bloques de consola de las guías', () => {
  it('los bloques entre tres comillas invertidas se guardan tal cual, con sus líneas en blanco y su sangría', () => {
    const blocks = parseGuide(
      'Escribe esto:\n\n```bash\n$ pwd\n/home/ana\n\n$ ls -l\n  total 0\n```\n\nY sigue **leyendo**.',
    )
    expect(blocks.map((block) => block.type)).toEqual(['p', 'pre', 'p'])
    expect(blocks[1]).toEqual({ type: 'pre', language: 'bash', text: '$ pwd\n/home/ana\n\n$ ls -l\n  total 0' })
    expect(blocks[2].content[1]).toEqual({ type: 'strong', text: 'leyendo' })
  })

  it('dentro del bloque no se interpretan títulos, listas ni negritas', () => {
    const [block] = parseGuide('```\n## no es un título\n- ni una lista\n**ni negrita**\n```')
    expect(block).toEqual({ type: 'pre', language: '', text: '## no es un título\n- ni una lista\n**ni negrita**' })
  })

  it('quita la sangría común y las líneas vacías de los bordes, y un bloque sin cerrar llega hasta el final', () => {
    expect(parseGuide('  ```\n\n    $ whoami\n      ana\n\n  ```')[0].text).toBe('$ whoami\n  ana')
    expect(parseGuide('Antes\n\n```text\n$ date')).toEqual([
      { type: 'p', content: [{ type: 'text', text: 'Antes' }] },
      { type: 'pre', language: 'text', text: '$ date' },
    ])
    expect(parseGuide('```\n\n```')).toEqual([])
  })

  it('un bloque de consola cuenta como respuesta de las preguntas frecuentes', () => {
    const faq = extractFaq(parseGuide('## Preguntas frecuentes\n\n### ¿Cómo sé dónde estoy?\n\n```\n$ pwd\n```'))
    expect(faq).toEqual([{ question: '¿Cómo sé dónde estoy?', answer: '$ pwd' }])
  })
})
