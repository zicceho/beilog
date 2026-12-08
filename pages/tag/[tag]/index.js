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

export async function getStaticProps({ params: { tag }, locale }) {
  const from = 'tag-props'
  const props = await fetchGlobalAllData({ from, locale })
  props.friends = await fetchFriends()

  const tagPosts = (props.allPages || [])
    .filter(
      page =>
        page.type === 'Post' &&
        page.status === 'Published' &&
        page.tags &&
        page.tags.includes(tag)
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
  props.posts = tagPosts

  const POST_LIST_STYLE = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props?.NOTION_CONFIG
  )
  if (POST_LIST_STYLE === 'page') {
    props.posts = props.posts?.slice(
      0,
      siteConfig('POSTS_PER_PAGE', 12, props?.NOTION_CONFIG)
    )
  }

  props.tag = tag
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

function getTagNames(tags) {
  if (!Array.isArray(tags)) return []
  return tags.map(tag => tag.name)
}

export async function getStaticPaths() {
  const from = 'tag-static-path'
  const { tagOptions } = await fetchGlobalAllData({ from })
  const tagNames = getTagNames(tagOptions)

  return {
    paths: tagNames.map(tag => ({ params: { tag } })),
    fallback: true
  }
}

export default Tag
