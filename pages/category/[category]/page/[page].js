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
 * 栏目分页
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
  params: {
    category: categoryParam,
    page
  },
  locale
}) {
  const from = 'category-page-props'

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

  const pageNumber = Number(page) || 1

  if (incomingSlug !== canonicalSlug) {
    return {
      redirect: {
        destination: `/category/${encodeURIComponent(
          canonicalSlug
        )}/page/${pageNumber}`,
        permanent: true
      }
    }
  }

  // 1. 获取当前栏目全部已发布节目
  const categoryPosts = (
    props.allPages || []
  )
    .filter(
      post =>
        post &&
        post.type === 'Post' &&
        post.status === 'Published' &&
        post.category &&
        post.category.includes(category)
    )

  // 2. 保留原有排序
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

  // 4. 精选数据独立传递
  props.featuredPosts = cleanPostSummaries(featuredPosts)
  props.featuredPostCount = featuredPosts.length

  // 5. 全部节目数量
  props.postCount = categoryPosts.length

  // 6. 保留原有分页计算
  const POSTS_PER_PAGE = siteConfig(
    'POSTS_PER_PAGE',
    12,
    props.NOTION_CONFIG
  )

  // 7. 当前页节目
  props.posts = categoryPosts.slice(
    POSTS_PER_PAGE * (pageNumber - 1),
    POSTS_PER_PAGE * pageNumber
  )

  delete props.allPages

  props.category = category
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
  const from = 'category-paths'

  const {
    categoryOptions,
    allPages,
    NOTION_CONFIG
  } = await fetchGlobalAllData({ from })

  const paths = []

  categoryOptions?.forEach(category => {
    const categoryPosts = (allPages || [])
      .filter(
        page =>
          page.type === 'Post' &&
          page.status === 'Published'
      )
      .filter(
        post =>
          post &&
          post.category &&
          post.category.includes(category.name)
      )

    const postCount = categoryPosts.length

    const totalPages = Math.ceil(
      postCount /
        siteConfig(
          'POSTS_PER_PAGE',
          null,
          NOTION_CONFIG
        )
    )

    if (totalPages > 1) {
      for (let i = 1; i <= totalPages; i++) {
        paths.push({
          params: {
            category: getCategorySlug(
              category.name,
              NOTION_CONFIG
            ),
            page: '' + i
          }
        })
      }
    }
  })

  return {
    paths,
    fallback: true
  }
}
