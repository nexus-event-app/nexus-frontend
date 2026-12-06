const HINTS = {
  es: { starts: 'Con la', contains: 'Lleva la' },
  ca: { starts: 'Amb la', contains: 'Porta la' },
  en: { starts: 'With', contains: 'Includes' },
}

const SPOKEN_LETTERS = {
  es: { W: 'uve doble', Y: 'i griega' },
}

export function spokenQuestion(lang, question) {
  const letter = SPOKEN_LETTERS[lang]?.[question.letter] ?? question.letter
  const text = question.text.replace(/_{2,}/g, '…')
  return `${HINTS[lang][question.hint]} ${letter}. ${text}`
}
