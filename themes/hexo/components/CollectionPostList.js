
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { siteConfig } from '@/lib/config'
import BlogPostListPage from './BlogPostListPage'
import BlogPostListScroll from './BlogPostListScroll'
import BlogPostCard from './BlogPostCard'
import CollectionBar from './CollectionBar'
import { getEpisodeKeywordSlug } from '@/lib/utils/episodeKeyword'
import CONFIG from '../config'
import { EPISODE_KEYWORD_TAG_CLASS } from '@/lib/utils/episodeKeywordTag'

/**
 * 合集档案配置
 * 以最终确认的 12 个标签为准。
 */
const COLLECTION_PROFILES = {
  '向内生长': {
    description:
      '你真的了解自己吗？从自我认知、自我接纳、女性成长和年龄焦虑，到孤独、内耗、敏感与安全感，聊聊那些关于自己、关于内心的事。希望每一次向内探寻，都能让我们更懂自己一点。',
    tags: ['个人成长', '情绪心理']
  },

  '远近相安': {
    description:
      '关系一定要亲密无间才算好吗？从爱人之间的磨合与告别，到父母与子女之间的亲近与隔阂，再到朋友、同事相处时的边界与分寸，以及人与宠物之间无声的陪伴。靠近也好，保持距离也好，怎样才算相安，我们慢慢聊。',
    tags: ['亲密关系', '家庭代际', '人际关系', '宠物陪伴']
  },

  '人间一趟': {
    description:
      '人生只有一种活法吗？有人按部就班，有人辞职转行，有人选择独居、旅行，也有人经历着迁徙、疾病，以及各种意料之外的人生处境。我们想听听不同的人如何生活、如何选择，又如何面对那些没有标准答案的时刻。',
    tags: ['职场生存', '生活方式', '特殊经历']
  },

  '余音未尽': {
    description:
      '有些讨论不止于一时，有些故事也不止于结尾。从女性处境等社会议题，到书影音里的人物与故事，再到故乡、乡愁和家族留下的记忆。那些值得讨论、值得回味的事，我们都想在这里接着聊。',
    tags: ['社会议题', '书影音综', '乡土记忆']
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
  const [introOverflow, setIntroOverflow] = useState(false)

  const introRef = useRef(null)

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
    'relative inline-flex items-center py-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors'

  const listStyle = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props.NOTION_CONFIG || CONFIG
  )

  const currentCollection = String(collection || '').trim()

  const profileConfig =
    COLLECTION_PROFILES[currentCollection] || null

  const collectionDescription =
    collectionProfile?.summary ||
    profileConfig?.description ||
    ''

  const collectionTags =
    Array.isArray(collectionProfile?.tags) && collectionProfile.tags.length > 0
      ? collectionProfile.tags
      : profileConfig?.tags || []

  const coverImage = collectionProfile?.pageCover || ''

  /**
   * 根据真实渲染高度判断简介是否被截断。
   * 宽屏显示完整时不显示展开/收起入口；
   * 窄屏发生截断时才显示。
   */
  useEffect(() => {
    const element = introRef.current

    if (!element || introExpanded) {
      return
    }

    const checkOverflow = () => {
      const overflow =
        element.scrollHeight > element.clientHeight + 1

      setIntroOverflow(overflow)
    }

    checkOverflow()

    let observer

    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(checkOverflow)
      observer.observe(element)
    } else {
      window.addEventListener('resize', checkOverflow)
    }

    return () => {
      if (observer) {
        observer.disconnect()
      } else {
        window.removeEventListener('resize', checkOverflow)
      }
    }
  }, [collectionDescription, introExpanded])

  return (
    <div>
      {/* 当前合集档案 */}
      <section className='relative z-20 px-4 pt-2 pb-3 mb-4'>
        <div className='flex flex-col sm:flex-row sm:items-stretch gap-3 sm:gap-5'>

          {/* 左侧正方形封面 */}
          <div className='relative w-full max-w-[184px] aspect-square sm:w-[184px] sm:h-[184px] sm:max-w-none shrink-0 self-center sm:self-start overflow-hidden rounded-xl border border-[#E7E5E0] dark:border-[#45433F] bg-[#F2F1EE] dark:bg-[#292825]'>
            {coverImage ? (
              <img
                src={coverImage}
                alt={`${currentCollection}合集封面`}
                loading='eager'
                className='absolute inset-0 w-full h-full object-cover'
              />
            ) : (
              <div className='absolute inset-0 flex items-center justify-center bg-[#F2F1EE] dark:bg-[#292825]'>
                <span className='text-4xl sm:text-5xl font-semibold tracking-widest text-[#D1CEC7] dark:text-[#5C5952]'>
                  {currentCollection.slice(0, 1)}
                </span>
              </div>
            )}
          </div>

          {/* 右侧合集信息 */}
          <div className='w-full min-w-0 flex-1 sm:min-h-[184px] flex flex-col sm:justify-between'>

            {/* 名称和切换入口 */}
            <div className='relative flex items-center justify-center sm:justify-start gap-x-3 gap-y-1'>
              <h1 className='w-full pr-12 text-center text-xl font-semibold tracking-wide text-gray-900 dark:text-gray-100 sm:w-auto sm:pr-0 sm:text-left sm:text-2xl'>
                {currentCollection || collectionProfile?.title || '合集'}
              </h1>

              <div className='absolute right-0 top-1/2 -translate-y-1/2 sm:static sm:translate-y-0'>
                <CollectionBar
                  collection={currentCollection}
                  collectionOptions={collectionOptions}
                />
              </div>
            </div>

            {/* 简介 */}
            {collectionDescription && (
              <div className='mt-2'>
                <p
                  ref={introRef}
                  className='text-sm leading-[1.5] text-gray-600 dark:text-gray-300 break-words overflow-hidden'
                  style={
                    introExpanded
                      ? {
                          maxHeight: 'none'
                        }
                      : {
                          maxHeight: '4.5em'
                        }
                  }
                >
                  {collectionDescription}
                </p>

                {introOverflow && (
                  <button
                    type='button'
                    onClick={() => {
                      setIntroExpanded(value => !value)
                    }}
                    aria-expanded={introExpanded}
                    className='mt-1 text-xs text-[var(--theme-color)] hover:opacity-75 transition-opacity'
                  >
                    {introExpanded ? '收起' : '展开'}
                  </button>
                )}
              </div>
            )}

            {/* 标签 */}
            {collectionTags.length > 0 && (
              <div className='mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2'>
                {collectionTags.map(tag => (
                  <Link
                    key={tag}
                    href={`/episodes?keyword=${encodeURIComponent(
                      getEpisodeKeywordSlug(tag, props.NOTION_CONFIG)
                    )}`}
                    className={EPISODE_KEYWORD_TAG_CLASS}
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 全部 / 精选：保留现有逻辑 */}
      <div className='px-4 mb-5'>
        <nav
          aria-label='合集内容类型'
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

      {/* 全部节目 */}
      {!isFeaturedView && (
        listStyle === 'page' ? (
          <BlogPostListPage {...props} />
        ) : (
          <BlogPostListScroll {...props} />
        )
      )}

      {/* 精选节目 */}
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
