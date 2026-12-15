export const SITE = {
  domain: 'https://tizimax.blog',
  siteUrl: 'https://tizimax.blog/',
  brandName: '梯子精选',
  slogan: '看懂线路，选对机场。',
  homeTitle: '2026–2027机场推荐：机场品牌评测、线路与套餐选购指南｜梯子精选',
  homeH1: '2026–2027机场推荐',
  secondaryTopicTitle: '2026–2027梯子推荐',
  homeDescription:
    '梯子精选整理2026–2027机场推荐与梯子推荐内容，涵盖机场品牌评测、套餐对比、中转与BGP线路、原生IP、SS、V2Ray、Trojan协议，以及Windows、Mac、Android、iOS和Linux客户端指南，帮助用户了解不同机场服务的差异与选择方法。',
  language: 'zh-CN',
  locale: 'zh_CN',
  yearSpan: '2026–2027',
  updatedAt: '2026-12-15',
  indexNowKey: 'tizimax2026indexnowkey8842',
  ogImage: '/images/og-cover.svg',
} as const;

export const CATEGORIES = [
  { slug: 'recommendation', name: '机场推荐', href: '/airports/', description: '2026–2027机场推荐、梯子推荐、选购清单与品牌对比' },
  { slug: 'review', name: '品牌评测', href: '/brands/', description: '独立拆解机场品牌套餐结构、适用场景与待核验透明标注' },
  { slug: 'lines', name: '线路与IP', href: '/lines/', description: '中转、BGP、直连、IPLC/IEPL专线以及原生IP与住宅IP深度解析' },
  { slug: 'protocols', name: '协议百科', href: '/protocols/', description: 'SS、SSR、V2Ray、VMess、VLESS、Trojan与sing-box协议机理' },
  { slug: 'clients', name: '客户端指南', href: '/clients/', description: 'Windows、Mac、Android、iOS与Linux全平台代理客户端配置' },
  { slug: 'troubleshooting', name: '故障排查', href: '/faq/', description: '订阅导入、连接失败、订阅失效与兼容性问题系统排障' },
] as const;
