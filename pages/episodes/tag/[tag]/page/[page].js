import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { DynamicLayout } from '@/themes/theme'
import { EPISODES_PER_PAGE, sortEpisodes, groupEpisodesByMonth } from '@/lib/utils/episodes'
import { EPISODE_TAGS, getEpisodeTagCounts } from '../../../index'

const EpisodesByTagPage = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutEpisodes' {...props} />
}

export async function getStaticPaths({ locale }) {
  const props = await fetchGlobalAllData({ from: 'episodes-tag-page-paths', locale })
  const allPosts = (props.allPages || []).filter(p => p.type === 'Post' && p.status === 'Published')
  const sortedPosts = sortEpisodes(allPosts)
  const paths = []
  for (const tag of EPISODE_TAGS) {
    const count = sortedPosts.filter(post => Array.isArray(post.tags) && post.tags.includes(tag)).length
    const totalPages = Math.ceil(count / EPISODES_PER_PAGE)
    for (let page = 2; page <= totalPages; page++) {
      paths.push({ params: { tag, page: String(page) } })
    }
  }
  return { paths, fallback: true }
}

export async function getStaticProps({ params: { tag, page }, locale }) {
  const props = await fetchGlobalAllData({ from: `episodes-tag-${tag}-page-${page}`, locale })
  const episodePage = props.allPages?.find(p => p.type === 'Page' && (p.slug === 'episodes' || p.id === 'episodes'))
  if (episodePage) props.post = episodePage

  const allPosts = (props.allPages || []).filter(p => p.type === 'Post' && p.status === 'Published')
  const sortedPosts = sortEpisodes(allPosts)
  const tagPosts = sortedPosts.filter(post => Array.isArray(post.tags) && post.tags.includes(tag))
  const pageNumber = Number(page) || 1
  const pagePosts = tagPosts.slice(EPISODES_PER_PAGE * (pageNumber - 1), EPISODES_PER_PAGE * pageNumber)

  props.posts = pagePosts
  props.page = pageNumber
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

export default EpisodesByTagPage
