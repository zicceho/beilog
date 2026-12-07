
import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import {
  getCollectionNameFromSlug,
  getCollectionSlug
} from '@/lib/utils/collection'

export default function Collection(props) {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)

  return (
    <DynamicLayout
      theme={theme}
      layoutName='LayoutPostList'
      {...props}
    />
  )
}

export async function getStaticProps({
  params: { collection: collectionParam },
  locale
}) {
  const from = 'collection-props'
  let props = await fetchGlobalAllData({ from, locale })

  const collection = getCollectionNameFromSlug(
    collectionParam,
    props.NOTION_CONFIG
  )

  const canonicalSlug = getCollectionSlug(
    collection,
    props.NOTION_CONFIG
  )

  const incomingSlug = decodeURIComponent(
    String(collectionParam || '')
  )

  if (incomingSlug !== canonicalSlug) {
    return {
      redirect: {
        destination: `/collection/${encodeURIComponent(canonicalSlug)}`,
        permanent: true
      }
    }
  }

  // 只展示已发布的 Post，合集为单选字段，使用严格字符串匹配
  props.posts = (props.allPages || [])
    .filter(
      page =>
        page &&
        page.type === 'Post' &&
        page.status === 'Published' &&
        page.collection === collection
    )
    .sort((a, b) => {
      const dateA = new Date(a.date?.start_date || a.date || 0).getTime()
      const dateB = new Date(b.date?.start_date || b.date || 0).getTime()
      return dateB - dateA
    })

  props.postCount = props.posts.length

  const postListStyle = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props.NOTION_CONFIG
  )

  if (postListStyle === 'page') {
    const postsPerPage = siteConfig(
      'POSTS_PER_PAGE',
      12,
      props.NOTION_CONFIG
    )

    props.posts = props.posts.slice(0, postsPerPage)
  }

  delete props.allPages

  props = {
    ...props,
    collection
  }

  return {
    props,
    revalidate: process.env.EXPORT
      ? undefined
      : siteConfig(
          'NEXT_REVALIDATE_SECOND',
          BLOG.NEXT_REVALIDATE_SECOND,
          props.NOTION_CONFIG
        )
  }
}

export async function getStaticPaths() {
  const { NOTION_CONFIG } = await fetchGlobalAllData({
    from: 'collection-paths'
  })

  const mapping = siteConfig(
    'POST_URL_PREFIX_MAPPING_COLLECTION',
    {},
    NOTION_CONFIG
  )

  const collections =
    mapping && typeof mapping === 'object' && !Array.isArray(mapping)
      ? Object.keys(mapping)
      : []

  return {
    paths: collections.map(collection => ({
      params: {
        collection: getCollectionSlug(collection, NOTION_CONFIG)
      }
    })),
    fallback: false
  }
}
