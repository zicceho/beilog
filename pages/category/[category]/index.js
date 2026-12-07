import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import {
  cleanPostSummaries,
  fetchGlobalAllData
} from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import {
  getCategoryNameFromSlug,
  getCategorySlug
} from '@/lib/utils/category'
import { getFeaturedPostType } from '@/lib/utils/featuredPost'

/**
 * 栏目详情页
 */
export default function Category(props) {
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
  params: { category: categoryParam },
  locale
}) {
  const from = 'category-props'

  let props = await fetchGlobalAllData({ from, locale })

  const category = getCategoryNameFromSlug(
    categoryParam,
    props.NOTION_CONFIG
  )

  const canonicalSlug = getCategorySlug(
    category,
    props.NOTION_CONFIG
  )

  const incomingSlug = decodeURIComponent(
    String(categoryParam || '')
  )

  if (incomingSlug !== canonicalSlug) {
    return {
      redirect: {
        destination: `/category/${encodeURIComponent(canonicalSlug)}`,
        permanent: true
      }
    }
  }

  // 1. 获取当前栏目全部已发布节目
  const categoryPosts = (
    props.allPages || []
  ).filter(
    page =>
      page.type === 'Post' &&
      page.status === 'Published' &&
      page.category &&
      page.category.includes(category)
  )

  // 2. 保留原有栏目排序：按发布时间倒序
  categoryPosts.sort((a, b) => {
    const dateA = new Date(
      a.date?.start_date || a.date || 0
    ).getTime()

    const dateB = new Date(
      b.date?.start_date || b.date || 0
    ).getTime()

    return dateB - dateA
  })

  // 3. 从当前栏目全部节目中筛选精选
  //    不只筛选当前分页的节目，避免遗漏其他分页中的精选节目
  const featuredPosts = categoryPosts
    .map(post => ({
      ...post,
      featuredType: getFeaturedPostType(post)
    }))
    .filter(
      post =>
        post.featuredType === 'pinned' ||
        post.featuredType === 'featured'
    )

  // 4. 单独清理精选节目数据
  props.featuredPosts = cleanPostSummaries(featuredPosts)
  props.featuredPostCount = featuredPosts.length

  // 5. 全部节目数量
  props.postCount = categoryPosts.length

  // 6. 全部节目列表
  props.posts = categoryPosts

  // 7. 保留原有分页方式
  const POST_LIST_STYLE = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props.NOTION_CONFIG
  )

  if (POST_LIST_STYLE === 'scroll') {
    // 滚动模式：保留全部节目
  } else if (POST_LIST_STYLE === 'page') {
    props.posts = props.posts.slice(
      0,
      siteConfig(
        'POSTS_PER_PAGE',
        12,
        props.NOTION_CONFIG
      )
    )
  }

  delete props.allPages

  props.category = category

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
  const from = 'category-paths'

  const {
    categoryOptions,
    NOTION_CONFIG
  } = await fetchGlobalAllData({ from })

  const categories = Array.isArray(categoryOptions)
    ? categoryOptions
    : []

  return {
    paths: categories.map(category => ({
      params: {
        category: getCategorySlug(
          category?.name,
          NOTION_CONFIG
        )
      }
    })),

    fallback: true
  }
}
