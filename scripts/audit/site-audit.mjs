#!/usr/bin/env node
/**
 * 梯子精选 (tizimax.blog) — 全站构建、SEO、内链、结构化数据与文章字数审计脚本
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const ARTICLES_DIR = path.resolve('src/content/articles');
const SITE_ORIGIN = 'https://tizimax.blog';

let errors = [];
let warnings = [];

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.isFile() && entry.name.endsWith('.html')) list.push(full);
  }
  return list;
}

// 1. Core Artifacts Check
const requiredFiles = [
  'index.html',
  'robots.txt',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'rss.xml',
  '404.html',
  'pagefind/pagefind.js',
  'tizimax2026indexnowkey8842.txt',
];

for (const rel of requiredFiles) {
  if (!fs.existsSync(path.join(DIST, rel))) {
    errors.push(`缺失关键构建产物: dist/${rel}`);
  }
}

// 2. robots.txt check
if (fs.existsSync(path.join(DIST, 'robots.txt'))) {
  const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
  if (/Disallow:\s*\/\s*$/m.test(robots)) {
    errors.push('robots.txt 存在错误的 Disallow: / 规则');
  }
}

// 3. HTML SEO, JSON-LD & Internal Link Audit
const htmlFiles = walkHtml(DIST);
const titles = new Map();
let totalInternalLinks = 0;
let brokenLinks = [];
let validJsonLdCount = 0;

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  const is404 = rel === '404.html' || rel === '404/index.html';
  const html = fs.readFileSync(file, 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const noindexMatch = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);

  if (!titleMatch) errors.push(`${rel}: 缺少 <title>`);
  else if (!is404) {
    const t = titleMatch[1].trim();
    if (titles.has(t)) warnings.push(`重复 Title: "${t}" (${titles.get(t)} 与 ${rel})`);
    else titles.set(t, rel);
  }

  if (!descMatch || !descMatch[1].trim()) errors.push(`${rel}: 缺少 meta description`);
  if (!canonicalMatch || !canonicalMatch[1].startsWith(SITE_ORIGIN)) {
    errors.push(`${rel}: Canonical 缺失或域名不匹配`);
  }
  if (!h1Match) errors.push(`${rel}: 缺少 <h1>`);
  if (!is404 && noindexMatch) errors.push(`${rel}: 正式内容页意外包含 noindex`);

  // JSON-LD check
  const ldMatches = html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
      validJsonLdCount++;
    } catch (e) {
      errors.push(`${rel}: JSON-LD 解析失败 (${e.message})`);
    }
  }

  // Internal link resolution (ignore inline script template literals)
  const htmlWithoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const hrefMatches = htmlWithoutScripts.matchAll(/href="(\/[^"#?]*)"/gi);
  for (const m of hrefMatches) {
    const href = m[1];
    if (
      href.startsWith('/_astro/') ||
      href.startsWith('/images/') ||
      href.startsWith('/pagefind/') ||
      href === '/favicon.svg' ||
      href === '/rss.xml' ||
      href === '/sitemap-index.xml' ||
      href === '/sitemap-0.xml'
    ) {
      continue;
    }
    totalInternalLinks++;
    const clean = href.replace(/^\//, '').replace(/\/$/, '');
    const candidate1 = clean === '' ? path.join(DIST, 'index.html') : path.join(DIST, clean, 'index.html');
    const candidate2 = path.join(DIST, clean);
    if (!fs.existsSync(candidate1) && !fs.existsSync(candidate2)) {
      brokenLinks.push(`${rel} -> ${href}`);
    }
  }
}

if (brokenLinks.length > 0) {
  errors.push(`发现 ${brokenLinks.length} 处站内死链:\n  ` + brokenLinks.slice(0, 20).join('\n  '));
}

// 4. Article Word Count Report
const articleFiles = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md')).sort()
  : [];

let totalCjkChars = 0;
const wordCounts = articleFiles.map((file) => {
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '').trim();
  const cjk = (body.match(/[\u4e00-\u9fff]/g) || []).length;
  const totalNonWs = body.replace(/\s+/g, '').length;
  totalCjkChars += cjk;
  return { file, cjk, totalNonWs };
});

// 5. Sitemap URL count
let sitemapUrls = 0;
if (fs.existsSync(path.join(DIST, 'sitemap-0.xml'))) {
  const xml = fs.readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf8');
  sitemapUrls = (xml.match(/<loc>/g) || []).length;
}

console.log('====================================================');
console.log(' 梯子精选 (tizimax.blog) 全站自动审计报告');
console.log('====================================================');
console.log(`构建页面总数 (HTML): ${htmlFiles.length}`);
console.log(`Sitemap 收录 URL 数: ${sitemapUrls}`);
console.log(`有效 JSON-LD 块总数: ${validJsonLdCount}`);
console.log(`检查站内链接总次数: ${totalInternalLinks} (死链: ${brokenLinks.length})`);
console.log(`原创文章篇数: ${articleFiles.length}`);
console.log(`文章总汉字数: ${totalCjkChars.toLocaleString()} 字 (平均 ${Math.round(totalCjkChars / Math.max(articleFiles.length, 1))} 字/篇)`);
console.log('----------------------------------------------------');
console.log('篇幅最长的 8 篇核心文章：');
[...wordCounts]
  .sort((a, b) => b.cjk - a.cjk)
  .slice(0, 8)
  .forEach((item) => {
    console.log(`  - ${item.file}: ${item.cjk} 汉字 (${item.totalNonWs} 非空字符)`);
  });

if (warnings.length) {
  console.log('\n⚠️ 警告:');
  warnings.forEach((w) => console.log('  - ' + w));
}

if (errors.length) {
  console.error('\n❌ 审计未通过，发现以下错误:');
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}

console.log('\n✅ 全站 SEO、索引、结构化数据与内链审计全部通过！');
