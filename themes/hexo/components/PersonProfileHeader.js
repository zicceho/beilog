import { useState } from 'react'
import { siteConfig } from '@/lib/config'

const NOTION_TITLE_COLORS = {
  gray: { background: '#e3e2e0', color: '#44403c' },
  brown: { background: '#eee0da', color: '#64473b' },
  orange: { background: '#fadec9', color: '#9a4d16' },
  yellow: { background: '#fbecc1', color: '#89640c' },
  green: { background: '#dbeddb', color: '#28633b' },
  blue: { background: '#d3e5ef', color: '#245b78' },
  purple: { background: '#e8deee', color: '#694c7d' },
  pink: { background: '#f5e0e9', color: '#994d70' },
  red: { background: '#fbe4e4', color: '#a33b3b' }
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
  const titleStyle = NOTION_TITLE_COLORS[person.color] || NOTION_TITLE_COLORS.gray

  return (
    <section className='mx-2 mb-5 rounded-2xl border px-4 py-5 md:mx-0 md:px-6'
      style={{
        background: 'var(--hexo-color-card)',
        borderColor: 'var(--hexo-color-border)'
      }}>
      <div className='flex items-center gap-4 md:gap-5'>
        <div className='relative h-20 w-20 shrink-0 md:h-24 md:w-22'>
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarSrc}
              alt={person.name}
              onError={() => setImgFailed(true)}
              className='h-20 w-20 rounded-full object-cover md:h-24 md:w-22'
              style={{
                border: '1px solid rgba(200, 122, 56, 0.48)',
                boxShadow: '0 0 12px rgba(200, 122, 56, 0.22)'
              }}
            />
          ) : (
            <div className='flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white md:h-24 md:w-22'
              style={{
                backgroundColor: 'var(--theme-color)',
                border: '1px solid rgba(200, 122, 56, 0.48)',
                boxShadow: '0 0 12px rgba(200, 122, 56, 0.22)'
              }}>
              {person.name.charAt(0)}
            </div>
          )}
          <span
            className='absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2'
            aria-label={person.status || '状态未知'}
            style={{
              backgroundColor: dotColor,
              borderColor: 'var(--hexo-color-card)'
            }}
          />
        </div>

        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <h1 className='text-xl font-bold leading-tight text-gray-900 dark:text-gray-100 md:text-2xl'>
              {person.name}
            </h1>
            {person.title && (
              <span className='inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium'
                style={{
                  backgroundColor: titleStyle.background,
                  color: titleStyle.color
                }}>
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
            className='ml-auto inline-flex shrink-0 items-center justify-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors hover:text-white'
            style={{
              borderColor: 'var(--theme-color)',
              color: 'var(--theme-color)'
            }}
            onMouseEnter={event => {
              event.currentTarget.style.backgroundColor = 'var(--theme-color)'
              event.currentTarget.style.color = '#fff'
            }}
            onMouseLeave={event => {
              event.currentTarget.style.backgroundColor = 'transparent'
              event.currentTarget.style.color = 'var(--theme-color)'
            }}>
            +关注
          </a>
        )}
      </div>
    </section>
  )
}

export default PersonProfileHeader
