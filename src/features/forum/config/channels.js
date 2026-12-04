import { discussionCategories } from '@/shared/config/catalogs'
import { paths } from '@/shared/config/paths'

export const DEFAULT_CHANNEL = 'PRESENTACIONES'

export const CHANNEL_GROUPS = [
  { id: 'community', channels: ['PRESENTACIONES', 'GENERAL', 'EXPERIENCIAS', 'NETWORKING'] },
  { id: 'learn', channels: ['AYUDA_TECNICA', 'RECURSOS'] },
  { id: 'showcase', channels: ['PROYECTOS', 'PORTFOLIO'] },
]

export const SHOWCASE_CHANNELS = ['PROYECTOS', 'PORTFOLIO']

const CHANNEL_STYLES = {
  PRESENTACIONES: { icon: 'hand', tile: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200' },
  GENERAL: { icon: 'chat', tile: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200' },
  EXPERIENCIAS: { icon: 'star', tile: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200' },
  NETWORKING: { icon: 'users', tile: 'bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200' },
  AYUDA_TECNICA: { icon: 'wrench', tile: 'bg-orange-50 text-orange-800 dark:bg-orange-500/15 dark:text-orange-200' },
  RECURSOS: { icon: 'academic', tile: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200' },
  PROYECTOS: { icon: 'rocket', tile: 'bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-200' },
  PORTFOLIO: { icon: 'briefcase', tile: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' },
}

export function channelStyle(category) {
  return CHANNEL_STYLES[category] ?? CHANNEL_STYLES.GENERAL
}

export function isShowcase(category) {
  return SHOWCASE_CHANNELS.includes(category)
}

export function channelHref(category) {
  if (!category || category === DEFAULT_CHANNEL) return paths.forum
  return `${paths.forum}?categoria=${discussionCategories.slugOf(category)}`
}
