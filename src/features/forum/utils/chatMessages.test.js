import { describe, expect, it } from 'vitest'
import { groupByDay, mergeMessages, messageAnchor, messagePath, removeMessage, updateMessage } from './chatMessages'

const question = {
  kind: 'DISCUSSION',
  id: 1,
  discussionId: 1,
  discussionSlug: 'que-api',
  createdAt: '2026-12-02T09:30:00',
}
const answer = { kind: 'COMMENT', id: 1, discussionId: 1, discussionSlug: 'que-api', createdAt: '2026-12-04T10:58:00' }
const other = { kind: 'DISCUSSION', id: 2, discussionId: 2, discussionSlug: 'hola', createdAt: '2026-12-04T10:41:00' }

describe('chatMessages', () => {
  it('junta las listas sin repetir y ordena de más antiguo a más nuevo', () => {
    const merged = mergeMessages([answer, question], [question, other])
    expect(merged).toEqual([question, other, answer])
  })

  it('agrupa los mensajes por día', () => {
    expect(groupByDay([question, other, answer])).toEqual([
      { day: '2026-12-02', messages: [question] },
      { day: '2026-12-04', messages: [other, answer] },
    ])
  })

  it('distingue un mensaje y una respuesta con el mismo número', () => {
    expect(messageAnchor(question)).not.toBe(messageAnchor(answer))
  })

  it('enlaza cada mensaje con la página de su conversación', () => {
    expect(messagePath(question)).toBe('/foro/1-que-api')
    expect(messagePath(answer)).toBe('/foro/1-que-api#comentario-1')
  })

  it('actualiza solo el mensaje indicado', () => {
    const updated = updateMessage([question, answer], answer, { likesCount: 5 })
    expect(updated[0]).toBe(question)
    expect(updated[1].likesCount).toBe(5)
  })

  it('al borrar un mensaje se van también sus respuestas', () => {
    expect(removeMessage([question, other, answer], question)).toEqual([other])
    expect(removeMessage([question, other, answer], answer)).toEqual([question, other])
  })
})
