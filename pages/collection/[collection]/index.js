import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import {
  cleanPostSummaries,
  fetchGlobalAllData
} from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import {
  getCollectionNameFromSlug,
  getCollectionSlug
} from '@/lib/utils/collection'
import { getFeaturedPostType } from '@/lib/utils/featuredPost'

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

  // 1. 正式节目：仅 Published Post
  const collectionPosts = (props.allPages || [])
    .filter(
      post =>
        post?.type === 'Post' &&
        post?.status === 'Published' &&
        post?.collection === collection
    )
    .sort((a, b) => {
      const dateA = new Date(
        a?.date?.start_date || a?.date || 0
      ).getTime()

      const dateB = new Date(
        b?.date?.start_date || b?.date || 0
      ).getTime()

      return dateB - dateA
    })

  // 合集切换菜单：统计所有合集各自的已发布节目数量
  const collectionMapping = siteConfig(
    'POST_URL_PREFIX_MAPPING_COLLECTION',
    {},
    props.NOTION_CONFIG
  )

  const collectionNames =
    collectionMapping &&
    typeof collectionMapping === 'object' &&
    !Array.isArray(collectionMapping)
      ? Object.keys(collectionMapping)
      : []

  props.collectionOptions = collectionNames.map(name => ({
    name,
    count: (props.allPages || []).filter(
      post =>
        post?.type === 'Post' &&
        post?.status === 'Published' &&
        post?.collection === name
    ).length
  }))

  // 2. 精选：从全部已发布节目中筛选，不受分页影响
  const featuredPosts = collectionPosts
    .map(post => ({
      ...post,
      featuredType: getFeaturedPostType(post)
    }))
    .filter(
      post =>
        post.featuredType === 'pinned' ||
        post.featuredType === 'featured'
    )

  props.featuredPosts = cleanPostSummaries(featuredPosts)
  props.featuredPostCount = featuredPosts.length

  // 3. 全部节目数量
  props.postCount = collectionPosts.length

  // 4. 全部节目列表
  props.posts = collectionPosts

  const POST_LIST_STYLE = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props.NOTION_CONFIG
  )

  // 5. 保留原有分页 / 滚动模式
  if (POST_LIST_STYLE === 'page') {
    const POSTS_PER_PAGE = siteConfig(
      'POSTS_PER_PAGE',
      12,
      props.NOTION_CONFIG
    )

    props.posts = collectionPosts.slice(0, POSTS_PER_PAGE)
  }

  // 6. 单独读取当前合集档案
  const profiles = props.collectionProfiles || []

  props.collectionProfile =
    profiles.find(
      profile =>
        profile?.type !== 'Post' &&
        profile?.collection === collection &&
        profile?.slug?.startsWith('collection-profile-')
    ) || null

  // 不向浏览器传递全站数据
  delete props.allPages
  delete props.collectionProfiles

  props.collection = collection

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
    mapping &&
    typeof mapping === 'object' &&
    !Array.isArray(mapping)
      ? Object.keys(mapping)
      : []

  return {
    paths: collections.map(collection => ({
      params: {
        collection: getCollectionSlug(
          collection,
          NOTION_CONFIG
        )
      }
    })),
    fallback: false
  }
}
