
import Link from 'next/link'
import { useRouter } from 'next/router'
import { siteConfig } from '@/lib/config'
import BlogPostListPage from './BlogPostListPage'
import BlogPostListScroll from './BlogPostListScroll'
import BlogPostCard from './BlogPostCard'
import CONFIG from '../config'

export default function CollectionPostList(props) {
  const router = useRouter()

  const {
    posts = [],
    featuredPosts = [],
    postCount = 0,
    featuredPostCount = 0,
    collectionProfile = null,
    siteInfo
  } = props

  const isFeaturedView = router.query.view === 'featured'

  const basePath = router.asPath
    .split('?')[0]
    .replace(/\/page\/\d+\/?$/, '')
    .replace(/\/+$/, '')

  const allHref = basePath || '/collection'
  const featuredHref = `${allHref}?view=featured`

  const activeClass =
    'relative inline-flex items-center py-2 text-sm font-medium text-[var(--theme-color)]'

  const inactiveClass =
    'relative inline-flex items-center py-2 text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors'

  const listStyle = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props.NOTION_CONFIG
  )

  return (
    <div>
      {/* 只显示当前合集简介，不重复显示标题和切换入口 */}
      {collectionProfile?.summary && (
        <section className='relative z-20 px-4 pt-2 pb-3 mb-4'>
          <p className='text-sm leading-relaxed text-gray-500 dark:text-gray-400 break-words'>
            {collectionProfile.summary}
          </p>
        </section>
      )}

      {/* 与栏目页完全一致的全部 / 精选切换 */}
      <div className='px-4 mb-5'>
        <nav
          aria-label='合集内容类型'
          className='flex w-full items-center gap-7 overflow-x-auto whitespace-nowrap border-b border-gray-200/80 dark:border-gray-700/80'
        >
          <Link
            href={allHref}
            className={isFeaturedView ? inactiveClass : activeClass}
          >
            全部
            <span className='ml-1.5 text-xs opacity-65'>
              {postCount}
            </span>

            {!isFeaturedView && (
              <span className='absolute bottom-0 left-0 h-px w-full rounded-full bg-[var(--theme-color)] opacity-70' />
            )}
          </Link>

          <Link
            href={featuredHref}
            className={isFeaturedView ? activeClass : inactiveClass}
          >
            精选
            <span className='ml-1.5 text-xs opacity-65'>
              {featuredPostCount}
            </span>

            {isFeaturedView && (
              <span className='absolute bottom-0 left-0 h-px w-full rounded-full bg-[var(--theme-color)] opacity-70' />
            )}
          </Link>
        </nav>
      </div>

      {!isFeaturedView && (
        listStyle === 'page' ? (
          <BlogPostListPage {...props} />
        ) : (
          <BlogPostListScroll {...props} />
        )
      )}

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
            这个合集暂时还没有精选节目
          </div>
        )
      )}
    </div>
  )
}
