import type { PostFrontmatter } from '@/types/post'
import type { RouteMeta } from '@/seo/routeMeta'

const BLOG_TITLE = 'Blog | Jimmy Yao'
const BLOG_DESCRIPTION = 'Notes on building software, systems, and AI agents.'
const BLOG_IMAGE = '/og/default.png'

export function getBlogIndexMeta(): RouteMeta {
  return {
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    path: '/blog',
    type: 'website',
    image: BLOG_IMAGE,
  }
}

export function getBlogPostMeta(post: PostFrontmatter): RouteMeta {
  return {
    title: `${post.title} | Jimmy Yao`,
    description: post.description,
    path: `/blog/${post.slug}`,
    type: 'article',
    image: post.ogImage ?? BLOG_IMAGE,
    publishedTime: post.date,
  }
}

export function getBlogMissingPostMeta(slug?: string): RouteMeta {
  return {
    title: 'Post not found | Jimmy Yao',
    description: slug
      ? `The post "${slug}" could not be found in the blog archive.`
      : 'The requested post could not be found in the blog archive.',
    path: slug ? `/blog/${slug}` : '/blog',
    type: 'website',
    image: BLOG_IMAGE,
  }
}
