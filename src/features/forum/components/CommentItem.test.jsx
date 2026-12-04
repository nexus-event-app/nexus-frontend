import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import CommentItem from './CommentItem'

const COMMENT = {
  id: 5,
  content: 'Empieza por Spring Initializr.',
  authorId: 8,
  authorName: 'Luis',
  likesCount: 0,
  isLikedByCurrentUser: false,
  createdAt: '2026-11-02T10:00:00',
}

function renderItem(props) {
  return renderWithProviders(
    <CommentItem
      id="comentario-5"
      comment={COMMENT}
      canDelete={false}
      likePending={false}
      onToggleLike={vi.fn()}
      onDelete={vi.fn()}
      {...props}
    />,
  )
}

describe('CommentItem', () => {
  it('tiene un ancla enfocable para llegar desde un aviso', () => {
    renderItem()
    const article = screen.getByRole('article')
    expect(article).toHaveAttribute('id', 'comentario-5')
    expect(article).toHaveAttribute('tabindex', '-1')
  })

  it('un comentario retenido avisa a su autora de que está pendiente de revisión', () => {
    renderItem({ comment: { ...COMMENT, held: true } })
    expect(screen.getByText('Pendiente de revisión')).toBeInTheDocument()
    expect(screen.getByText('Solo lo ves tú hasta que el equipo lo revise.')).toBeInTheDocument()
  })
})
