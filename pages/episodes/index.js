import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import { EPISODES_PER_PAGE, sortEpisodes, groupEpisodesByMonth } from '@/lib/utils/episodes'

export const EPISODE_TAGS = [
  "亲密关系",
  "社交关系",
  "个人成长",
  "情绪心理",
  "家庭关系",
  "职场事业",
  "社会议题",
  "书影音乐",
  "特殊经历",
  "故乡乡土",
  "宠物陪伴",
  "生活方式"
]

export function getEpisodeTagCounts(posts = []) {
  return EPISODE_TAGS.reduce((counts, tag) => {
    counts[tag] = posts.filter(post => Array.isArray(post.tags) && post.tags.includes(tag)).length
    return counts
  }, {})
}

const EpisodesIndex = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutEpisodes' {...props} />
}

export async function getStaticProps({ locale }) {
  const props = await fetchGlobalAllData({ from: 'episodes-index', locale })
  const episodePage = props.allPages?.find(page => page.type === 'Page' && (page.slug === 'episodes' || page.id === 'episodes'))
  if (episodePage) {
    props.post = episodePage
    props.page = episodePage
  }

  const allPosts = (props.allPages || []).filter(page => page.type === 'Post' && page.status === 'Published')
  const sortedPosts = sortEpisodes(allPosts)
  const pagePosts = sortedPosts.slice(0, EPISODES_PER_PAGE)

  props.posts = pagePosts
  props.currentPage = 1
  props.episodesTotalPages = Math.ceil(sortedPosts.length / EPISODES_PER_PAGE)
  props.archivePosts = groupEpisodesByMonth(pagePosts)
  props.episodeTagCounts = getEpisodeTagCounts(sortedPosts)
  delete props.allPages

  return {
    props,
    revalidate: process.env.EXPORT ? undefined : siteConfig('NEXT_REVALIDATE_SECOND', BLOG.NEXT_REVALIDATE_SECOND, props.NOTION_CONFIG)
  }
}

export default EpisodesIndex
