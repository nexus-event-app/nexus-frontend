import { discussionCategories } from '@/shared/config/catalogs'
import { paths } from '@/shared/config/paths'

export function newThreadPath(category) {
  const slug = discussionCategories.items.find((item) => item.value === category)?.slug
  return slug ? `${paths.forumNew}?categoria=${slug}` : paths.forumNew
}
