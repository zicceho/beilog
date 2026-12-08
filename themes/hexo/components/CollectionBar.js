
import { useRef } from 'react'
import Link from 'next/link'
import { useGlobal } from '@/lib/global'
import { getCollectionUrl } from '@/lib/utils/collection'

// 所有合集统一使用第一版的三层叠放图标
function LayersIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      width='16'
      height='16'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.6'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      className='shrink-0'
    >
      <path d='m12 3 9 5-9 5-9-5 9-5Z' />
      <path d='m3 12 9 5 9-5' />
      <path d='m3 16 9 5 9-5' />
    </svg>
  )
}

/**
 * 合集切换菜单
 * 布局、交互与栏目 SlotBar 保持一致。
 * 只显示“切换”，菜单项统一使用合集图标。
 */
export default function CollectionBar({
  collection = '',
  collectionOptions = []
}) {
  const { NOTION_CONFIG } = useGlobal()
  const menuRef = useRef(null)

  const current = String(collection || '').trim()

  return (
    <details ref={menuRef} className='relative shrink-0'>
      <summary
        className='list-none inline-flex items-center gap-1 cursor-pointer select-none py-1 text-xs text-white/75 hover:text-white transition-colors'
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

      <div className='absolute left-0 top-full mt-2 z-50 min-w-[170px] overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-hexo-black-gray shadow-xl'>
        {collectionOptions.map(item => {
          const name = item?.name
          if (!name) return null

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
              className={`flex items-center justify-between gap-3 px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-[var(--theme-color)]/10 text-[var(--theme-color)] font-medium'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span className='flex min-w-0 items-center gap-2'>
                <LayersIcon />
                <span className='truncate'>{name}</span>
              </span>

              <span className='shrink-0 text-xs text-gray-400 dark:text-gray-500 tabular-nums'>
                {Number(item.count) || 0}
              </span>
            </Link>
          )
        })}
      </div>
    </details>
  )
}
