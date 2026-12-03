import { build } from 'esbuild'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const VOICES = {
  es: { languageCode: 'es-ES', name: 'es-ES-Chirp3-HD-Leda' },
  ca: { languageCode: 'ca-ES', name: 'ca-ES-Standard-B' },
  en: { languageCode: 'en-GB', name: 'en-GB-Chirp3-HD-Leda' },
}
const HINTS = {
  es: { starts: 'Empieza por', contains: 'Contiene la' },
  ca: { starts: 'Comença per', contains: 'Conté la' },
  en: { starts: 'Starts with', contains: 'Contains' },
}
const OUTPUT = 'public/audio/rosco'
const overwrite = process.argv.includes('--todas')

async function load(entry) {
  const outfile = join(mkdtempSync(join(tmpdir(), 'rosco-')), 'module.mjs')
  await build({ entryPoints: [entry], bundle: true, format: 'esm', outfile, logLevel: 'silent' })
  return import(pathToFileURL(outfile).href)
}

const { ALL_LEVEL_IDS, questionsFor, audioPath } = await load('src/features/game/data/levels.js')

function spokenText(lang, question) {
  const text = question.text.replace(/_{2,}/g, '…')
  return `${HINTS[lang][question.hint]} ${question.letter}. ${text}`
}

async function synthesize(lang, text) {
  const headers = { 'Content-Type': 'application/json' }
  if (process.env.GOOGLE_TTS_API_KEY) headers['X-Goog-Api-Key'] = process.env.GOOGLE_TTS_API_KEY
  const response = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers,
    body: JSON.stringify({ input: { text }, voice: VOICES[lang], audioConfig: { audioEncoding: 'MP3' } }),
  })
  if (!response.ok) throw new Error(`Google Text-to-Speech respondió ${response.status}: ${await response.text()}`)
  const { audioContent } = await response.json()
  return Buffer.from(audioContent, 'base64')
}

let created = 0
for (const lang of Object.keys(VOICES)) {
  for (const levelId of ALL_LEVEL_IDS) {
    for (const question of questionsFor(lang, levelId)) {
      const file = join('public', audioPath(lang, levelId, question.letter))
      if (!overwrite && existsSync(file)) continue
      mkdirSync(join(OUTPUT, lang), { recursive: true })
      writeFileSync(file, await synthesize(lang, spokenText(lang, question)))
      created += 1
    }
  }
}
console.log(`${created} audios generados en ${OUTPUT}`)
