
import { useRef } from 'react'
import Link from 'next/link'
import { useGlobal } from '@/lib/global'
import { getCollectionUrl } from '@/lib/utils/collection'

// 所有合集共用同一个图标
function CollectionIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox='0 0 24 24'
      className={className}
      fill='none'
      stroke='currentColor'
      strokeWidth='1.7'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <path d='M3.5 7.5h6l2 2h9v8.8a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7V7.5Z' />
      <path d='M3.5 7.5V5.8a1.7 1.7 0 0 1 1.7-1.7h4.6l2 2h5.4' />
    </svg>
  )
}

/**
 * 合集切换菜单
 */
export default function CollectionBar({
  collection = '',
  collectionOptions = []
}) {
  const { NOTION_CONFIG } = useGlobal()
  const menuRef = useRef(null)

  const current = String(collection || '').trim()

  return (
    <details
      ref={menuRef}
      className='relative shrink-0'
    >
      <summary
        className='list-none inline-flex items-center gap-1 cursor-pointer select-none py-1 text-xs text-gray-600 dark:text-gray-300 hover:text-[var(--theme-color)] transition-colors'
        style={{ listStyle: 'none' }}
      >
        切换

        <svg
          viewBox='0 0 12 12'
          className='w-3 h-3'
          fill='none'
          stroke='currentColor'
          strokeWidth='1.5'
          strokeLinecap='round'
          strokeLinejoin='round'
          aria-hidden='true'
        >
          <path d='m3 4.5 3 3 3-3' />
        </svg>
      </summary>

      <div className='absolute right-0 left-auto top-full z-50 mt-2 flex w-max max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-hexo-black-gray sm:left-0 sm:right-auto sm:flex-row'>
        {collectionOptions.map(item => {
          const name = item?.name

          if (!name) {
            return null
          }

          const isActive = name === current

          return (
            <Link
              key={name}
              href={getCollectionUrl(name, NOTION_CONFIG)}
              onClick={() => {
                if (menuRef.current) {
                  menuRef.current.open = false
                }
              }}
              className={`flex w-full min-w-0 items-center justify-start gap-2 px-3 py-2.5 text-sm whitespace-normal break-words transition-colors sm:w-max sm:whitespace-nowrap ${
                isActive
                  ? 'bg-[var(--theme-color)]/10 text-[var(--theme-color)] font-medium'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-[#BC6F2C]/[0.06] dark:hover:bg-[#BC6F2C]/[0.12]'
              }`}
            >
              <CollectionIcon
                className='w-4 h-4 shrink-0 text-[var(--theme-color)]'
              />

              <span>{name}</span>

              <span className='text-xs text-gray-500 dark:text-gray-400 tabular-nums'>
                {Number(item.count) || 0}
              </span>
            </Link>
          )
        })}
      </div>
    </details>
  )
}
