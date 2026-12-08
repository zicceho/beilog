
import { useRouter } from 'next/router'
import Link from 'next/link'
import { siteConfig } from '@/lib/config'
import BlogPostCard from './BlogPostCard'
import BlogPostListPage from './BlogPostListPage'
import BlogPostListScroll from './BlogPostListScroll'
import SlotBar from './SlotBar'
import CONFIG from '../config'

/**
 * 栏目节目列表
 *
 * 全部：
 * 保留原有分页或滚动模式。
 *
 * 精选：
 * 展示当前栏目全部置顶 / 精选节目，
 * 不受全部节目分页影响。
 */
export default function CategoryPostList(props) {
  const router = useRouter()

  const {
    posts = [],
    featuredPosts = [],
    postCount = 0,
    featuredPostCount = 0,
    siteInfo
  } = props

  const isFeaturedView = router.query.view === 'featured'

  // 从当前 URL 中获取栏目基础路径。
  // 如果当前处于第 2 页或之后，切换 Tab 时回到栏目第一页。
  const basePath = router.asPath
    .split('?')[0]
    .replace(/\/page\/\d+\/?$/, '')
    .replace(/\/+$/, '')

  const allHref = basePath || '/category'
  const featuredHref = `${allHref}?view=featured`

  const activeClass =
    'relative inline-flex items-center py-2 text-sm font-medium text-[var(--theme-color)]'

  const inactiveClass =
    'relative inline-flex items-center py-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors'

  return (
    <div>
      {/* 当前栏目档案头 */}
      <SlotBar {...props} />

      {/* 内容类型切换 */}
      <div className='px-4 mb-5'>
        <nav
          aria-label='栏目内容类型'
          className='flex w-full items-center gap-7 overflow-x-auto whitespace-nowrap border-b border-gray-300 dark:border-gray-600'
        >
          <Link
            href={allHref}
            className={isFeaturedView ? inactiveClass : activeClass}
          >
            全部
            <span className='ml-1.5 text-xs opacity-75 tabular-nums'>
              {postCount}
            </span>

            {!isFeaturedView && (
              <span className='absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[var(--theme-color)]' />
            )}
          </Link>

          <Link
            href={featuredHref}
            className={isFeaturedView ? activeClass : inactiveClass}
          >
            精选
            <span className='ml-1.5 text-xs opacity-75 tabular-nums'>
              {featuredPostCount}
            </span>

            {isFeaturedView && (
              <span className='absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[var(--theme-color)]' />
            )}
          </Link>
        </nav>
      </div>

      {/* 全部节目：完全沿用原有列表和分页 */}
      {!isFeaturedView && (
        siteConfig('POST_LIST_STYLE', 'page', CONFIG) === 'page' ? (
          <BlogPostListPage {...props} />
        ) : (
          <BlogPostListScroll {...props} />
        )
      )}

      {/* 精选节目：独立展示当前栏目的全部精选 */}
      {isFeaturedView && (
        featuredPosts.length > 0 ? (
          <div className='space-y-6 px-2'>
            {featuredPosts.map((post, index) => (
              <BlogPostCard
                key={post.id || post.slug || index}
                post={post}
                index={index}
                siteInfo={siteInfo}
                featuredType={post.featuredType}
              />
            ))}
          </div>
        ) : (
          <div className='flex min-h-[220px] items-center justify-center px-4 text-sm text-gray-400 dark:text-gray-500'>
            这个栏目暂时还没有精选节目
          </div>
        )
      )}
    </div>
  )
}
