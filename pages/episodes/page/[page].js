import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import { EPISODES_PER_PAGE, sortEpisodes, groupEpisodesByMonth } from '@/lib/utils/episodes'
import { getEpisodeTagCounts } from '../index'

const EpisodesPage = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutEpisodes' {...props} />
}

export async function getStaticPaths({ locale }) {
  const { postCount } = await fetchGlobalAllData({ from: 'episodes-page-paths', locale })
  const totalPages = Math.ceil(postCount / EPISODES_PER_PAGE)
  return {
    paths: Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({ params: { page: String(i + 2) } })),
    fallback: true
  }
}

export async function getStaticProps({ params: { page }, locale }) {
  const props = await fetchGlobalAllData({ from: `episodes-page-${page}`, locale })
  const episodePage = props.allPages?.find(p => p.type === 'Page' && (p.slug === 'episodes' || p.id === 'episodes'))
  if (episodePage) props.post = episodePage

  const allPosts = (props.allPages || []).filter(p => p.type === 'Post' && p.status === 'Published')
  const sortedPosts = sortEpisodes(allPosts)
  const pageNumber = Number(page) || 1
  const pagePosts = sortedPosts.slice(EPISODES_PER_PAGE * (pageNumber - 1), EPISODES_PER_PAGE * pageNumber)

  props.posts = pagePosts
  props.page = pageNumber
  props.episodesTotalPages = Math.ceil(sortedPosts.length / EPISODES_PER_PAGE)
  props.archivePosts = groupEpisodesByMonth(pagePosts)
  props.episodeTagCounts = getEpisodeTagCounts(sortedPosts)
  delete props.allPages

  return {
    props,
    revalidate: process.env.EXPORT ? undefined : siteConfig('NEXT_REVALIDATE_SECOND', BLOG.NEXT_REVALIDATE_SECOND, props.NOTION_CONFIG)
  }
}

export default EpisodesPage
