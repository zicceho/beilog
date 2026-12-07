
import { siteConfig } from '@/lib/config'

function getCollectionMapping(NOTION_CONFIG = {}) {
  const mapping = siteConfig(
    'POST_URL_PREFIX_MAPPING_COLLECTION',
    {},
    NOTION_CONFIG
  )

  return mapping && typeof mapping === 'object' && !Array.isArray(mapping)
    ? mapping
    : {}
}

export function getCollectionSlug(collection, NOTION_CONFIG = {}) {
  const mapping = getCollectionMapping(NOTION_CONFIG)
  return mapping[collection] || collection
}

export function getCollectionNameFromSlug(slug, NOTION_CONFIG = {}) {
  let decoded = String(slug || '')

  try {
    decoded = decodeURIComponent(decoded)
  } catch (e) {
    // 保留原始值
  }

  const mapping = getCollectionMapping(NOTION_CONFIG)

  const matched = Object.entries(mapping).find(
    ([, value]) => value === decoded
  )

  return matched ? matched[0] : decoded
}

export function getCollectionUrl(collection, NOTION_CONFIG = {}) {
  return `/collection/${encodeURIComponent(
    getCollectionSlug(collection, NOTION_CONFIG)
  )}`
}
