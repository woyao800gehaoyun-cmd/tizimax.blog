import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '@data/site';

export async function GET(context: APIContext) {
  const articles = await getCollection('articles');
  const sorted = [...articles].sort(
    (a, b) => new Date(b.data.updatedAt).getTime() - new Date(a.data.updatedAt).getTime()
  );

  return rss({
    title: `${SITE.brandName}｜2026–2027机场推荐与线路评测`,
    description: SITE.homeDescription,
    site: context.site || SITE.domain,
    items: sorted.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.publishedAt),
      description: post.data.description,
      link: `/articles/${post.id}/`,
    })),
    customData: '<language>zh-cn</language>',
  });
}
