import { useRouter } from 'next/router'
import Link from 'next/link'
import { siteConfig } from '@/lib/config'
import BlogPostCard from './BlogPostCard'
import BlogPostListPage from './BlogPostListPage'
import BlogPostListScroll from './BlogPostListScroll'
import PersonProfileHeader from './PersonProfileHeader'
import CONFIG from '../config'

export default function PersonTagPostList(props) {
  const router = useRouter()
  const {
    posts = [],
    featuredPosts = [],
    postCount = 0,
    featuredPostCount = 0,
    siteInfo
  } = props

  const isFeaturedView = router.query.view === 'featured'
  const basePath = router.asPath
    .split('?')[0]
    .replace(/\/page\/\d+\/?$/, '')
    .replace(/\/+$/, '')
  const allHref = basePath || '/tag'
  const featuredHref = `${allHref}?view=featured`

  const activeClass =
    'relative inline-flex items-center py-2 text-sm font-medium text-[var(--theme-color)]'
  const inactiveClass =
    'relative inline-flex items-center py-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors'

  return (
    <div>
      <PersonProfileHeader tag={props.tag} friends={props.friends || []} />

      <div className='px-4 mb-5'>
        <nav
          aria-label='人物节目类型'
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
              <span className='absolute bottom-0 left-0 h-px w-full rounded-full bg-[var(--theme-color)]' />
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
              <span className='absolute bottom-0 left-0 h-px w-full rounded-full bg-[var(--theme-color)]' />
            )}
          </Link>
        </nav>
      </div>

      {!isFeaturedView && (
        siteConfig('POST_LIST_STYLE', 'page', props.NOTION_CONFIG || CONFIG) === 'page' ? (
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
            这个人物暂时还没有精选节目
          </div>
        )
      )}
    </div>
  )
}
