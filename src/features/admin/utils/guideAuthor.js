const PROFILE_ID = /(?:^|\/)(?:perfil|profile)\/(\d+)(?=$|[-/?#])/

export function authorIdFrom(value) {
  const text = value.trim()
  if (!text) return null
  if (/^\d+$/.test(text)) return Number(text)
  const match = text.match(PROFILE_ID)
  return match ? Number(match[1]) : undefined
}
