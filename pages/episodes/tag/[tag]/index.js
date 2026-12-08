import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import { EPISODES_PER_PAGE, sortEpisodes, groupEpisodesByMonth } from '@/lib/utils/episodes'
import { EPISODE_TAGS, getEpisodeTagCounts } from '../../index'

const EpisodesByTag = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutEpisodes' {...props} />
}

export async function getStaticPaths() {
  return {
    paths: EPISODE_TAGS.map(tag => ({ params: { tag } })),
    fallback: true
  }
}

export async function getStaticProps({ params: { tag }, locale }) {
  const props = await fetchGlobalAllData({ from: `episodes-tag-${tag}`, locale })
  const episodePage = props.allPages?.find(p => p.type === 'Page' && (p.slug === 'episodes' || p.id === 'episodes'))
  if (episodePage) props.post = episodePage

  const allPosts = (props.allPages || []).filter(p => p.type === 'Post' && p.status === 'Published')
  const sortedPosts = sortEpisodes(allPosts)
  const tagPosts = sortedPosts.filter(post => Array.isArray(post.tags) && post.tags.includes(tag))
  const pagePosts = tagPosts.slice(0, EPISODES_PER_PAGE)

  props.posts = pagePosts
  props.page = 1
  props.currentPage = 1
  props.selectedTag = tag
  props.episodesTotalPages = Math.ceil(tagPosts.length / EPISODES_PER_PAGE)
  props.archivePosts = groupEpisodesByMonth(pagePosts)
  props.episodeTagCounts = getEpisodeTagCounts(sortedPosts)
  delete props.allPages

  return {
    props,
    revalidate: process.env.EXPORT ? undefined : siteConfig('NEXT_REVALIDATE_SECOND', BLOG.NEXT_REVALIDATE_SECOND, props.NOTION_CONFIG)
  }
}

export default EpisodesByTag
