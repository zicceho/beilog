
import SmartLink from '@/components/SmartLink'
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
      width='15'
      height='15'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.7'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      {filled ? (
        <>
          <path
            d='m12 3 9 5-9 5-9-5 9-5Z'
            fill='currentColor'
            fillOpacity='0.2'
          />
          <path d='m3 12 9 5 9-5' />
          <path d='m3 16 9 5 9-5' />
        </>
      ) : (
        <>
          <path d='m12 3 9 5-9 5-9-5 9-5Z' />
          <path d='m3 12 9 5 9-5' />
          <path d='m3 16 9 5 9-5' />
        </>
      )}
    </svg>
  )
}

export default function CollectionBar({ collection = '' }) {
  const { NOTION_CONFIG } = useGlobal()

  const current = String(collection || '').trim()

  return (
    <div className='px-4 py-1 mb-6'>
      <div className='flex flex-wrap gap-3 mb-4'>
        {collectionDefinitions.map(item => {
          const isActive = current === item.name

          return (
            <SmartLink
              key={item.slug}
              href={getCollectionUrl(item.name, NOTION_CONFIG)}
              passHref
              className={`flex items-center gap-2 px-4 py-2 text-sm rounded-xl backdrop-blur-md transition-all duration-300 cursor-pointer whitespace-nowrap hover:-translate-y-0.5 ${
                isActive
                  ? 'font-medium text-white hover:brightness-105'
                  : 'text-gray-700 dark:text-gray-200 bg-white/[0.06] hover:bg-[#C87A38]/20'
              }`}
              style={
                isActive
                  ? {
                      background:
                        'linear-gradient(180deg, #D68744 0%, #B86828 100%)',
                      border: '1px solid rgba(110, 48, 12, 0.45)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.34), inset 0 -1px 0 rgba(0, 0, 0, 0.22), 0 8px 20px -6px rgba(200, 122, 56, 0.45)'
                    }
                  : {
                      border: '1px solid rgba(200, 122, 56, 0.35)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 6px 16px -4px rgba(0, 0, 0, 0.12)'
                    }
              }
            >
              <LayersIcon filled={isActive} />
              <span>{item.name}</span>
            </SmartLink>
          )
        })}
      </div>
    </div>
  )
}
