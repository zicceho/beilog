import { useState } from 'react'
import { siteConfig } from '@/lib/config'

const NOTION_TITLE_COLORS = {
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

const PersonProfileHeader = ({ tag, friends = [] }) => {
  const [imgFailed, setImgFailed] = useState(false)
  const currentTag = Array.isArray(tag) ? tag[0] : tag
  const person = friends.find(friend => friend.name === currentTag)

  if (!person) return null

  const fallbackAvatar = siteConfig('HOME_BANNER_IMAGE') || ''
  const avatarSrc = person.avatar || fallbackAvatar
  const showImage = avatarSrc && !imgFailed
  const isOnline = person.status === '在馆'
  const isUnknown = person.status === '未知' || !person.status
  const dotColor = isOnline ? '#22c55e' : isUnknown ? '#eab308' : '#9ca3af'
  const titleColorClass =
    NOTION_TITLE_COLORS[person.color] || NOTION_TITLE_COLORS.gray

  return (
    <section className='px-4 pt-2 pb-3 mb-3'>
      <div className='flex items-center gap-4'>
        <div className='relative h-20 w-20 shrink-0'>
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarSrc}
              alt={person.name}
              onError={() => setImgFailed(true)}
              className='block h-20 w-20 rounded-full object-cover'
              style={{
                border: '1px solid rgba(200, 122, 56, 0.48)',
                boxShadow: '0 0 10px rgba(200, 122, 56, 0.22)'
              }}
            />
          ) : (
            <div
              className='flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white'
              style={{
                backgroundColor: 'var(--theme-color)',
                border: '1px solid rgba(200, 122, 56, 0.48)',
                boxShadow: '0 0 10px rgba(200, 122, 56, 0.22)'
              }}
            >
              {person.name.charAt(0)}
            </div>
          )}
          <span
            className='absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2'
            aria-label={person.status || '状态未知'}
            style={{
              backgroundColor: dotColor,
              borderColor: 'var(--hexo-color-background, #fff)'
            }}
          />
        </div>

        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <h1 className='text-xl font-semibold leading-tight tracking-wide text-gray-900 dark:text-gray-100 sm:text-2xl'>
              {person.name}
            </h1>
            {person.title && (
              <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${titleColorClass}`}>
                {person.title}
              </span>
            )}
          </div>

          {person.role && (
            <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
              {person.role}
            </p>
          )}

          {person.bio && (
            <p className='mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300 line-clamp-2'>
              {person.bio}
            </p>
          )}
        </div>

        {person.weibo && (
          <a
            href={person.weibo}
            target='_blank'
            rel='noopener noreferrer'
            className='ml-auto inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--theme-color)] px-3 py-1.5 text-sm font-medium text-[var(--theme-color)] transition-colors hover:bg-[var(--theme-color)] hover:text-white'
          >
            +关注
          </a>
        )}
      </div>
    </section>
  )
}

export default PersonProfileHeader
