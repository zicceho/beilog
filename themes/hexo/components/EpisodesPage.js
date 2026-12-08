import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { isBrowser } from '@/lib/utils'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'
import BlogPostCard from './BlogPostCard'
import { EPISODES_PER_PAGE, groupEpisodesByMonth } from '@/lib/utils/episodes'
import { getEpisodeKeywordName, getEpisodeKeywordSlug } from '@/lib/utils/episodeKeyword'

const TOPICS = [
  { name: '亲密关系', english: 'Intimacy' },
  { name: '个人成长', english: 'Growth' },
  { name: '情绪心理', english: 'Psychology' },
  { name: '家庭代际', english: 'Family' },
  { name: '人际关系', english: 'Social' },
  { name: '职场生存', english: 'Career' },
  { name: '生活方式', english: 'Lifestyle' },
  { name: '社会议题', english: 'Society' },
  { name: '书影音综', english: 'Culture' },
  { name: '特殊经历', english: 'Experiences' },
  { name: '宠物陪伴', english: 'Pets' },
  { name: '乡土记忆', english: 'Roots' }
]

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
    setSelectedKeyword(getEpisodeKeywordName(keyword || '', CONFIG))
    setCurrentPage(Math.max(1, pageNumber))
  }, [router.isReady, router.query.keyword, router.query.page])

  const updateFilter = (keyword, pageNumber = 1) => {
    setSelectedKeyword(keyword)
    setCurrentPage(pageNumber)
    const query = {}
    if (keyword) query.keyword = getEpisodeKeywordSlug(keyword, CONFIG)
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

  const activeClass = 'text-white bg-[var(--theme-color)] font-medium shadow-sm'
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
              <span aria-hidden='true' className='font-semibold'>#</span>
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
