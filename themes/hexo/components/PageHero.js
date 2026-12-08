import LazyImage from '@/components/LazyImage'
import NotionIcon from '@/components/NotionIcon'
import { siteConfig } from '@/lib/config'

export default function PageHero({ post, siteInfo }) {
  if (!post) return null

  const isCategoryHero = post?.type === 'Page' && post?.title === '栏目'
  const isCollectionHero = Boolean(post?.isCollectionHero)
  const isEpisodesHero = Boolean(post?.isEpisodesHero || post?.slug === 'episodes' || post?.id === 'episodes')
  const isPlainArchiveHero = isCategoryHero || isCollectionHero || isEpisodesHero

  const headerImage = post?.pageCover ? post.pageCover : siteInfo?.pageCover
  const heading = isCollectionHero ? '合集' : post.title || post.name
  const heroHeight = 'h-40 md:h-[220px]'

  return (
    <div id='header' className={`relative z-10 mb-2 w-full ${heroHeight} md:flex-shrink-0`}>
      {isPlainArchiveHero ? (
        <div
          className='pointer-events-none absolute inset-x-0 top-0 -bottom-44 select-none overflow-hidden'
          aria-hidden='true'
          style={{
            background:
              'radial-gradient(ellipse 60% 54% at 50% 44%, rgba(200, 122, 56, 0.36) 0%, rgba(200, 122, 56, 0.14) 46%, rgba(200, 122, 56, 0) 80%)'
          }}
        />
      ) : (
        <div
          className='pointer-events-none absolute inset-x-0 top-0 -bottom-44 select-none overflow-hidden'
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.74) 36%, rgba(0,0,0,0.5) 56%, rgba(0,0,0,0.26) 74%, rgba(0,0,0,0.08) 89%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.74) 36%, rgba(0,0,0,0.5) 56%, rgba(0,0,0,0.26) 74%, rgba(0,0,0,0.08) 89%, rgba(0,0,0,0) 100%)'
          }}
        >
          <LazyImage priority={true} src={headerImage} className='absolute top-0 h-full w-full object-cover object-center' />
          <div className='absolute inset-0 bg-black/45 dark:bg-black/60' />
        </div>
      )}

      <header
        id='article-header-cover'
        className='relative z-10 flex h-full w-full items-center justify-center pt-8 text-center md:pt-10'
      >
        <div className='flex w-full justify-center px-4 md:px-8 lg:px-24'>
          <div className='mx-auto flex w-full justify-center'>
            <div className='w-full max-w-none'>
              <div className='mx-auto w-full text-center'>
                <div className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-3xl font-bold leading-snug sm:text-4xl md:leading-snug ${isPlainArchiveHero ? 'text-gray-900 dark:text-gray-100' : 'text-white shadow-text-md'}`}>
                  {!isCollectionHero && siteConfig('POST_TITLE_ICON') && post.pageIcon && (
                    <NotionIcon icon={post.pageIcon} className='mr-1 inline-block text-3xl sm:text-4xl' />
                  )}
                  <span>{heading}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </div>
  )
}
