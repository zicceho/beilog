import React from 'react'
import Link from 'next/link'
import { useGlobal } from '@/lib/global'
import { getCollectionUrl } from '@/lib/utils/collection'

const collectionDefinitions = [
  { name: '向内生长', slug: 'Growth' },
  { name: '远近相安', slug: 'Bonds' },
  { name: '人间一趟', slug: 'Journey' },
  { name: '余音未尽', slug: 'Echoes' }
]

function LayersIcon({ filled = false }) {
  return (
    <svg
      viewBox='0 0 24 24'
      width='17'
      height='17'
      fill={filled ? 'currentColor' : 'none'}
      stroke='currentColor'
      strokeWidth='1.6'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <path
        d='m12 3 9 5-9 5-9-5 9-5Z'
        fill={filled ? 'currentColor' : 'none'}
        fillOpacity={filled ? '0.2' : '0'}
      />
      <path d='m3 12 9 5 9-5' />
      <path d='m3 16 9 5 9-5' />
    </svg>
  )
}

export default function CollectionBar({
  collection = '',
  profile = null,
  postCount = 0
}) {
  const { NOTION_CONFIG } = useGlobal()

  const current = String(collection || '').trim()

  const [menuOpen, setMenuOpen] = React.useState(false)

  const tags = Array.isArray(profile?.tagItems)
    ? profile.tagItems
    : (profile?.tags || []).map(name => ({ name }))

  return (
    <section className='px-4 pt-2 pb-5'>
      <div className='relative overflow-hidden rounded-2xl border border-gray-200/70 dark:border-gray-700/60 bg-white dark:bg-hexo-black-gray'>
        {profile?.pageCover ? (
          <div className='absolute inset-0'>
            <img
              src={profile.pageCover}
              alt=''
              className='w-full h-full object-cover'
            />
            <div className='absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/20' />
            <div className='absolute inset-0 bg-gradient-to-t from-black/50 to-transparent' />
          </div>
        ) : (
          <div className='absolute inset-0 bg-gradient-to-br from-amber-900/20 via-orange-700/10 to-transparent' />
        )}

        <div className='relative z-10 min-h-[190px] flex flex-col justify-end p-5 md:p-7'>
          <div className='flex items-center gap-2 mb-3'>
            <span className='text-white/80'>
              <LayersIcon filled />
            </span>

            <span className='text-xs tracking-[0.18em] text-white/75'>
              念安酒馆 · COLLECTION
            </span>

            <div className='relative ml-auto'>
              <button
                type='button'
                onClick={() => setMenuOpen(value => !value)}
                className='inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-white/90 bg-black/20 hover:bg-black/35 backdrop-blur-sm transition-colors'
              >
                切换合集
                <span className='text-[10px]'>⌄</span>
              </button>

              {menuOpen && (
                <>
                  <button
                    type='button'
                    aria-label='关闭合集菜单'
                    className='fixed inset-0 z-20 cursor-default'
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className='absolute right-0 top-full z-30 mt-2 min-w-[150px] overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-hexo-black-gray shadow-xl'>
                    {collectionDefinitions.map(item => {
                      const active = item.name === current

                      return (
                        <Link
                          key={item.slug}
                          href={getCollectionUrl(
                            item.name,
                            NOTION_CONFIG
                          )}
                          onClick={() => setMenuOpen(false)}
                          className={`flex items-center gap-2 px-3 py-2.5 text-sm transition-colors ${
                            active
                              ? 'text-[var(--theme-color)] bg-[var(--theme-color)]/10 font-medium'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          <LayersIcon filled={active} />
                          <span>{item.name}</span>
                        </Link>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          <h1 className='text-2xl md:text-3xl font-semibold tracking-wide text-white'>
            {profile?.title || current}
          </h1>

          {profile?.summary && (
            <p className='mt-2 max-w-2xl text-sm leading-relaxed text-white/85'>
              {profile.summary}
            </p>
          )}

          <div className='mt-4 flex flex-wrap items-center gap-x-4 gap-y-2'>
            <span className='text-xs text-white/80'>
              {postCount} 期节目
            </span>

            {tags.slice(0, 4).map((tag, index) => (
              <span
                key={`${tag.name}-${index}`}
                className='rounded-full border border-white/25 bg-black/15 px-2.5 py-1 text-xs text-white/85'
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
