import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import BlogPostListPage from './BlogPostListPage'
import BlogPostListScroll from './BlogPostListScroll'
import BlogPostCard from './BlogPostCard'
import CollectionBar from './CollectionBar'
import CONFIG from '../config'

/**
 * 合集档案配置
 *
 * 以本次最终确认的 12 个标签为准。
 * 不从旧表格或节目数据中自动生成标签。
 */
const COLLECTION_PROFILES = {
  '向内生长': {
    description:
      '你真的了解自己吗？从自我认知、自我接纳、女性成长和年龄焦虑，到孤独、内耗、敏感与安全感，聊聊那些关于自己、关于内心的事。希望每一次向内探寻，都能让我们更懂自己一点。',
    tags: [
      '个人成长',
      '情绪心理'
    ]
  },

  '远近相安': {
    description:
      '关系一定要亲密无间才算好吗？从爱人之间的磨合与告别，到父母与子女之间的亲近与隔阂，再到朋友、同事相处时的边界与分寸，以及人与宠物之间无声的陪伴。靠近也好，保持距离也好，怎样才算相安，我们慢慢聊。',
    tags: [
      '亲密关系',
      '家庭代际',
      '人际关系',
      '宠物陪伴'
    ]
  },

  '人间一趟': {
    description:
      '人生只有一种活法吗？有人按部就班，有人辞职转行，有人选择独居、旅行，也有人经历着迁徙、疾病，以及各种意料之外的人生处境。我们想听听不同的人如何生活、如何选择，又如何面对那些没有标准答案的时刻。',
    tags: [
      '职场生存',
      '生活方式',
      '特殊经历'
    ]
  },

  '余音未尽': {
    description:
      '有些讨论不止于一时，有些故事也不止于结尾。从女性处境等社会议题，到书影音里的人物与故事，再到故乡、乡愁和家族留下的记忆。那些值得讨论、值得回味的事，我们都想在这里接着聊。',
    tags: [
      '社会议题',
      '书影音综',
      '乡土记忆'
    ]
  }
}

export default function CollectionPostList(props) {
  const router = useRouter()

  const {
    posts = [],
    featuredPosts = [],
    postCount = 0,
    featuredPostCount = 0,
    collectionProfile = null,
    collection = '',
    collectionOptions = [],
    siteInfo
  } = props

  const [introExpanded, setIntroExpanded] = useState(false)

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

  const listStyle = props.NOTION_CONFIG
    ? require('@/lib/config').siteConfig(
        'POST_LIST_STYLE',
        'page',
        props.NOTION_CONFIG
      )
    : require('@/lib/config').siteConfig(
        'POST_LIST_STYLE',
        'page',
        props.NOTION_CONFIG
      )

  const currentCollection = String(collection || '').trim()
  const profileConfig =
    COLLECTION_PROFILES[currentCollection] || null

  const collectionDescription =
    profileConfig?.description ||
    collectionProfile?.summary ||
    ''

  const collectionTags = profileConfig?.tags || []

  const coverImage = collectionProfile?.pageCover || ''

  return (
    <div>
      {/* 当前合集档案 */}
      <section className='relative z-20 px-4 pt-2 pb-3 mb-4'>
        <div className='flex items-start gap-4 sm:gap-5'>
          {/* 左侧方形封面 */}
          <div className='relative w-[88px] h-[88px] sm:w-[112px] sm:h-[112px] shrink-0 overflow-hidden rounded-xl border border-gray-200/80 dark:border-gray-700/80 bg-gray-100 dark:bg-gray-800'>
            {coverImage ? (
              <img
                src={coverImage}
                alt={`${currentCollection}合集封面`}
                loading='eager'
                className='absolute inset-0 w-full h-full object-cover'
              />
            ) : (
              <div className='absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800'>
                <span className='text-2xl sm:text-3xl font-semibold tracking-widest text-gray-300 dark:text-gray-600'>
                  {currentCollection.slice(0, 1)}
                </span>
              </div>
            )}
          </div>

          {/* 右侧合集信息 */}
          <div className='min-w-0 flex-1'>
            {/* 合集名称和切换菜单 */}
            <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
              <h1 className='text-xl sm:text-2xl font-semibold tracking-wide text-gray-900 dark:text-gray-100'>
                {currentCollection || collectionProfile?.title || '合集'}
              </h1>

              <CollectionBar
                collection={currentCollection}
                collectionOptions={collectionOptions}
              />
            </div>

            {/* 合集简介 */}
            {collectionDescription && (
              <div className='mt-2'>
                <p
                  className='text-sm leading-relaxed text-gray-600 dark:text-gray-300 break-words'
                  style={
                    introExpanded
                      ? undefined
                      : {
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }
                  }
                >
                  {collectionDescription}
                </p>

                {collectionDescription.length > 80 && (
                  <button
                    type='button'
                    onClick={() =>
                      setIntroExpanded(value => !value)
                    }
                    aria-expanded={introExpanded}
                    className='mt-1 text-xs text-[var(--theme-color)] hover:opacity-75 transition-opacity'
                  >
                    {introExpanded ? '收起' : '展开'}
                  </button>
                )}
              </div>
            )}

            {/* 当前合集所属标签 */}
            {collectionTags.length > 0 && (
              <div className='mt-3 flex flex-wrap items-center gap-2'>
                {collectionTags.map(tag => (
                  <span
                    key={tag}
                    className='inline-flex items-center rounded-full border border-gray-200/90 bg-gray-100/80 px-2.5 py-1 text-xs leading-none text-gray-600 dark:border-gray-700/80 dark:bg-gray-800/70 dark:text-gray-300'
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 以下全部 / 精选切换及节目列表保持原有逻辑 */}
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
