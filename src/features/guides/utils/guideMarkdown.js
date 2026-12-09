import { slugify } from '@/shared/utils/slug'

const HEADING = /^(#{2,3})\s+(.+)$/
const BULLET = /^[-*]\s+(.+)$/
const NUMBERED = /^\d+[.)]\s+(.+)$/
const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s](?:[^*]*[^*\s])?\*|\[[^\]]+\]\([^)\s]+\))/g

export function parseInline(text) {
  return text
    .split(INLINE)
    .filter(Boolean)
    .map((part) => {
      if (part.length > 2 && part.startsWith('`') && part.endsWith('`'))
        return { type: 'code', text: part.slice(1, -1) }
      if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return strongToken(part.slice(2, -2))
      if (part.length > 2 && /^\*[^*\s]/.test(part) && part.endsWith('*'))
        return { type: 'em', text: part.slice(1, -1) }
      const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
      if (link) return linkToken(link[1], link[2])
      return { type: 'text', text: part }
    })
}

function strongToken(text) {
  if (!text.includes('`')) return { type: 'strong', text }
  const content = parseInline(text)
  return { type: 'strong', text: content.map((token) => token.text).join(''), content }
}

function linkToken(text, href) {
  if (/^\/(?!\/)/.test(href)) return { type: 'link', text, href, internal: true }
  if (/^https:\/\//i.test(href)) return { type: 'link', text, href, internal: false }
  return { type: 'text', text }
}

const FENCE = /^\s*```\s*([\w-]*)\s*$/

function splitFences(markdown) {
  const segments = []
  let text = []
  let fenced = null
  for (const line of markdown.split('\n')) {
    const fence = line.match(FENCE)
    if (fenced) {
      if (fence && !fence[1]) {
        segments.push({ type: 'pre', language: fenced.language, text: dedent(fenced.lines) })
        fenced = null
      } else {
        fenced.lines.push(line)
      }
    } else if (fence) {
      segments.push({ type: 'markdown', text: text.join('\n') })
      text = []
      fenced = { language: fence[1].toLowerCase(), lines: [] }
    } else {
      text.push(line)
    }
  }
  if (fenced) segments.push({ type: 'pre', language: fenced.language, text: dedent(fenced.lines) })
  segments.push({ type: 'markdown', text: text.join('\n') })
  return segments
}

function dedent(lines) {
  const first = lines.findIndex((line) => line.trim())
  if (first === -1) return ''
  const last = lines.findLastIndex((line) => line.trim())
  const kept = lines.slice(first, last + 1).map((line) => line.replace(/\s+$/, ''))
  const indent = Math.min(...kept.filter((line) => line).map((line) => line.match(/^ */)[0].length))
  return kept.map((line) => line.slice(indent)).join('\n')
}

function pushList(blocks, type, items) {
  const previous = blocks.at(-1)
  if (previous?.type === type) previous.items.push(...items)
  else blocks.push({ type, items })
}

export function parseGuide(markdown) {
  const blocks = []
  const used = new Map()
  const segments = splitFences((markdown ?? '').replace(/\r\n?/g, '\n'))

  for (const segment of segments) {
    if (segment.type === 'pre') {
      if (segment.text) blocks.push(segment)
      continue
    }
    for (const chunk of segment.text.split(/\n\s*\n/)) {
      const lines = chunk
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      if (lines.length === 0) continue

      const heading = lines.length === 1 && lines[0].match(HEADING)
      if (heading) {
        const base = slugify(heading[2], 'apartado')
        const count = used.get(base) ?? 0
        used.set(base, count + 1)
        blocks.push({
          type: heading[1].length === 2 ? 'h2' : 'h3',
          id: count ? `${base}-${count + 1}` : base,
          text: heading[2],
        })
      } else if (lines.every((line) => BULLET.test(line))) {
        pushList(
          blocks,
          'ul',
          lines.map((line) => parseInline(line.match(BULLET)[1])),
        )
      } else if (lines.every((line) => NUMBERED.test(line))) {
        pushList(
          blocks,
          'ol',
          lines.map((line) => parseInline(line.match(NUMBERED)[1])),
        )
      } else {
        blocks.push({ type: 'p', content: parseInline(lines.join(' ')) })
      }
    }
  }
  return blocks
}

export function plainText(markdown) {
  return (markdown ?? '').replace(/[#*`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
}

const FAQ_TITLE = /^(preguntas frecuentes|preguntes freqüents|frequently asked questions)$/i

function blockText(block) {
  if (block.type === 'pre') return block.text
  const tokens = block.type === 'p' ? [block.content] : (block.items ?? [])
  return tokens.map((content) => content.map((token) => token.text).join('')).join(' ')
}

export function extractFaq(blocks) {
  const start = blocks.findIndex((block) => block.type === 'h2' && FAQ_TITLE.test(block.text.trim()))
  if (start === -1) return []
  const faq = []
  for (const block of blocks.slice(start + 1)) {
    if (block.type === 'h2') break
    if (block.type === 'h3') faq.push({ question: block.text, answer: '' })
    else if (faq.length > 0) faq.at(-1).answer = `${faq.at(-1).answer} ${blockText(block)}`.trim()
  }
  return faq.filter((item) => item.answer)
}
