import NotionIcon from '@/components/NotionIcon'
import NotionPage from '@/components/NotionPage'
import TwikooCommentCount from '@/components/TwikooCommentCount'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { getCategoryUrl } from '@/lib/utils/category'
import { getEpisodeKeywordSlug } from '@/lib/utils/episodeKeyword'
import SmartLink from '@/components/SmartLink'

const extractEpisodeNumber = slug => {
  if (!slug) return ''
  const match = String(slug).match(/(\d+)(?!.*\d)/)
  return match ? match[1] : ''
}

export const BlogPostCardInfo = ({ post, showPreview, showPageCover, showSummary, featuredType = null }) => {
  const { NOTION_CONFIG } = useGlobal()

  const normalizedFeaturedType = String(featuredType ?? '')
    .trim()
    .toLowerCase()

  const guests = post?.tagItems || []
  const visibleGuests = guests.slice(0, 3)
  const extraCount = guests.length - 3
  const episodeNumber = extractEpisodeNumber(post?.slug)
  const titleLength = String(post?.title || '').replace(/\s+/g, '').length
  // 卡片正文区在移动端更窄，使用不同阈值判断标题是否大概率换行。
  const mobileLongTitle = titleLength > 14
  const desktopLongTitle = titleLength > 21

  // Keyword 是 Notion 后台的主题标签字段；人物 tags 仍由上方原有区域展示。
  const keywordValues = Array.isArray(post?.keyword)
    ? post.keyword
    : post?.keyword
      ? [post.keyword]
      : []
  const visibleKeywords = [...new Set(
    keywordValues
      .map(value => String(value || '').trim())
      .filter(Boolean)
  )].slice(0, 3)

  return (
    <article className={`flex min-h-0 flex-col justify-between md:h-full lg:p-6 p-4 lg:px-8 px-6 ${showPageCover && !showPreview ? 'md:w-[62%] w-full md:max-h-60' : 'w-full'}`}>
      <div className='flex min-h-0 flex-1 flex-col'>
        <header className='shrink-0'>
          <h2>
            <SmartLink href={post?.href} passHref className={`line-clamp-2 replace cursor-pointer text-2xl ${showPreview ? 'text-center' : ''} leading-tight font-bold text-gray-600 dark:text-gray-100 hover:text-indigo-700 dark:hover:text-indigo-400`}>
              {(normalizedFeaturedType === 'pinned' || normalizedFeaturedType === '置顶') && (
                <span className='inline-block px-1.5 py-0.5 text-[10px] font-medium rounded mr-1.5 align-middle bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200'>
                  置顶
                </span>
              )}
              {(normalizedFeaturedType === 'featured' || normalizedFeaturedType === '精选') && (
                <span className='inline-block px-1.5 py-0.5 text-[10px] font-medium rounded mr-1.5 align-middle bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300'>
                  精选
                </span>
              )}
              {(normalizedFeaturedType === 'member' || normalizedFeaturedType === '会员') && (
                <span className='inline-block px-1.5 py-0.5 text-[10px] font-medium rounded mr-1.5 align-middle bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'>
                  会员
                </span>
              )}
              {(normalizedFeaturedType === 'latest' || normalizedFeaturedType === '最新') && (
                <span className='inline-block px-1.5 py-0.5 text-[10px] font-medium rounded mr-1.5 align-middle bg-green-100 text-green-700 dark:bg-green-900/60 dark:text-green-300'>
                  最新
                </span>
              )}
              {siteConfig('POST_TITLE_ICON') && <NotionIcon icon={post.pageIcon} />}
              <span className='menu-link '>{post.title}</span>
            </SmartLink>
          </h2>
          <div className={`flex mt-2 mb-1 items-center ${showPreview ? 'justify-center' : 'justify-start'} flex-wrap gap-y-1 text-sm dark:text-gray-500 text-gray-400`}>
            {episodeNumber && (
              <>
                <SmartLink href={post?.href} passHref className='font-normal menu-link cursor-pointer hover:text-indigo-700 dark:hover:text-indigo-400 transform'>E{episodeNumber}</SmartLink>
                <span className='mr-1.5'></span>
              </>
            )}
            {post?.category && (
              <>
                <SmartLink href={getCategoryUrl(post.category, NOTION_CONFIG)} passHref className='font-normal cursor-pointer menu-link hover:text-indigo-700 dark:hover:text-indigo-400 transform'>{post.category}</SmartLink>
                <span className='mx-1.5 text-gray-300 dark:text-gray-700'>/</span>
              </>
            )}
            <span className='font-light'>{post?.publishDay || post.date}</span>
            {visibleGuests.length > 0 && (
              <>
                <span className='mx-1.5 text-gray-300 dark:text-gray-700'>/</span>
                <div className='flex flex-wrap items-center gap-x-2'>
                  {visibleGuests.map(tag => (
                    <SmartLink key={tag.name} href={`/tag/${encodeURIComponent(tag.name)}`} passHref legacyBehavior>
                      <span className='font-light menu-link cursor-pointer hover:text-indigo-700 dark:hover:text-indigo-400 transform whitespace-nowrap'>{tag.name}</span>
                    </SmartLink>
                  ))}
                  {extraCount > 0 && <span className='font-light whitespace-nowrap'>+{extraCount}</span>}
                </div>
              </>
            )}
            <TwikooCommentCount className='ml-2 hover:text-indigo-700 dark:hover:text-indigo-400' post={post} />
          </div>
        </header>
        {(!showPreview || showSummary) && !post.results && post.summary && (
          <>
            <main className={`my-2 shrink-0 text-gray-700 dark:text-gray-300 text-md font-normal leading-6 md:hidden ${mobileLongTitle ? 'line-clamp-1' : 'line-clamp-2'}`}>
              {post.summary}
            </main>
            <main className={`my-2 hidden shrink-0 text-gray-700 dark:text-gray-300 text-md font-normal leading-6 md:block ${desktopLongTitle ? 'line-clamp-1' : 'line-clamp-2'}`}>
              {post.summary}
            </main>
          </>
        )}
        {post.results && (
          <p className='line-clamp-2 mt-4 text-gray-700 dark:text-gray-300 text-sm font-light'>
            {post.results.map((r, index) => <span key={index}>{r}</span>)}
          </p>
        )}
        {showPreview && <div className='overflow-ellipsis truncate'><NotionPage post={post} /></div>}
      </div>

      {visibleKeywords.length > 0 && (
        <div className='mt-auto shrink-0 pt-2 flex flex-wrap items-center justify-end gap-1.5'>
          {visibleKeywords.map(keyword => (
            <SmartLink
              key={keyword}
              href={`/episodes?keyword=${encodeURIComponent(getEpisodeKeywordSlug(keyword, NOTION_CONFIG))}`}
              passHref
              className='inline-flex items-center rounded-md bg-[#F1F0ED] px-2 py-1 text-[11px] leading-none text-[#77736B] transition-colors hover:bg-[#EAE8E3] hover:text-[#514D46] dark:bg-[#1B2432] dark:text-[#9AA7B8] dark:hover:bg-[#222F40] dark:hover:text-[#C0CAD7]'
            >
              #{keyword}
            </SmartLink>
          ))}
        </div>
      )}
    </article>
  )
}

export default BlogPostCardInfo
