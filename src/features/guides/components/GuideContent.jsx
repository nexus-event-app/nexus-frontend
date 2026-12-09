import { useId } from 'react'
import Icon from '@/shared/components/Icon'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

function Inline({ tokens }) {
  const { t } = useI18n()
  return tokens.map((token, index) => {
    if (token.type === 'strong') {
      return (
        <strong key={index} className="font-semibold text-ink">
          {token.content ? <Inline tokens={token.content} /> : token.text}
        </strong>
      )
    }
    if (token.type === 'em') return <em key={index}>{token.text}</em>
    if (token.type === 'code') {
      return (
        <code
          key={index}
          className="rounded-md bg-accent-soft px-1.5 py-0.5 font-mono text-[0.85em] text-accent-strong ring-1 ring-inset ring-accent-line"
        >
          {token.text}
        </code>
      )
    }
    if (token.type === 'link' && token.internal) {
      return (
        <Link key={index} to={token.href} className="link">
          {token.text}
        </Link>
      )
    }
    if (token.type === 'link') {
      return (
        <a key={index} href={token.href} target="_blank" rel="noopener noreferrer" className="link">
          {token.text}
          <span className="sr-only"> {t('common.newTab')}</span>
        </a>
      )
    }
    return token.text
  })
}

const SHELLS = new Set(['', 'bash', 'sh', 'shell', 'zsh', 'console', 'terminal'])
const PROMPT = /^(\$|#|>)(\s.*)?$/

function ConsoleLine({ line }) {
  const prompt = line.match(PROMPT)
  if (!prompt) return <span className="text-[#cbd5e1]">{line || ' '}</span>
  return (
    <>
      <span className="font-bold text-[#4ade80]">{prompt[1]}</span>
      <span className="font-semibold text-[#ffffff]">{prompt[2]}</span>
    </>
  )
}

function ConsoleBlock({ block }) {
  const { t } = useI18n()
  const captionId = useId()
  const shell = SHELLS.has(block.language)
  return (
    <figure className="mt-6 overflow-hidden rounded-2xl bg-[#0f172a] text-left shadow-card ring-1 ring-[#334155]">
      <figcaption
        id={captionId}
        className="flex items-center gap-3 border-b border-[#ffffff1a] bg-[#1e293b] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#cbd5e1]"
      >
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </span>
        {shell ? t('guides.terminal') : block.language}
      </figcaption>
      <pre
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
        translate="no"
        className="overflow-x-auto px-4 py-4 font-mono text-[0.9rem] leading-7 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-400 sm:px-5"
      >
        <code>
          {block.text.split('\n').map((line, index) => (
            <span key={index} className="block whitespace-pre">
              {shell ? <ConsoleLine line={line} /> : <span className="text-[#f1f5f9]">{line || ' '}</span>}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}

export default function GuideContent({ blocks }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`
        if (block.type === 'h2') {
          const numbered = block.text.match(/^(\d+)[.)]\s+(.+)$/)
          return (
            <h2
              key={key}
              id={block.id}
              className="relative mt-14 scroll-mt-28 text-2xl font-bold tracking-tight text-ink first:mt-0"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[3.35rem] -top-0.5 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 font-mono text-base font-bold text-white shadow-card ring-4 ring-surface sm:-left-[4.35rem]"
              >
                {numbered ? numbered[1] : <Icon name="check" className="h-5 w-5" />}
              </span>
              {numbered ? (
                <>
                  <span className="sr-only">{numbered[1]}. </span>
                  {numbered[2]}
                </>
              ) : (
                block.text
              )}
            </h2>
          )
        }
        if (block.type === 'h3') {
          return (
            <h3 key={key} id={block.id} className="mt-8 scroll-mt-28 text-xl font-bold text-ink">
              {block.text}
            </h3>
          )
        }
        if (block.type === 'pre') return <ConsoleBlock key={key} block={block} />
        if (block.type === 'ul' || block.type === 'ol') {
          const List = block.type
          return (
            <List key={key} className={cx('mt-4 space-y-2 pl-6', block.type === 'ul' ? 'list-disc' : 'list-decimal')}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="pl-1 marker:text-accent">
                  <Inline tokens={item} />
                </li>
              ))}
            </List>
          )
        }
        return (
          <p key={key} className="mt-5 first:mt-0">
            <Inline tokens={block.content} />
          </p>
        )
      })}
    </>
  )
}
