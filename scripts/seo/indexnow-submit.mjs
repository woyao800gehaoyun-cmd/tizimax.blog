#!/usr/bin/env node
/**
 * 梯子精选 (tizimax.blog) — IndexNow URL 通知脚本
 * 说明：IndexNow 仅向 Bing 等支持协议的搜索引擎通知 URL 更新，不保证收录或排名。
 * 用法：
 *   node scripts/seo/indexnow-submit.mjs          # 仅预览待提交清单（Dry Run）
 *   node scripts/seo/indexnow-submit.mjs --submit # 实际发送至 api.indexnow.org
 */
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'tizimax.blog';
const KEY = 'tizimax2026indexnowkey8842';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve('dist/sitemap-0.xml');
const shouldSubmit = process.argv.includes('--submit');

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('❌ 未找到 dist/sitemap-0.xml，请先执行 npm run build。');
  process.exit(1);
}

const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls,
};

console.log(`📋 共从 sitemap-0.xml 解析到 ${urls.length} 个正式 Canonical URL。`);
console.log(`🔑 IndexNow Key 文件：${KEY_LOCATION}`);

if (!shouldSubmit) {
  console.log('ℹ️ 当前为 Dry-Run 预览模式。如需线上部署后实际通知 Bing，请运行：');
  console.log('   node scripts/seo/indexnow-submit.mjs --submit');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`📡 IndexNow API 响应状态：${res.status} ${res.statusText}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
console.log('✅ IndexNow 批量通知已发送完成（注意：仅表示通知成功，不保证即时收录或排名）。');
