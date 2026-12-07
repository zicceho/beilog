
import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import {
  getCollectionNameFromSlug,
  getCollectionSlug
} from '@/lib/utils/collection'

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
  params: { collection: collectionParam, page },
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

  if (incomingSlug !== canonicalSlug) {
    return {
      redirect: {
        destination: `/collection/${encodeURIComponent(
          canonicalSlug
        )}/page/${page}`,
        permanent: true
      }
    }
  }

  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1)

  const allCollectionPosts = (props.allPages || [])
    .filter(
      post =>
        post &&
        post.type === 'Post' &&
        post.status === 'Published' &&
        post.collection === collection
    )
    .sort((a, b) => {
      const dateA = new Date(a.date?.start_date || a.date || 0).getTime()
      const dateB = new Date(b.date?.start_date || b.date || 0).getTime()
      return dateB - dateA
    })

  const postsPerPage = siteConfig(
    'POSTS_PER_PAGE',
    12,
    props.NOTION_CONFIG
  )

  const totalPages = Math.ceil(
    allCollectionPosts.length / postsPerPage
  )

  if (currentPage < 2 || currentPage > totalPages) {
    return {
      notFound: true
    }
  }

  props.postCount = allCollectionPosts.length
  props.posts = allCollectionPosts.slice(
    postsPerPage * (currentPage - 1),
    postsPerPage * currentPage
  )

  delete props.allPages

  props = {
    ...props,
    collection,
    page: currentPage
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
  const {
    allPages = [],
    NOTION_CONFIG
  } = await fetchGlobalAllData({
    from: 'collection-page-paths'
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

  const postsPerPage = siteConfig(
    'POSTS_PER_PAGE',
    12,
    NOTION_CONFIG
  )

  const paths = []

  for (const collection of collections) {
    const postCount = allPages.filter(
      post =>
        post &&
        post.type === 'Post' &&
        post.status === 'Published' &&
        post.collection === collection
    ).length

    const totalPages = Math.ceil(postCount / postsPerPage)

    // 第 1 页由合集首页承载，这里只生成第 2 页及之后
    for (let page = 2; page <= totalPages; page++) {
      paths.push({
        params: {
          collection: getCollectionSlug(collection, NOTION_CONFIG),
          page: String(page)
        }
      })
    }
  }

  return {
    paths,
    fallback: false
  }
}
