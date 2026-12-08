import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { isBrowser } from '@/lib/utils'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'
import BlogPostCard from './BlogPostCard'
import { EPISODES_PER_PAGE, groupEpisodesByMonth } from '@/lib/utils/episodes'

const TOPICS = [
  { name: '亲密关系', icon: 'heart' },
  { name: '社交关系', icon: 'users' },
  { name: '个人成长', icon: 'sprout' },
  { name: '情绪心理', icon: 'brain' },
  { name: '家庭关系', icon: 'home' },
  { name: '职场事业', icon: 'briefcase' },
  { name: '社会议题', icon: 'globe' },
  { name: '书影音乐', icon: 'book' },
  { name: '特殊经历', icon: 'sparkles' },
  { name: '故乡乡土', icon: 'mountain' },
  { name: '宠物陪伴', icon: 'paw' },
  { name: '生活方式', icon: 'sun' }
]

const ICON_PATHS = {
  heart: <><path d='M20.8 8.8c0 5.2-8.8 10-8.8 10S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.8 2.4Z' /></>,
  users: <><circle cx='9' cy='8' r='3' /><path d='M3.5 19v-1.2a5.5 5.5 0 0 1 11 0V19M16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.4V19' /></>,
  sprout: <><path d='M12 20v-9M12 13c-5.5 0-8-2.5-8-7 5.5 0 8 2.5 8 7ZM12 10c0-4 2.5-6 7-6 0 4-2.5 6-7 6Z' /></>,
  brain: <><path d='M12 5a3 3 0 0 0-5.8 1.1A3.5 3.5 0 0 0 5 12.5a3.5 3.5 0 0 0 2.8 5.8A3 3 0 0 0 12 19ZM12 5a3 3 0 0 1 5.8 1.1 3.5 3.5 0 0 1 1.2 6.4 3.5 3.5 0 0 1-2.8 5.8A3 3 0 0 1 12 19ZM12 5v14M8 9h2M14 13h2' /></>,
  home: <><path d='m3 10 9-7 9 7v10h-6v-6H9v6H3Z' /></>,
  briefcase: <><rect x='3' y='7' width='18' height='13' rx='2' /><path d='M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2' /></>,
  globe: <><circle cx='12' cy='12' r='9' /><path d='M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18' /></>,
  book: <><path d='M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21ZM4 5.5v15.5M8 7h8M8 11h8' /></>,
  sparkles: <><path d='m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 15l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1Z' /></>,
  mountain: <><path d='m2 19 7-12 4 6 3-4 6 10H2Z' /><path d='m7 10 2 2 2-2' /></>,
  paw: <><ellipse cx='12' cy='15.5' rx='5.5' ry='4' /><ellipse cx='5.5' cy='9' rx='1.8' ry='2.4' /><ellipse cx='10' cy='5.5' rx='1.8' ry='2.4' /><ellipse cx='15' cy='5.5' rx='1.8' ry='2.4' /><ellipse cx='18.5' cy='9' rx='1.8' ry='2.4' /></>,
  sun: <><circle cx='12' cy='12' r='4' /><path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' /></>
}

function TopicIcon({ name }) {
  return (
    <svg viewBox='0 0 24 24' className='h-4 w-4 shrink-0' fill='none' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      {ICON_PATHS[name]}
    </svg>
  )
}

// 获取节目真实发布时间，兼容毫秒时间戳和日期字符串
const getPublishTimestamp = post => {
  const candidates = [post?.publishDate, post?.date?.start_date, typeof post?.date === 'string' ? post.date : null, post?.publishDay]
  for (const value of candidates) {
    if (value === null || value === undefined || value === '') continue
    if (value instanceof Date) {
      const timestamp = value.getTime()
      if (Number.isFinite(timestamp) && timestamp > 0) return timestamp
      continue
    }
    if (typeof value === 'number' || (typeof value === 'string' && /^\\d{9,13}$/.test(value.trim()))) {
      const numericValue = Number(value)
      if (Number.isFinite(numericValue) && numericValue > 0) return numericValue < 100000000000 ? numericValue * 1000 : numericValue
    }
    const timestamp = new Date(value).getTime()
    if (Number.isFinite(timestamp) && timestamp > 0) return timestamp
  }
  return 0
}

const getPostIdentity = post => String(post?.slug || post?.id || '')

const getPostFeaturedType = post => {
  const toText = value => {
    if (value === null || value === undefined || value === '') return ''
    if (typeof value === 'string' || typeof value === 'number') return String(value)
    if (Array.isArray(value)) return value.map(toText).filter(Boolean).join(',')
    if (typeof value === 'object') {
      const direct = value.name ?? value.value ?? value.select?.name ?? value.status?.name ?? value.plain_text
      if (direct !== undefined && direct !== null && direct !== '') return toText(direct)
    }
    return ''
  }
  const candidates = [post?.Featured, post?.featured, post?.properties?.Featured, post?.ext?.Featured, post?.ext?.featured, post?.featuredType]
  for (const candidate of candidates) {
    const value = toText(candidate).trim().toLowerCase()
    if (value.includes('置顶') || value === 'pinned') return 'pinned'
    if (value.includes('精选') || value === 'featured') return 'featured'
    if (value.includes('会员') || value === 'member') return 'member'
    if (value === 'latest' || value === '最新') return 'latest'
  }
  return null
}

const EpisodesPage = props => {
  const { siteInfo, posts = [], allEpisodes = [], page: staticPage, currentPage: legacyCurrentPage } = props

  const router = useRouter()
  const [selectedKeyword, setSelectedKeyword] = useState('')
  const [currentPage, setCurrentPage] = useState(Number(legacyCurrentPage || staticPage) || 1)
  const showSummary = siteConfig('HEXO_POST_LIST_SUMMARY', null, CONFIG)
  const topicOptions = TOPICS
  const sourceEpisodes = Array.isArray(allEpisodes) && allEpisodes.length ? allEpisodes : posts
  const filteredEpisodes = useMemo(() => {
    if (!selectedKeyword) return sourceEpisodes
    return sourceEpisodes.filter(post => {
      const values = Array.isArray(post.keyword) ? post.keyword : [post.keyword]
      return values.some(value => String(value || '').trim() === selectedKeyword)
    })
  }, [sourceEpisodes, selectedKeyword])
  const totalPages = Math.max(1, Math.ceil(filteredEpisodes.length / EPISODES_PER_PAGE))
  const visibleEpisodes = filteredEpisodes.slice((currentPage - 1) * EPISODES_PER_PAGE, currentPage * EPISODES_PER_PAGE)
  const visibleArchive = groupEpisodesByMonth(visibleEpisodes)

  useEffect(() => {
    if (!router.isReady) return
    const keyword = Array.isArray(router.query.keyword) ? router.query.keyword[0] : router.query.keyword
    const queryPage = Number(Array.isArray(router.query.page) ? router.query.page[0] : router.query.page)
    const pageNumber = queryPage || Number(legacyCurrentPage || staticPage) || 1
    setSelectedKeyword(keyword || '')
    setCurrentPage(Math.max(1, pageNumber))
  }, [router.isReady, router.query.keyword, router.query.page])

  const updateFilter = (keyword, pageNumber = 1) => {
    setSelectedKeyword(keyword)
    setCurrentPage(pageNumber)
    const query = {}
    if (keyword) query.keyword = keyword
    if (pageNumber > 1) query.page = String(pageNumber)
    router.replace({ pathname: '/episodes', query }, undefined, { shallow: true, scroll: false })
  }

  useEffect(() => {
    if (isBrowser) {
      const anchor = window.location.hash
      if (anchor) {
        setTimeout(() => {
          const anchorElement = document.getElementById(anchor.substring(1))
          if (anchorElement) anchorElement.scrollIntoView({ block: 'start', behavior: 'smooth' })
        }, 300)
      }
    }
  }, [])

  const isFirstPage = currentPage === 1
  const latestPost = isFirstPage && visibleEpisodes.length > 0 ? visibleEpisodes[0] : null
  const latestIdentity = getPostIdentity(latestPost)

  const activeClass = 'text-[var(--theme-color)] bg-[var(--theme-color)]/[0.08] font-medium'
  const inactiveClass = 'text-gray-600 dark:text-gray-300 hover:text-[var(--theme-color)] hover:bg-black/[0.035] dark:hover:bg-white/[0.06]'

  return (
    <div className='w-full px-2 md:px-0'>
      <nav aria-label='节目主题筛选' className='mb-7 flex flex-wrap items-center gap-x-2 gap-y-2 px-2 sm:px-3'>
        <button type='button' onClick={() => updateFilter('')} aria-pressed={!selectedKeyword} className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm transition-colors ${!selectedKeyword ? activeClass : inactiveClass}`}>
          {!selectedKeyword && <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-current' />}
          <span>全部</span>
        </button>
        {topicOptions.map(item => {
          const selected = selectedKeyword === item.name
          return (
            <button key={item.name} type='button' onClick={() => updateFilter(item.name)} aria-pressed={selected} className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm transition-colors ${selected ? activeClass : inactiveClass}`}>
              <TopicIcon name={item.icon} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </nav>
      {Object.keys(visibleArchive).map(month => (
        <section key={month} id={month} className='mb-8'>
          <div className='mb-4 text-2xl font-extrabold text-gray-700 dark:text-gray-300'>{month}</div>
          <div className='space-y-6'>
            {(visibleArchive[month] || []).map((post, localIndex) => {
              const identity = getPostIdentity(post)
              const resolvedFeaturedType = getPostFeaturedType(post)
              const originalType = String(resolvedFeaturedType || '').trim().toLowerCase()
              let displayFeaturedType = resolvedFeaturedType
              const isLatestPost = Boolean(isFirstPage && latestPost && latestIdentity && identity === latestIdentity)
              if (isLatestPost && !['pinned', 'featured', 'member'].includes(originalType)) {
                displayFeaturedType = 'latest'
              } else if (originalType === 'latest') {
                displayFeaturedType = null
              }
              const globalIndex = Array.isArray(visibleEpisodes) ? visibleEpisodes.findIndex(item => getPostIdentity(item) === identity) : -1
              const displayPost = { ...post, featuredType: displayFeaturedType }
              return (
                <div key={displayPost.id || displayPost.slug || `${month}-${localIndex}`} id={String(displayPost.slug || '')} className='scroll-mt-24'>
                  <BlogPostCard
                    index={globalIndex >= 0 ? globalIndex + 1 : localIndex + 1}
                    post={displayPost}
                    showSummary={showSummary}
                    siteInfo={siteInfo}
                    featuredType={displayPost.featuredType}
                  />
                </div>
              )
            })}
          </div>
        </section>
      ))}
      {filteredEpisodes.length === 0 && <div className='py-12 text-center text-sm text-gray-500'>这个主题下暂时还没有节目</div>}
      {totalPages > 1 && (
        <div className='mt-10 mb-5 flex justify-center items-center gap-3 py-3'>
          <button type='button' disabled={currentPage <= 1} onClick={() => updateFilter(selectedKeyword, currentPage - 1)} className='px-3 py-1 text-sm disabled:opacity-30'>上一页</button>
          <span className='text-sm text-gray-500'>{currentPage} / {totalPages}</span>
          <button type='button' disabled={currentPage >= totalPages} onClick={() => updateFilter(selectedKeyword, currentPage + 1)} className='px-3 py-1 text-sm disabled:opacity-30'>下一页</button>
        </div>
      )}
    </div>
  )
}

export default EpisodesPage
