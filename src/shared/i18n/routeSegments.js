import { GAME_SLUG } from '../config/gameName'

export const ROUTE_SEGMENTS = {
  noticias: { ca: 'noticies', en: 'news' },
  empleo: { ca: 'feina', en: 'jobs' },
  foro: { ca: 'forum', en: 'forum' },
  testimonios: { ca: 'testimonis', en: 'testimonials' },
  'aviso-legal': { ca: 'avis-legal', en: 'legal-notice' },
  privacidad: { ca: 'privacitat', en: 'privacy' },
  cookies: { ca: 'galetes', en: 'cookies' },
  login: { ca: 'inicia-sessio', en: 'login' },
  registro: { ca: 'registre', en: 'sign-up' },
  'recuperar-contrasena': { ca: 'recupera-contrasenya', en: 'forgot-password' },
  'restablecer-contrasena': { ca: 'restableix-contrasenya', en: 'reset-password' },
  'verificar-email': { ca: 'verifica-correu', en: 'verify-email' },
  perfil: { ca: 'perfil', en: 'profile' },
  buscar: { ca: 'cerca', en: 'search' },
  'sobre-el-proyecto': { ca: 'sobre-el-projecte', en: 'about' },
  notificaciones: { ca: 'notificacions', en: 'notifications' },
  rutas: { ca: 'rutes', en: 'learning-paths' },
  glosario: { ca: 'glossari', en: 'glossary' },
  eventos: { ca: 'esdeveniments', en: 'events' },
  guias: { ca: 'guies', en: 'guides' },
  contacto: { ca: 'contacte', en: 'contact' },
  [GAME_SLUG.es]: { ca: GAME_SLUG.ca, en: GAME_SLUG.en },
}

export const ROUTE_SUBSEGMENTS = {
  foro: { nueva: { ca: 'nova', en: 'new' } },
  empleo: { guardadas: { ca: 'desades', en: 'saved' } },
  perfil: { editar: { ca: 'edita', en: 'edit' } },
  eventos: { nuevo: { ca: 'nou', en: 'new' } },
  rutas: { datos: { ca: 'dades', en: 'data' }, ia: { ca: 'ia', en: 'ai' } },
}
