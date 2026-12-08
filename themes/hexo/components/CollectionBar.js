import { useRef } from 'react'
import Link from 'next/link'
import { useGlobal } from '@/lib/global'
import { getCollectionUrl } from '@/lib/utils/collection'

/**
 * 合集切换菜单
 *
 * 与栏目页切换菜单保持一致：
 * - 手机竖屏：纵向排列
 * - 平板及桌面：横向排列
 * - 当前合集保留高亮
 * - 点击后自动关闭菜单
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

      <div className='absolute left-0 top-full mt-2 z-50 flex flex-col sm:flex-row w-max max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-hexo-black-gray shadow-lg'>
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
              className={`flex w-full sm:w-max items-center justify-start gap-2 px-3 py-2.5 text-sm whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[var(--theme-color)]/10 text-[var(--theme-color)] font-medium'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-[#BC6F2C]/[0.06] dark:hover:bg-[#BC6F2C]/[0.12]'
              }`}
            >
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
