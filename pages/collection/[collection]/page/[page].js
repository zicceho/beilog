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

export default function CollectionPage(props) {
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
  params: {
    collection: collectionParam,
    page
  },
  locale
}) {
  const from = 'collection-page-props'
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

  const pageNumber = Number(page) || 1

  if (incomingSlug !== canonicalSlug) {
    return {
      redirect: {
        destination: `/collection/${encodeURIComponent(
          canonicalSlug
        )}/page/${pageNumber}`,
        permanent: true
      }
    }
  }

  // 1. 正式节目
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

  // 2. 全部精选，独立于当前分页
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

  // 3. 总数与当前页
  props.postCount = collectionPosts.length

  const POSTS_PER_PAGE = siteConfig(
    'POSTS_PER_PAGE',
    12,
    props.NOTION_CONFIG
  )

  props.posts = collectionPosts.slice(
    POSTS_PER_PAGE * (pageNumber - 1),
    POSTS_PER_PAGE * pageNumber
  )

  // 4. 当前合集档案
  const profiles = props.collectionProfiles || []

  props.collectionProfile =
    profiles.find(
      profile =>
        profile?.type !== 'Post' &&
        profile?.collection === collection &&
        profile?.slug?.startsWith('collection-profile-')
    ) || null

  delete props.allPages
  delete props.collectionProfiles

  props.collection = collection
  props.page = pageNumber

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
  const {
    NOTION_CONFIG,
    allPages = []
  } = await fetchGlobalAllData({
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

  const POSTS_PER_PAGE = siteConfig(
    'POSTS_PER_PAGE',
    12,
    NOTION_CONFIG
  )

  const publishedPosts = allPages.filter(
    post =>
      post?.type === 'Post' &&
      post?.status === 'Published'
  )

  const paths = []

  collections.forEach(collection => {
    const collectionPosts = publishedPosts.filter(
      post => post?.collection === collection
    )

    const totalPages = Math.ceil(
      collectionPosts.length / POSTS_PER_PAGE
    )

    for (let page = 2; page <= totalPages; page++) {
      paths.push({
        params: {
          collection: getCollectionSlug(
            collection,
            NOTION_CONFIG
          ),
          page: String(page)
        }
      })
    }
  })

  return {
    paths,
    fallback: false
  }
}
