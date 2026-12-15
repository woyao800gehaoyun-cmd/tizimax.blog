# 梯子精选 (tizimax.blog) 部署与搜索引擎接入指南

## 1. GitHub + Cloudflare Pages 静态部署配置

- **Framework preset**: `Astro`
- **Build command**: `npm run build`（自动执行 `astro build` 并生成中文 Pagefind 静态索引）
- **Build output directory**: `dist`
- **Root directory**: `/`
- **Node.js version**: `20` 或 `22`（环境变量 `NODE_VERSION=20`）
- **生产自定义域名**: `tizimax.blog`（在 Cloudflare Pages Custom domains 中绑定，确保 HTTPS 与 `www` 跳转至根域一致）

## 2. Bing Webmaster Tools 与 IndexNow 接入

1. 登录 [Bing Webmaster Tools](https://www.bing.com/webmasters)，添加站点 `https://tizimax.blog/`。
2. 推荐使用 DNS TXT 记录或导入 Google Search Console 完成所有权验证。
3. 提交 Sitemap：`https://tizimax.blog/sitemap-index.xml`。
4. 站点根目录已预置 IndexNow 密钥验证文件：`https://tizimax.blog/tizimax2026indexnowkey8842.txt`。
5. 每次新文章或新机场品牌上线后，可运行 `node scripts/seo/indexnow-submit.mjs --submit` 主动通知 Bing（IndexNow 仅通知 URL 更新，不保证收录或排名）。

## 3. Google Search Console 接入

1. 登录 [Google Search Console](https://search.google.com/search-console)，添加域属性 `tizimax.blog`。
2. 在 Cloudflare DNS 添加 TXT 验证记录（请勿由自动化脚本擅自修改 DNS）。
3. 验证完成后提交 `https://tizimax.blog/sitemap-index.xml` 与 `https://tizimax.blog/rss.xml`。
