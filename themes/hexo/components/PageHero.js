
import LazyImage from '@/components/LazyImage'
import NotionIcon from '@/components/NotionIcon'
import { siteConfig } from '@/lib/config'
import CollectionBar from './CollectionBar'

/**
 * 普通页面 / 节目页 / 栏目页 / 合集页 Hero
 */
export default function PageHero({
  post,
  siteInfo,
  collectionOptions = [],
  collection = ''
}) {
  if (!post) {
    return null
  }

  // 仅栏目总入口使用纯色标题区，不加载背景图和羽化遮罩
  const isCategoryHero =
    post?.type === 'Page' && post?.title === '栏目'

  if (isCategoryHero) {
    return (
      <div
        id='header'
        className='relative z-10 w-full px-4 md:px-8 lg:px-24 pt-8 md:pt-10 pb-5'
      >
        <div className='w-full max-w-4xl mx-auto'>
          <h1 className='text-3xl sm:text-4xl font-semibold tracking-wide text-gray-900 dark:text-gray-100'>
            栏目
          </h1>
        </div>
      </div>
    )
  }

  const headerImage = post?.pageCover
    ? post.pageCover
    : siteInfo?.pageCover

  const isCollectionHero = Boolean(post?.isCollectionHero)

  return (
    <div
      id='header'
      className='w-full h-40 md:h-[220px] relative md:flex-shrink-0 z-10 mb-2'
    >
      <div
        className='absolute inset-x-0 top-0 -bottom-44 pointer-events-none select-none overflow-hidden'
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.74) 36%, rgba(0,0,0,0.5) 56%, rgba(0,0,0,0.26) 74%, rgba(0,0,0,0.08) 89%, rgba(0,0,0,0) 100%)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.74) 36%, rgba(0,0,0,0.5) 56%, rgba(0,0,0,0.26) 74%, rgba(0,0,0,0.08) 89%, rgba(0,0,0,0) 100%)'
        }}
      >
        <LazyImage
          priority={true}
          src={headerImage}
          className='w-full h-full object-cover object-center absolute top-0'
        />

        <div className='bg-black/45 dark:bg-black/60 absolute inset-0' />
      </div>

      <header
        id='article-header-cover'
        className='relative z-10 w-full h-full flex items-center pt-8 md:pt-10'
      >
        <div className='w-full px-4 md:px-8 lg:px-24'>
          <div className='w-full mx-auto lg:flex lg:space-x-4 justify-center'>
            <div className='w-full max-w-4xl md:pl-5'>
              <div className='w-full max-w-[92%] mx-auto md:max-w-none md:mx-0 md:pl-5 text-left'>
                <div className='flex flex-wrap items-center gap-x-3 gap-y-2 leading-snug font-bold text-3xl sm:text-4xl md:leading-snug shadow-text-md text-white text-left'>
                  {siteConfig('POST_TITLE_ICON') &&
                    post.pageIcon && (
                      <NotionIcon
                        icon={post.pageIcon}
                        className='text-3xl sm:text-4xl mr-1 inline-block'
                      />
                    )}

                  <span>{post.title || post.name}</span>

                  {isCollectionHero && (
                    <span className='relative top-0.5 font-normal leading-none'>
                      <CollectionBar
                        collection={collection}
                        collectionOptions={collectionOptions}
                      />
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className='hidden lg:block lg:w-80 flex-shrink-0'></div>
          </div>
        </div>
      </header>
    </div>
  )
}
