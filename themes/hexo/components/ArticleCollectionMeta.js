import SmartLink from '@/components/SmartLink'
import { getCollectionUrl } from '@/lib/utils/collection'
import { getEpisodeKeywordSlug } from '@/lib/utils/episodeKeyword'
import { EPISODE_KEYWORD_TAG_CLASS } from '@/lib/utils/episodeKeywordTag'
import { useGlobal } from '@/lib/global'

/**
 * Article footer metadata: collection profile + this episode's topic keywords.
 * The profile is resolved from the existing Notion Page configuration.
 */
export default function ArticleCollectionMeta({ post, collectionProfile }) {
  const { NOTION_CONFIG } = useGlobal()
  const keywords = Array.isArray(post?.keyword)
    ? post.keyword
    : post?.keyword
      ? [post.keyword]
      : []
  const visibleKeywords = [...new Set(
    keywords.map(value => String(value || '').trim()).filter(Boolean)
  )].slice(0, 3)

  const collectionName = String(collectionProfile?.collection || post?.collection || '').trim()
  const hasCollection = Boolean(collectionName && collectionProfile)

  if (!hasCollection && visibleKeywords.length === 0) return null

  return (
    <section className='mx-5 mt-8 mb-6 border-y border-gray-100 py-5 dark:border-gray-800 md:mx-1'>
      {hasCollection && (
        <SmartLink
          href={getCollectionUrl(collectionName, NOTION_CONFIG)}
          passHref
          className='group flex min-w-0 items-center gap-3'
        >
          {collectionProfile.pageCoverThumbnail || collectionProfile.pageCover ? (
            <img
              src={collectionProfile.pageCoverThumbnail || collectionProfile.pageCover}
              alt={collectionName}
              loading='lazy'
              className='h-12 w-12 shrink-0 rounded-lg object-cover'
            />
          ) : (
            <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#F1F0ED] text-lg text-[#9A958B] dark:bg-[#1B2432] dark:text-[#9AA7B8]'>
              {collectionName.slice(0, 1)}
            </div>
          )}
          <div className='min-w-0 flex-1'>
            <div className='text-[11px] leading-5 text-gray-400 dark:text-gray-500'>收录于合集</div>
            <div className='text-sm font-medium text-gray-800 transition-colors group-hover:text-[var(--theme-color)] dark:text-gray-100'>
              {collectionName}
              <span className='ml-1 text-xs text-gray-400'>↗</span>
            </div>
            {collectionProfile.summary && (
              <p className='mt-0.5 line-clamp-2 text-xs leading-5 text-gray-500 dark:text-gray-400'>
                {collectionProfile.summary}
              </p>
            )}
          </div>
        </SmartLink>
      )}
      {visibleKeywords.length > 0 && (
        <div className={`flex flex-wrap items-center gap-1.5 ${hasCollection ? 'mt-3' : ''}`}>
          {visibleKeywords.map(keyword => (
            <SmartLink
              key={keyword}
              href={`/episodes?keyword=${encodeURIComponent(getEpisodeKeywordSlug(keyword, NOTION_CONFIG))}`}
              passHref
              className={EPISODE_KEYWORD_TAG_CLASS}
            >
              #{keyword}
            </SmartLink>
          ))}
        </div>
      )}
    </section>
  )
}
