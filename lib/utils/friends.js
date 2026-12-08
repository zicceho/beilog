import { Client } from '@notionhq/client'

const FRIENDS_DB_ID = '3e91137a265a80d19b7bca7ee29ae8a1'

const getPlainText = field => {
  if (!field) return ''
  if (field.type === 'title') return field.title?.map(item => item.plain_text || '').join('') || ''
  if (field.type === 'rich_text') return field.rich_text?.map(item => item.plain_text || '').join('') || ''
  return ''
}

const getUrl = field => {
  if (!field) return ''
  if (field.type === 'url') return field.url || ''
  if (field.type === 'rich_text') return getPlainText(field)
  return ''
}

export async function fetchFriends() {
  const token = process.env.NOTION_API_TOKEN
  if (!token) return []

  try {
    const notion = new Client({ auth: token })
    const response = await notion.databases.query({
      database_id: FRIENDS_DB_ID,
      page_size: 100
    })

    const friends = response.results.map(page => {
      const p = page.properties || {}
      const name = getPlainText(p['昵称'])
      const avatarField = p['头像']
      let avatar = ''

      if (avatarField?.type === 'files' && avatarField.files?.length > 0) {
        const file = avatarField.files[0]
        avatar = file.type === 'external' ? file.external?.url : file.file?.url
      } else {
        avatar = getUrl(avatarField)
      }

      const identityOption = p['身份']?.select
      const titleOption = p['头衔']?.select
      let weibo = getUrl(p['微博'])
      if (weibo && !/^https?:\/\//i.test(weibo)) {
        weibo = 'https://' + weibo
      }

      return {
        id: page.id,
        name,
        avatar,
        bio: getPlainText(p['简介']),
        role: identityOption?.name || '',
        title: titleOption?.name || '',
        color: identityOption?.color || 'gray',
        status: p['状态']?.select?.name || '',
        weibo,
        order: p['排序']?.number ?? 999
      }
    })

    return friends
      .filter(friend => friend.status !== '隐藏' && friend.name)
      .sort((a, b) => a.order - b.order)
  } catch (error) {
    console.error('[friends] 获取人物资料失败:', error)
    return []
  }
}
