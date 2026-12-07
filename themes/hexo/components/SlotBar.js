
import { useRef, useState } from 'react'
import Link from 'next/link'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { getCategoryUrl } from '@/lib/utils/category'

// 栏目专属图标：使用内联 SVG，不增加第三方依赖
function CategoryIcon({ type, className = 'w-5 h-5' }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  }

  const paths = {
    Letters: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    Musings: (
      <>
        <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2v-5.5A7.5 7.5 0 0 1 10.5 8H12" />
        <path d="M15 3.5 16.2 6l2.8 1.2-2.8 1.2L15 11l-1.2-2.6L11 7.2 13.8 6 15 3.5Z" />
      </>
    ),
    Talks: (
      <>
        {/* 左侧香槟杯：向中间倾斜 */}
        <path d="m3.2 3.5 7.1 1.8-1.5 5.2a2.9 2.9 0 0 1-3.5 2.1 2.9 2.9 0 0 1-2.1-3.5l1.5-5.2Z" />
        <path d="m6.8 12.5-1.8 6.7M3.2 21h5.2" />

        {/* 右侧香槟杯：与左杯碰杯 */}
        <path d="m20.8 3.5-7.1 1.8 1.5 5.2a2.9 2.9 0 0 0 3.5 2.1 2.9 2.9 0 0 0 2.1-3.5l-1.5-5.2Z" />
        <path d="m17.2 12.5 1.8 6.7M15.6 21h5.2" />

        {/* 气泡 */}
        <circle cx="8" cy="2.5" r=".65" />
        <circle cx="15.8" cy="2" r=".55" />
        <circle cx="12" cy="1.5" r=".4" />
      </>
    ),
    Encores: (
      <>
        <path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" />
        <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
      </>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      {...common}
    >
      {paths[type] || paths.Encores}
    </svg>
  )
}

/**
 * 博客列表上方嵌入条
 * @param {*} props
 * @returns
 */
export default function SlotBar(props) {
  const {
    tag,
    category,
    friends = [],
    categories = [],
    categoryOptions = []
  } = props

  const [imgFailed, setImgFailed] = useState(false)
  const [introExpanded, setIntroExpanded] = useState(false)
  const categoryMenuRef = useRef(null)
  const { NOTION_CONFIG } = useGlobal()

  // 分类简介映射表
  const introMap = {
    '展信安': '见字如面，借一点慢下来的仪式感，让故事有处可放，让心事有处可安。',
    'Letters': '见字如面，借一点慢下来的仪式感，让故事有处可放，让心事有处可安。',
    '碎碎念': '一闪念、一程路、几帧光影……录成声音日记，慢慢拼凑出真实的自己。',
    'Musings': '一闪念、一程路、几帧光影……录成声音日记，慢慢拼凑出真实的自己。',
    '慢漫聊': '把生活里的琐碎，慢慢聊出点滋味。要是有一句，说到你心里，就够了。',
    'Talks': '把生活里的琐碎，慢慢聊出点滋味。要是有一句，说到你心里，就够了。',
    '特别场': '声音剧场、跨界联动……酒馆不只有老朋友，偶尔也有新面孔、新玩法。',
    'Encores': '声音剧场、跨界联动……酒馆不只有老朋友，偶尔也有新面孔、新玩法。'
  }

  const normalizeCategoryName = value =>
    String(value ?? '').trim().toLowerCase()

  // 分类定义
  const categoryDefinitions = [
    {
      id: 'Letters',
      name: '展信安',
      icon: 'Letters',
      aliases: ['Letters', '展信安']
    },
    {
      id: 'Musings',
      name: '碎碎念',
      icon: 'Musings',
      aliases: ['Musings', '碎碎念']
    },
    {
      id: 'Talks',
      name: '慢漫聊',
      icon: 'Talks',
      aliases: ['Talks', '慢漫聊']
    },
    {
      id: 'Encores',
      name: '特别场',
      icon: 'Encores',
      aliases: ['Encores', '特别场']
    }
  ]

  // 兼容 Notion 分类选项（用于获取真实分类名）
  const optionList = Array.isArray(categoryOptions)
    ? categoryOptions
    : []

  // 优先使用 categories 中的统计数据，没有则回退到 categoryOptions
  const categoryCountSource = Array.isArray(categories) && categories.length > 0
    ? categories
    : Array.isArray(categoryOptions)
      ? categoryOptions
      : []

  const categoryTabs = categoryDefinitions
    .map(tab => {
      const aliases = tab.aliases.map(normalizeCategoryName)

      // 从 Notion 分类选项中找到真实分类名称
      const matchedOption = optionList.find(option => {
        const optionName =
          typeof option === 'string'
            ? option
            : option?.value || option?.name

        return aliases.includes(normalizeCategoryName(optionName))
      })

      // 从统一的数据源中匹配分类数量
      const matchedCategory = categoryCountSource.find(item =>
        aliases.includes(normalizeCategoryName(item?.name))
      )

      // 优先使用 Notion 中真实存在的分类名称
      const categoryName = matchedOption
        ? typeof matchedOption === 'string'
          ? matchedOption
          : matchedOption.value || matchedOption.name
        : matchedCategory?.name || tab.name

      const parsedCount = Number(matchedCategory?.count)

      return {
        ...tab,
        categoryName,
        count:
          Number.isFinite(parsedCount) && parsedCount >= 0
            ? parsedCount
            : 0,
        existsInNotion: Boolean(matchedOption)
      }
    })
    // 特别场必须真实存在于 Notion 分类选项中才显示
    .filter(tab => tab.id !== 'Encores' || tab.existsInNotion)

  // Notion 颜色映射
  const colorMap = {
    default: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
    brown: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
    orange: 'bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-300',
    green: 'bg-green-100 text-green-700 dark:bg-green-900/60 dark:text-green-300',
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300',
    pink: 'bg-pink-100 text-pink-700 dark:bg-pink-900/60 dark:text-pink-300',
    red: 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300'
  }

  if (tag) {
    const friendData = friends.find(f => f.name === tag)
    const title = friendData?.title
    const titleColor = colorMap[friendData?.color] || colorMap.default
    const fallbackAvatar = siteConfig('HOME_BANNER_IMAGE') || ''
    const avatarSrc = friendData?.avatar || fallbackAvatar
    const showImage = avatarSrc && !imgFailed

    const avatarFrameStyle = {
      border: '1px solid rgba(200, 122, 56, 0.48)',
      boxShadow: '0 0 10px rgba(200, 122, 56, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
    }

    return (
      <div className="px-3 py-2 mb-3">
        <SmartLink
          key={tag}
          href={`/tag/${encodeURIComponent(tag)}`}
          passHref
          className="inline-flex items-center gap-3 group cursor-pointer rounded-xl py-1 px-1.5 transition-colors duration-200"
        >
          {/* 36px 圆形头像 + 极细暗金琥珀微光边框 */}
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarSrc}
              alt={tag}
              onError={() => setImgFailed(true)}
              style={avatarFrameStyle}
              className="w-9 h-9 rounded-full object-cover flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold text-white select-none transition-transform duration-300 group-hover:scale-105"
              style={{ backgroundColor: 'var(--theme-color)', ...avatarFrameStyle }}
            >
              {String(tag).charAt(0)}
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xl font-medium tracking-wide text-gray-800 dark:text-gray-100 group-hover:text-[var(--theme-color)] transition-colors">
              {tag}
            </span>
            {title && (
              <span className={`text-xs px-2 py-0.5 rounded-md font-normal ${titleColor}`}>
                {title}
              </span>
            )}
          </div>
        </SmartLink>
      </div>
    )
  } else if (category) {
    const currentCategory = normalizeCategoryName(category)

    const activeTab = categoryTabs.find(tab =>
      tab.aliases.some(alias =>
        normalizeCategoryName(alias) === currentCategory
      ) ||
      normalizeCategoryName(tab.categoryName) === currentCategory
    )

    const introText =
      introMap[category] ||
      (activeTab ? introMap[activeTab.id] : '')

    const currentName = activeTab?.name || category

    return (
      <section className='relative z-20 px-4 pt-2 pb-3 mb-4'>
        {/* 当前栏目名称与切换入口 */}
        <div className='flex items-center flex-wrap gap-x-3 gap-y-2'>
          <div className='flex min-w-0 items-center gap-2'>
            {activeTab && (
              <CategoryIcon
                type={activeTab.icon}
                className='w-5 h-5 shrink-0 text-[var(--theme-color)]'
              />
            )}

            <h1 className='text-2xl font-semibold tracking-wide text-gray-800 dark:text-gray-100'>
              {currentName}
            </h1>
          </div>

          {/* 轻量栏目切换菜单：选择栏目后自动关闭 */}
          <details
            ref={categoryMenuRef}
            className='relative shrink-0'
          >
            <summary
              className='list-none inline-flex items-center gap-1 cursor-pointer select-none py-1 text-xs text-gray-400 dark:text-gray-500 hover:text-[var(--theme-color)] transition-colors'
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

            <div className='absolute left-0 top-full mt-2 z-50 min-w-[150px] overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-hexo-black-gray shadow-xl'>
              {categoryTabs.map(tab => {
                const isActive = activeTab?.id === tab.id

                return (
                  <Link
                    key={tab.id}
                    href={getCategoryUrl(
                      tab.categoryName,
                      NOTION_CONFIG
                    )}
                    onClick={() => {
                      if (categoryMenuRef.current) {
                        categoryMenuRef.current.open = false
                      }
                    }}
                    className={`flex items-center justify-start gap-1.5 px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-[var(--theme-color)]/10 text-[var(--theme-color)] font-medium'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <span className='flex items-center gap-2'>
                      <CategoryIcon
                        type={tab.icon}
                        className='w-4 h-4 shrink-0 text-[var(--theme-color)]'
                      />
                      {tab.name}
                    </span>

                    <span className='text-xs text-gray-400 dark:text-gray-500 tabular-nums'>
                      {tab.count}
                    </span>
                  </Link>
                )
              })}
            </div>
          </details>
        </div>

        {/* 当前栏目简介 */}
        {introText && (
          <div className='mt-3'>
            <p
              className='text-sm leading-relaxed text-gray-500 dark:text-gray-400 break-words'
              style={
                introExpanded
                  ? undefined
                  : {
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }
              }
            >
              {introText}
            </p>

            {introText.length > 60 && (
              <button
                type='button'
                onClick={() => setIntroExpanded(value => !value)}
                className='mt-1 text-xs text-[var(--theme-color)] hover:opacity-75 transition-opacity'
              >
                {introExpanded ? '收起' : '展开'}
              </button>
            )}
          </div>
        )}
      </section>
    )
  }

  return <></>
}
