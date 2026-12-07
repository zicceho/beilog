/**
 * 统一识别节目精选标记。
 *
 * 与首页 pages/index.js 的识别逻辑保持一致：
 * - 置顶 -> pinned
 * - 精选 -> featured
 * - 会员及普通节目 -> null
 */

const toText = value => {
  if (!value) return ''

  if (typeof value === 'string') return value

  if (Array.isArray(value)) {
    return value.map(toText).join(',')
  }

  if (typeof value === 'object') {
    return toText(value.name || value.value || '')
  }

  return String(value)
}

const SCAN_SKIP_KEYS = [
  'id',
  'title',
  'summary',
  'slug',
  'category',
  'tags',
  'type',
  'status',
  'password',
  'icon',
  'pageIcon',
  'pageCover',
  'pageCoverThumbnail',
  'fullWidth',
  'content',
  'toc',
  'blockMap'
]

export function getFeaturedPostType(post) {
  if (!post) return null

  const direct = toText(
    post.featuredType ??
      post.Featured ??
      post.featured ??
      post.properties?.Featured ??
      post.ext?.Featured ??
      post.ext?.featured
  ).trim()

  let text = direct

  if (!text) {
    for (const key of Object.keys(post)) {
      if (SCAN_SKIP_KEYS.includes(key)) continue

      const value = toText(post[key]).trim()

      if (
        value === '置顶' ||
        value === '精选' ||
        value === '会员'
      ) {
        text = value
        break
      }
    }
  }

  if (text.includes('置顶') || text.toLowerCase() === 'pinned') {
    return 'pinned'
  }

  if (text.includes('精选') || text.toLowerCase() === 'featured') {
    return 'featured'
  }

  return null
}
