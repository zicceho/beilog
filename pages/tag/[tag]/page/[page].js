import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import {
  cleanPostSummaries,
  fetchGlobalAllData
} from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import { fetchFriends } from '@/lib/utils/friends'
import { getFeaturedPostType } from '@/lib/utils/featuredPost'

const Tag = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutPostList' {...props} />
}

export async function getStaticProps({ params: { tag, page }, locale }) {
  const from = 'tag-page-props'
  const props = await fetchGlobalAllData({ from, locale })
  props.friends = await fetchFriends()

  const tagPosts = (props.allPages || [])
    .filter(
      post =>
        post &&
        post.type === 'Post' &&
        post.status === 'Published' &&
        post.tags &&
        post.tags.includes(tag)
    )

  const featuredPosts = tagPosts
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
  props.postCount = tagPosts.length

  const POSTS_PER_PAGE = siteConfig(
    'POSTS_PER_PAGE',
    12,
    props.NOTION_CONFIG
  )
  props.posts = tagPosts.slice(
    POSTS_PER_PAGE * (page - 1),
    POSTS_PER_PAGE * page
  )

  props.tag = tag
  props.page = Number(page) || 1
  delete props.allPages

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
  const from = 'tag-page-static-path'
  const { tagOptions, allPages, NOTION_CONFIG } = await fetchGlobalAllData({ from })
  const paths = []
  tagOptions?.forEach(tag => {
    const tagPosts = (allPages || [])
      .filter(
        page =>
          page.type === 'Post' &&
          page.status === 'Published' &&
          page.tags &&
          page.tags.includes(tag.name)
      )
    const totalPages = Math.ceil(
      tagPosts.length /
        siteConfig('POSTS_PER_PAGE', null, NOTION_CONFIG)
    )
    if (totalPages > 1) {
      for (let i = 1; i <= totalPages; i++) {
        paths.push({ params: { tag: tag.name, page: '' + i } })
      }
    }
  })
  return {
    paths,
    fallback: true
  }
}

export default Tag
