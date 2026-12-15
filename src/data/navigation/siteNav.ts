export interface NavSubItem {
  label: string;
  href: string;
  desc?: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavSubItem[];
}

export const SITE_NAV: NavItem[] = [
  {
    label: '首页',
    href: '/',
  },
  {
    label: '机场推荐',
    href: '/airports/',
    children: [
      { label: '2026–2027机场推荐', href: '/articles/2026-2027-airport-recommendation/', desc: '年度核心总指南与选购框架' },
      { label: '2026–2027梯子推荐', href: '/articles/2026-2027-ladder-recommendation/', desc: '多场景梯子推荐与避坑策略' },
      { label: '机场选购指南', href: '/articles/airport-pricing-billing-guide/', desc: '套餐价格、流量计费与预算控制' },
      { label: '机场品牌对比', href: '/compare/', desc: '交互式品牌与套餐横向对比' },
      { label: '机场推荐排行', href: '/ranking/', desc: '按计费周期与需求分类整理' },
    ],
  },
  {
    label: '机场排行榜',
    href: '/ranking/',
    children: [
      { label: '综合机场推荐', href: '/ranking/', desc: '动态数据库全品牌综合展示' },
      { label: '月付机场', href: '/ranking/#monthly', desc: '低门槛灵活按月续费方案' },
      { label: '年付机场', href: '/ranking/#yearly', desc: '百元内限时年付小包精选' },
      { label: '中转机场', href: '/articles/transit-airport-guide/', desc: '国内入口转发架构解析' },
      { label: 'BGP机场', href: '/articles/bgp-airport-guide/', desc: '多线BGP智能路由科普' },
      { label: '直连机场', href: '/articles/direct-airport-guide/', desc: '直连线路优缺点与适用场景' },
    ],
  },
  {
    label: '机场品牌库',
    href: '/brands/',
    children: [
      { label: '全部机场品牌', href: '/brands/', desc: '支持筛选与排序的动态品牌库' },
      { label: '品牌详情', href: '/airports/', desc: '进入各品牌独立档案与套餐页' },
      { label: '品牌评测', href: '/articles/airport-brands-directory/', desc: '机场品牌大全与深度评测入口' },
      { label: '套餐资料', href: '/articles/airport-pricing-billing-guide/', desc: '折前单价与流量重置机制说明' },
      { label: '品牌对比', href: '/compare/', desc: '自由勾选品牌并排核对参数' },
    ],
  },
  {
    label: '线路图鉴',
    href: '/lines/',
    children: [
      { label: '中转线路', href: '/articles/transit-airport-guide/', desc: '公网中转与隧道加密机制' },
      { label: 'BGP线路', href: '/articles/bgp-airport-guide/', desc: '三网动态路由调度特点' },
      { label: '直连线路', href: '/articles/direct-airport-guide/', desc: '无中转直连与晚高峰特征' },
      { label: 'IPLC线路', href: '/articles/iplc-vs-iepl-guide/', desc: '国际私有专线架构解析' },
      { label: 'IEPL线路', href: '/articles/iplc-vs-iepl-guide/#iepl', desc: '以太网专线与IPLC差异对比' },
    ],
  },
  {
    label: '客户端中心',
    href: '/clients/',
    children: [
      { label: 'Windows', href: '/articles/windows-airport-clients-guide/', desc: 'Clash Verge / V2RayN 等' },
      { label: 'Mac', href: '/articles/mac-airport-clients-guide/', desc: 'macOS 全系客户端与分流' },
      { label: 'Android', href: '/articles/android-airport-clients-guide/', desc: 'v2rayNG / Clash Meta 等' },
      { label: 'iOS', href: '/articles/ios-airport-clients-guide/', desc: 'Shadowrocket / Quantumult X / Stash' },
      { label: 'Linux', href: '/articles/linux-airport-clients-guide/', desc: 'sing-box / Mihomo 桌面与终端' },
    ],
  },
  {
    label: '协议百科',
    href: '/protocols/',
    children: [
      { label: 'SS', href: '/articles/ss-airport-guide/', desc: 'Shadowsocks 轻量加密协议' },
      { label: 'SSR', href: '/articles/ssr-airport-guide/', desc: 'ShadowsocksR 历史与现状' },
      { label: 'V2Ray', href: '/articles/v2ray-airport-guide/', desc: 'V2Ray 核心生态与传输层' },
      { label: 'VMess', href: '/articles/v2ray-airport-guide/#vmess', desc: '时间同步与加密传输机制' },
      { label: 'VLESS', href: '/articles/vless-protocol-guide/', desc: '无冗余加密与 Reality 趋势' },
      { label: 'Trojan', href: '/articles/trojan-airport-guide/', desc: 'TLS 伪装与高兼容性方案' },
      { label: 'sing-box', href: '/articles/sing-box-complete-guide/', desc: '新一代通用代理核心架构' },
    ],
  },
  {
    label: '使用教程',
    href: '/guides/',
    children: [
      { label: 'Clash', href: '/articles/clash-airport-recommendation-guide/', desc: 'Clash 生态与规则分流总览' },
      { label: 'Clash Verge', href: '/articles/clash-verge-tutorial/', desc: 'Clash Verge Rev 安装与订阅' },
      { label: 'Clash Meta', href: '/articles/clash-meta-tutorial/', desc: 'Mihomo 内核配置与新协议' },
      { label: 'V2RayN', href: '/articles/v2rayn-tutorial/', desc: 'Windows 经典多核心客户端' },
      { label: 'Shadowrocket', href: '/articles/shadowrocket-tutorial/', desc: 'iOS 小火箭完整上手指南' },
      { label: 'Quantumult X', href: '/articles/quantumult-x-tutorial/', desc: '圈X分流规则与策略组' },
      { label: 'Stash', href: '/articles/stash-tutorial/', desc: 'iOS/macOS Clash 规则兼容端' },
      { label: 'v2rayNG', href: '/articles/v2rayng-tutorial/', desc: 'Android 主流轻量客户端' },
    ],
  },
  {
    label: '故障排查',
    href: '/faq/',
    children: [
      { label: '连接失败', href: '/articles/airport-connection-failed-troubleshooting/', desc: '节点无响应与端口/系统代理排查' },
      { label: '订阅失效', href: '/articles/airport-subscription-failed-troubleshooting/', desc: '拉取报错、域名屏蔽与转换修复' },
      { label: '配置错误', href: '/articles/airport-subscription-import-tutorial/', desc: '订阅格式不匹配与YAML校验' },
      { label: '客户端兼容性', href: '/articles/clash-for-windows-legacy-compatibility/', desc: '老旧客户端协议断代排查' },
      { label: '常见问题', href: '/faq/', desc: '梯子精选全站高频问答索引' },
    ],
  },
];
