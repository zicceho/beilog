import { siteConfig } from '@/lib/config'

function getEpisodeKeywordMapping(NOTION_CONFIG = {}) {
  const rawMapping = siteConfig(
    'EPISODE_KEYWORD_MAPPING',
    {},
    NOTION_CONFIG
  )

  if (rawMapping && typeof rawMapping === 'object' && !Array.isArray(rawMapping)) {
    return rawMapping
  }

  if (typeof rawMapping === 'string') {
    try {
      const parsed = JSON.parse(rawMapping)
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : {}
    } catch (error) {
      return {}
    }
  }

  return {}
}

export function getEpisodeKeywordSlug(keyword, NOTION_CONFIG = {}) {
  const mapping = getEpisodeKeywordMapping(NOTION_CONFIG)
  return mapping[String(keyword || '').trim()] || String(keyword || '').trim()
}

export function getEpisodeKeywordName(slug, NOTION_CONFIG = {}) {
  const value = String(slug || '').trim()
  const mapping = getEpisodeKeywordMapping(NOTION_CONFIG)

  const matched = Object.entries(mapping).find(([, mappedSlug]) => {
    return String(mappedSlug || '').trim() === value
  })

  return matched ? matched[0] : value
}
