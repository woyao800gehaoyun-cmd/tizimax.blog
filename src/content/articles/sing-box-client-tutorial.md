---
title: "sing-box客户端教程：多平台配置结构、TUN模式与订阅转换实操"
seoTitle: "sing-box客户端教程：2026全平台配置结构、TUN模式与订阅转换指南 | 梯子精选"
description: "手把手掌握2026新一代代理核心sing-box客户端：涵盖Windows/macOS/Linux/iOS/Android官方图形客户端选型、1.11+ JSON配置结构、rule_set二进制规则集、TUN协议栈、机场订阅转换及排障。"
category: "clients"
categoryLabel: "客户端指南"
cluster: "客户端中心"
primaryKeyword: "sing-box客户端教程"
keywords:
  - "sing-box客户端教程"
  - "Linux客户端教程"
  - "sing-box订阅配置"
  - "sing-box TUN模式"
  - "sing-box订阅转换"
  - "sing-box多平台客户端"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 22
faq:
  - q: "sing-box 官方有图形界面客户端吗，还是只能敲命令行？"
    a: "官方不仅提供跨平台命令行核心（适合 Linux 服务器与软路由），还正式维护了 iOS（SFI）、macOS（SFM）、Android（SFA）以及 Apple TV（SFT）的原生免费图形界面客户端；在 Windows 和 Linux 桌面端，则常用基于 sing-box 内核的 Hiddify、NekoRay/Throne 或 GUI.for.SingBox。"
  - q: "普通机场只提供 Clash 或 V2Ray 订阅，能在 sing-box 客户端里用吗？"
    a: "可以。首先确认机场后台是否已经新增“sing-box 原生订阅”；如果暂时没有，可以通过自部署的 Sub-Store 配合现代模板将机场的 Clash 或通用订阅实时转换为兼容 sing-box 1.11+ 规范的 JSON 链接，或者直接在桌面和安卓端使用自带自动解析层的 Hiddify 客户端。"
  - q: "为什么旧版 sing-box 配置文件升级新版本后会直接报错无法启动？"
    a: "sing-box 版本迭代节奏很快，1.11 与 1.12 及以上版本逐步废弃了早期的 `geoip`/`geosite` 内置字段以及旧式 `dns-out`/`block` 路由出站写法，全面转向二进制规则集（`rule_set` / `.srs`）与新版路由动作（`action: sniff` / `hijack-dns` / `reject`）。升级核心后务必同步更新配置模板。"
  - q: "sing-box 的 TUN 模式和普通系统代理（Mixed/HTTP）有什么区别？"
    a: "普通系统代理只接管主动遵循操作系统代理设置的浏览器和部分桌面软件；而 TUN 模式会在系统底层创建一块虚拟网卡，接管整机几乎所有 TCP 与 UDP 流量（包括终端里的 git、curl、pip、Docker 以及不支持代理设置的客户端），在 Linux 和开发环境下体验远胜系统代理。"
  - q: "为什么开启 sing-box 的 TUN 模式后，电脑不但翻不了墙，连国内网站也彻底断网了？"
    a: "最常见的原因有两个：一是 `route` 区块漏掉了 `auto_detect_interface: true`，导致代理核心发往机场服务器的加密流量又被自己创建的 TUN 网卡重新吸了回去，形成路由死循环；二是 `route.rules` 中缺失 `hijack-dns` 动作，导致系统 DNS 查询无法正常回传。"
  - q: "sing-box 首次启动卡在下载规则集，或者提示 rule_set download failed 怎么办？"
    a: "这是因为配置里的远程 `.srs` 规则集托管在 GitHub，而你的 `download_detour` 被设成了 `direct`（直连下载）导致被本地网络阻断，或者设为 `proxy` 但在首次启动尚未建立节点连接时超时。解决办法是将 `download_detour` 指向有效代理组、改用国内可直连的镜像源，或在本地预置 `.srs` 文件并开启 `cache_file` 缓存。"
howToSteps:
  - name: "按操作系统选定对应的 sing-box 官方或社区客户端"
    text: "iOS 选官方 SFI、macOS 选 SFM、Apple TV 选 SFT、Android 选 SFA；Windows 与 Linux 桌面端按上手门槛选 Hiddify 或 GUI.for.SingBox；Linux 服务器与软路由直接安装官方 sing-box 二进制并托管给 systemd。"
  - name: "获取机场原生 sing-box 订阅或完成安全格式转换"
    text: "优先在机场后台复制原生 sing-box JSON 订阅链接；若机场仅提供 Clash 或 Base64 订阅，使用自部署 Sub-Store 或支持本地转换的客户端生成适配最新 sing-box 版本的配置文件。"
  - name: "核对新版 JSON 核心区块与 .srs 二进制规则集"
    text: "检查配置文件中的 dns、inbounds（TUN 或 mixed）、outbounds、route、rule_set 与 experimental 结构，确保使用新版 action 路由动作并开启 auto_detect_interface 与 cache_file 缓存。"
  - name: "执行语法校验、开启连接并验证全链路分流"
    text: "命令行端运行 `sing-box check -c config.json` 确认零报错后启动服务；图形客户端导入远程配置后开启开关，分别测试国内直连、海外代理、终端命令与 DNS 解析是否全部正常。"
  - name: "按网络环境微调协议栈、IPv6 策略与网页管理面板"
    text: "将 TUN 协议栈设为兼容性与性能兼顾的 mixed，按需开启 prefer_ipv4 与 MetaCubeXD 网页控制台，移动端控制 urltest 测速间隔以降低待机耗电。"
relatedSlugs:
  - "sing-box-complete-guide"
  - "linux-airport-clients-guide"
  - "android-airport-clients-guide"
  - "ios-airport-clients-guide"
  - "airport-subscription-import-tutorial"
---

如果你在 2026 年依然只把代理工具停留在“装个图形界面、复制粘贴完事”的认知里，可能很难理解为什么越来越多开发者、Linux 用户和软路由玩家都在往 **sing-box** 迁徙。但只要你真正同时维护过电脑、手机、Linux 开发机和家庭旁路由，就会立刻体会到它的爽点：**一套统一的 JSON 配置语言，一个极其轻量的单二进制核心，把 VLESS-Reality、Hysteria2、TUIC、AnyTLS、ShadowTLS、WireGuard、Shadowsocks 2022 等几乎所有现代协议一网打尽，而且官方直接免费维护了 iOS、macOS、Android 和 Apple TV 全套原生图形客户端**。

不过，我在处理日常排障咨询时也发现，sing-box 的上手曲线确实比 Clash 系陡峭一点——它最大的劝退点不在“装不上”，而在**版本迭代极快导致网上一大堆老教程的 JSON 字段已经报废**，再加上不少新手分不清 `inbound`、`outbound`、`route` 与 `dns` 之间的数据流向，动不动就在开启 TUN 模式后把整台电脑搞断网。

如果你想先从宏观上了解它的设计理念与协议版图，可以先看 [sing-box 完整指南](/articles/sing-box-complete-guide/)；而这篇 **sing-box客户端教程** 会完全聚焦一线实操：帮你在全平台挑对客户端、彻底看懂新版（1.11/1.12+）JSON 配置结构、稳妥跑通 TUN 模式与 Linux 命令行部署，并把普通机场订阅安全、无痛地接进 sing-box。

---

## 一、全平台 sing-box 客户端选型对照：别下错壳，也别盲目折腾

sing-box 生态由两条线组成：一条是官方团队亲自维护的 **sing-box VT / SFA 原生图形客户端与命令行核心**，特点是极致干净、免费无广告、紧跟内核最新特性；另一条是社区围绕 sing-box 内核打造的**第三方桌面 GUI 客户端**，特点是自带订阅解析或图形化配置编辑器，对 Windows 和 Linux 桌面用户更友好。

按你手头的设备对号入座即可，没必要在选型阶段浪费时间：

| 操作系统 | 推荐客户端 | 产品形态 | 官方获取渠道 | 真实使用特点与适用人群 |
| :--- | :--- | :--- | :--- | :--- |
| **iOS / iPadOS** | **sing-box VT (SFI)** | 官方免费原生 GUI | 海外区 App Store | 免费无内购、原生极简、支持 iCloud 同步，但要求配置文件必须是合法 sing-box JSON |
| **macOS** | **sing-box VT (SFM)** | 官方免费原生 GUI | 海外区 App Store / GitHub | 支持系统扩展（System Extension），TUN 极稳、内存占用极低，适合开发与常驻 |
| **Apple TV (tvOS)** | **sing-box VT (SFT)** | 官方免费原生 GUI | 海外区 App Store | 通过局域网或 iCloud 同步手机端配置，客厅电视看流媒体零成本方案 |
| **Android** | **sing-box for Android (SFA)** | 官方开源原生 GUI | GitHub Releases / Google Play | 轻量省电、支持精细分应用代理、紧跟官方内核更新，适合进阶安卓用户 |
| **Windows / Linux 桌面（省心派）** | **Hiddify** | 开源跨平台 GUI | GitHub Releases | **自带订阅自动兼容层**，直接粘贴普通 Clash 或 V2Ray 链接就能跑，新手零门槛 |
| **Windows / Linux 桌面（掌控派）** | **GUI.for.SingBox** 或 **Throne** | 开源跨平台 GUI | GitHub Releases | 界面直观展示规则集、出站分组与核心日志，适合喜欢自己掌控 JSON 模板的用户 |
| **Linux 服务器 / 软路由** | **sing-box CLI 核心** | 命令行守护进程 | 官方 GitHub / APT / RPM 源 | 配合 `systemd` 开机自启与网页仪表盘，资源占用极低，Linux 运维与透明网关首选 |

如果你的主力工作环境是 Ubuntu、Debian、Arch 或各种无桌面 Linux 服务器，强烈建议同步搭配阅读 [Linux 机场客户端指南](/articles/linux-airport-clients-guide/)；想和其他内核（如 Mihomo、Xray）做横向取舍，则可以直接回 [客户端中心](/clients/) 查看完整选型地图。

---

## 二、彻底看懂新版 sing-box（1.11+）JSON 配置结构

很多人一打开 sing-box 的 `.json` 文件，看到满屏大括号就头皮发麻。其实只要把它的结构拆开看，它比 Clash YAML 的隐式魔法要诚实得多——**一切数据流向都明明白白写在六个顶层区块里，没有隐藏的默认黑盒**。

| JSON 顶层区块 | 核心职责 | 1.11 / 1.12+ 新版避坑要点 |
| :--- | :--- | :--- |
| **`log`** | 控制日志级别与输出位置 | 日常设为 `warn` 减少磁盘写入；排障时临时改为 `info` 或 `debug` |
| **`dns`** | 域名解析分流、DoH/DoT 与 FakeIP | 严格区分 `remote`（经代理查询海外域名）与 `local`（直连查国内域名），防止 DNS 泄露与污染 |
| **`inbounds`** | 接收本机或局域网流量的入口 | 常见为 `tun`（虚拟网卡接管全机 TCP/UDP）和 `mixed`（本地 HTTP + SOCKS5 混合端口） |
| **`outbounds`** | 所有出口节点与策略组 | 包含机场具体节点、`selector`（手动选择）、`urltest`（自动测速）以及 `direct`（直连） |
| **`route`** | 决定每条连接去哪里的分流大脑 | **新版核心变化**：废弃旧式 `geosite`/`geoip` 与 `dns-out`/`block`，全面改用 **`rule_set`（`.srs`）** 与 **`action` 路由动作** |
| **`experimental`** | 外部管理面板与本地持久化缓存 | 开启 `clash_api` 可用浏览器面板测速切节点；开启 `cache_file` 可记住上次选点并缓存规则集 |

### 新版标准配置骨架示例（可直接对照理解每个字段）

下面这份精简骨架完整展示了新版 sing-box 的推荐写法。不要死记硬背，重点看每一块是怎么咬合在一起的：

```json
{
  "log": {
    "level": "warn",
    "timestamp": true
  },
  "dns": {
    "servers": [
      {
        "tag": "dns_remote",
        "address": "https://1.1.1.1/dns-query",
        "detour": "proxy"
      },
      {
        "tag": "dns_direct",
        "address": "223.5.5.5",
        "detour": "direct"
      }
    ],
    "rules": [
      {
        "outbound": "any",
        "server": "dns_direct"
      },
      {
        "rule_set": "geosite-cn",
        "server": "dns_direct"
      }
    ],
    "final": "dns_remote",
    "strategy": "prefer_ipv4"
  },
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "mixed"
    },
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "outbounds": [
    {
      "type": "selector",
      "tag": "proxy",
      "outbounds": ["auto", "node-hk-01", "node-sg-01", "node-jp-01"]
    },
    {
      "type": "urltest",
      "tag": "auto",
      "outbounds": ["node-hk-01", "node-sg-01", "node-jp-01"],
      "url": "https://www.gstatic.com/generate_204",
      "interval": "10m",
      "tolerance": 50
    },
    {
      "type": "direct",
      "tag": "direct"
    }
  ],
  "route": {
    "auto_detect_interface": true,
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "proxy"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "proxy"
      }
    ],
    "final": "proxy"
  },
  "experimental": {
    "cache_file": {
      "enabled": true,
      "store_rdrc": true
    },
    "clash_api": {
      "external_controller": "127.0.0.1:9090"
    }
  }
}
```

### 读懂这份配置里最容易踩坑的 5 个关键设计
1. **为什么 `dns.rules` 第一条常写 `{"outbound": "any", "server": "dns_direct"}`？**
   这是一个极其重要的防死锁设计：当 sing-box 自己要连接机场节点域名（比如 `hk01.example-airport.com`）时，它必须先用国内直连 DNS 把这个节点域名解析成真实 IP，才能建立代理连接。如果没有这条规则，解析节点域名又试图走 `dns_remote`（而 `dns_remote` 又要走 `proxy`），瞬间就会陷入“鸡生蛋蛋生鸡”的死锁。
2. **为什么新版把 `sniff` 和 `hijack-dns` 写进了 `route.rules`？**
   早期版本是在 `inbound` 里写 `"sniff": true`，且在 `outbounds` 里专门建一个 `"type": "dns"` 的虚拟出站。1.11+ 版本把这些动作全部统一收口为路由规则里的 **`action`**——流量一进来先执行 `sniff`（嗅探真实域名，避免只看到 IP 导致域名规则失效），紧接着遇到 DNS 协议包直接 `hijack-dns` 交给内置 DNS 模块处理，整个管线清晰且性能更高。
3. **为什么必须转向 `.srs` 二进制规则集（`rule_set`）？**
   老版内置的 `geosite.db` / `geoip.db` 体积动辄十几兆，在 iOS 50MB 内存墙和低配路由器上极易撑爆内存。`.srs` 是 sing-box 专门设计的编译后二进制规则集，按需只拉取你真正用到的类别（例如 `geosite-cn.srs`、`geoip-cn.srs`、`geosite-openai.srs`），加载速度和内存占用直接降了一个量级。
4. **`auto_detect_interface: true` 绝不能漏**：
   在 Linux 和桌面端开 TUN 模式时，这条开关会让 sing-box 自动绑定物理网卡出口（如 `eth0` 或 `wlan0`），保证代理核心发出去的加密包直接走物理网卡，绝不会掉进自己建的 `tun-in` 虚拟网卡里打转。
5. **`cache_file` 是省心开关**：
   开启 `cache_file` 后，你手动切好的节点在重启客户端后会被自动记住，而且远程下载好的 `.srs` 规则集也会持久化在本地缓存中，不用每次重启都重新等 GitHub 下载。

### 常见业务场景的路由编排实战：怎么分流才不打架？

很多用户把基础骨架跑通之后，很快就会遇到更细致的需求：比如“我日常网页想走香港低延迟自动测速，但 ChatGPT 和 Claude 必须死死锁在美国或日本节点，绝不能切到香港”“公司内网的几个私有域名必须直连”“YouTube App 在晚高峰走 QUIC 老是转圈”。在 sing-box 里，这些需求全部通过 **`route.rules` 的自上而下顺序匹配** 来完成——排在越前面的规则优先级越高，一旦命中就立刻停止向下匹配。

在实际编写或审查模板的 `route.rules` 时，建议严格遵守下面这套分层顺序，能避开绝大部分分流错乱：

1. **第一层：协议嗅探与 DNS 劫持（永远置顶）**
   先把 `sniff` 和 `protocol: "dns" -> hijack-dns` 放在最前面。如果把它们放到了普通域名规则后面，很多走 IP 直连或系统默认 DNS 的请求还没来得及还原出真实域名，就已经被错误地丢进兜底代理或直连了。
2. **第二层：强制拦截与协议降级（按需开启）**
   如果你所在的宽带运营商对 UDP 限速严重，导致浏览器或手机 App 看视频时走 HTTP/3（QUIC）频繁卡顿转圈，可以在这一层加入一条阻断 `udp` 且目标端口为 `443` 的 `action: "reject"` 规则，迫使客户端无缝回退到稳定的 TCP 通道；同时也可以在这里挂载精简的广告或遥测拦截规则集。
3. **第三层：本地私有地址与公司内网白名单（最高优先直连）**
   `ip_is_private: true` 必须放在所有海外与兜底规则之前，确保局域网路由器后台（`192.168.x.x`）、内网打印机、群晖 NAS 以及公司内网私有网段（`10.x.x.x`、`172.16.x.x`）永远走 `direct`。如果公司内网有自定义域名（哪怕后缀是 `.com` 或 `.net`），也务必把它们写在这一层的 `domain_suffix` 里指向 `direct`。
4. **第四层：精细业务分流组（AI、流媒体、电报、学术）**
   在这一层把 `geosite-openai`、`geosite-anthropic`、`geosite-netflix`、`geosite-disney` 等 `.srs` 规则集分别指向对应的 `selector` 手动策略组。切记把 AI 分组指向手动选择（不要挂在自动测速组上），避免对话中途切换地区 IP 触发账号安全验证或对话中断。
5. **第五层：国内域名与国内 IP 直连（`geosite-cn` 与 `geoip-cn`）**
   把国内主流网站和大陆 IP 段全部送回 `direct`，既省机场流量，又保证微信、网银、国内电商和视频站维持满速直连。
6. **第六层：兜底出口（`final: "proxy"`）**
   前面五层都没命中的未知海外小众网站、新上线工具或冷门开源镜像，统一交由 `final` 指定的默认代理策略组接管，实现“黑名单不用天天手动加，新出的海外站点开箱就能开”。

---

## 三、机场订阅接入实操：原生订阅与安全转换方案

看懂了配置结构，下一步就是把你买的机场节点接进来。目前市面上的机场分为两类：一类是已经跟进现代面板、直接提供 **sing-box 原生订阅** 的服务（像 [光年梯](/articles/guangnianti-review/)、[极连云](/articles/jilianyun-review/)、[快狸](/articles/kuaili-review/)、[速界](/articles/sujie-review/)、[边缘节点](/articles/bianyuan-review/)、[可信云](/articles/kexinyun-review/) 等在 [机场品牌库](/airports/) 中均可查看支持的协议与订阅形态）；另一类是老牌机场，后台只给 Clash YAML 或通用 Base64 链接。针对这两种情况，实操路径完全不同：

### 情况一：机场原生支持 sing-box 订阅（最稳、最省事）
1. 登录机场用户后台，找到标明 **sing-box 订阅**（或确认通用订阅能通过 `sing-box` User-Agent 自动下发 JSON）的链接并复制。
2. **官方图形客户端（SFI / SFM / SFA）操作步骤**：
   - 打开客户端，切换到 **Profiles（配置）** 标签页，点击 **New Profile（新建配置）**。
   - **Name** 填机场备注名；**Type** 选择 **`Remote（远程）`**；**URL** 粘贴刚才复制的 sing-box 订阅链接。
   - 打开 **Auto Update（自动更新）**，更新间隔 `Auto Update Interval` 建议设为 `720`（12 小时）或 `1440`（24 小时），点击 **Create（创建）**。
   - 切回 **Dashboard（仪表盘）**，选中刚建好的配置，打开顶部总开关（首次需允许添加系统 VPN / 网络扩展）。连接成功后，进入 **Groups（分组）** 页面点击闪电图标测速并挑选目标地区节点即可。
3. **核对版本兼容性**：如果机场下发的 sing-box 订阅模板比较老（还在用 1.10 以前的旧字段），而你装的是最新的 1.12+ 客户端，导入后启动可能会报 `unknown field` 或 `deprecated` 报错。此时可以先在后台工单反馈请机场更新面板模板，或者改用下面的方案二自己套用现代模板转换。

### 情况二：机场只有 Clash / 通用 Base64 订阅 → 三条安全转换路径
在这里必须先划一条安全红线：**千万不要随手在搜索引擎里找个来历不明的“免费在线 sing-box 订阅转换网站”，把你的机场订阅链接直接贴进去**。订阅链接里带着你的个人鉴权 Token，交给不可信的第三方后端服务器，等于把你的流量额度白送给别人记录和盗刷。

真正安全且落地的做法只有以下三条，按上手门槛从低到高排列：

1. **懒人免折腾方案（Windows / Linux / Android）：直接用 Hiddify**
   如果你不想研究 Sub-Store，也不想手改 JSON，在桌面端和安卓端直接使用基于 sing-box 内核的 **Hiddify** 是最快路径。它内置了本地格式解析层，直接粘贴机场的 Clash YAML 或通用 Base64 链接，客户端会在本地自动将其翻译成合规的 sing-box 运行配置，节点与分流一步到位，且订阅链接完全不经过任何第三方转换服务器。
2. **全平台标准方案（推荐给 iOS SFI / macOS SFM / Linux 用户）：自部署 Sub-Store**
   **Sub-Store** 是目前开源社区最成熟的本地/自建订阅管理工具。你可以在自己的轻量云服务器、家里 NAS 的 Docker 或者本地电脑上运行 Sub-Store：
   - 把你的主力机场和备用机场订阅导入 Sub-Store 的“订阅管理”；
   - 挂接一份开源社区维护的 **sing-box 1.11/1.12+ 标准模板**（内置 `.srs` 规则集、国内直连、AI 与流媒体分组）；
   - 生成一条只属于你自己的远程 sing-box JSON 订阅链接，填进 iPhone（SFI）、Mac（SFM）、Android（SFA）和 Linux 服务器里。以后不管换哪家机场，所有设备上的分组名、分流习惯和 DNS 策略永远保持 100% 统一。
3. **极客离线方案：本地脚本定时拉取生成**
   在 Linux 服务器或软路由上，也可以使用开源转换脚本（如 `sing-box-subscribe` 等本地工具）配合 `cron` 定时任务，在本地拉取机场节点并拼装进固定的 JSON 模板里，生成后自动执行 `sing-box check` 校验，校验通过才平滑重载 `systemctl reload sing-box`。这样即使机场临时下发了畸形内容，也不会把当前正在运行的代理服务冲垮。

更多关于订阅格式差异、UA 自动识别与转换安全红线的细节，可以延伸阅读 [机场订阅导入教程](/articles/airport-subscription-import-tutorial/)。

### 从 Clash / v2rayN 平滑迁移到 sing-box 的三步过渡法

如果你目前在主力电脑和手机上已经有一套跑得很稳的 Clash Verge Rev 或 v2rayN，千万不要一上来就把老客户端直接卸载干净然后硬切 sing-box——一旦新模板里少了一个逗号或者 `.srs` 规则集下载失败，你连上网查文档的通道都没了。更稳妥的工程迁移姿势分三步：

- **第一步：先用 `mixed` 端口并行试跑，不动老客户端**
  保留现有 Clash / v2rayN 处于关闭或待机状态，先在 sing-box 里关闭 TUN、只开一个不冲突的本地端口（比如 `2080`），用浏览器测试插件或命令行 `curl -x http://127.0.0.1:2080 https://www.google.com` 验证节点握手、分流规则与 DNS 均无异常。
- **第二步：切换接管并核对高频业务**
  确认基础连通没问题后，彻底退出老客户端（务必检查系统代理开关已清空），再开启 sing-box 的 TUN 模式。依次打开你每天必用的五类场景：国内网银与微信、公司内网与 Git 仓库、ChatGPT/Claude 等 AI 工具、YouTube/Netflix 流媒体、以及终端命令行包管理器（`apt`/`brew`/`pip`/`npm`），确认没有漏代理也没有误代理。
- **第三步：配置双机场冗余与防失联备忘**
  迁移完成后，别忘了把你的备用按量机场订阅也一并接入（或者在 Sub-Store 里做双源合并与独立分组），并把两家机场的永久发布页存进密码管理器。这样即便未来主力机场临时维护或更换订阅域名，你也能在十秒内切到备用线路继续干活。

---

## 四、TUN 模式深度实操：协议栈选择与全平台权限避坑

如果只开 `mixed` 本地 HTTP/SOCKS5 代理端口，你在浏览器里上网或许没问题，但一到终端敲 `git clone`、`docker pull`、`pip install`、`brew update` 或者打开某些不读系统代理设置的桌面客户端，流量全都会走直连然后直接超时。**TUN 模式**通过操作系统底层虚拟网卡接管几乎所有三层/四层流量，正是 sing-box 在开发与跨平台场景下最核心的杀手锏。

### 1. `stack`（网络协议栈）怎么选？别乱填
在 `inbounds` 的 `tun` 区块里，`stack` 参数直接决定了 sing-box 处理虚拟网卡数据包的底层引擎，目前有三个选项：

| 协议栈选项 | 工作机制 | 性能与内存 | 兼容性表现 | 推荐使用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **`system`** | 直接调用操作系统内核原生 TCP/IP 协议栈 | **最高性能、最低 CPU 占用** | 偶尔受 Windows 防火墙、部分精简 Linux 内核或受限容器限制 | 追求极限吞吐、确认系统环境纯净的物理机与软路由 |
| **`gvisor`** | 在用户态用纯 Go 实现完整网络协议栈 | 吞吐略低于 system，内存略高 | **兼容性极佳**，基本不受宿主机防火墙策略干扰 | 特殊容器环境、老旧系统、或 `system` 栈出现异常丢包时的兜底 |
| **`mixed`（最推荐）** | **TCP 走 `system` 栈，UDP 走 `gvisor` 栈** | 极高（主力 TCP 流量无用户态损耗） | 极佳（完美规避系统 UDP 处理怪癖） | **95% 用户的默认首选**，兼顾高速下载与 UDP/QUIC 稳定性 |

### 2. 四大平台开启 TUN 的权限与冲突细节
- **Windows**：开启 TUN 需要创建 `WinTUN` 虚拟网卡并修改系统路由表，普通用户权限无法执行。使用 Hiddify 或 GUI.for.SingBox 时，必须**以管理员身份运行**或安装内置的系统服务（Service Mode）；同时切忌和网易 UU / 雷神加速器、Clash Verge Rev 的 TUN 模式或公司内网 VPN（EasyConnect / GlobalProtect）同时开启，否则多块虚拟网卡抢夺默认路由会立刻导致全机断网。
- **macOS / iOS**：官方 SFM 与 SFI 直接调用苹果原生的 **Network Extension（NEPacketTunnelProvider）**，安装后按提示在系统设置中允许系统扩展/VPN 配置即可。注意 macOS 端如果此前开过其他代理软件的系统代理（HTTP/SOCKS5），开启 SFM 的 TUN 前请先确认系统网络设置里的手动代理开关已全部清空。
- **Android**：官方 SFA 通过系统标准 `VpnService` 接管流量。非常建议在 SFA 设置里开启 **分应用代理（Exclude Package）**，把国内网银、支付类、本地局域网工具和不需要代理的国产大型视频 App 排除在外，既能避免风控弹窗，又能显著降低手机发热。详见 [Android 机场客户端指南](/articles/android-airport-clients-guide/)。
- **Linux**：运行 sing-box 需要创建 `tun` 设备并写入 `ip route` / `ip rule` 策略路由。如果以 `root` 或 `systemd` 服务运行，默认即具备权限；若希望以普通用户运行二进制，需使用 `setcap` 授予网络管理能力：
  ```bash
  sudo setcap cap_net_admin,cap_net_bind_service,cap_net_raw=+ep /usr/bin/sing-box
  ```

### 3. 什么时候不该开 TUN，而该用 `mixed` 端口？
虽然 TUN 很香，但有两个场景反而不建议无脑开 TUN：
- **远程 SSH 连接中的无头 Linux 服务器**：如果你正在通过公网 SSH 远程维护一台云服务器，贸然在远程机器上开启带 `auto_route: true` 的 TUN 模式，一旦路由规则写错把 SSH 回程流量劫持进代理，你会瞬间把自己锁在服务器门外！在远端服务器上，更稳妥的做法是只开 `mixed` 本地端口（如 `127.0.0.1:2080`），需要走代理的命令再通过 `export https_proxy=http://127.0.0.1:2080` 按需放行。
- **需要同时挂载强校验公司内网 VPN 的办公电脑**：部分企业零信任 VPN 客户端会强制锁死系统路由表并检测第三方虚拟网卡。此时关闭 sing-box 的 TUN，仅保留 `mixed` 端口，再配合浏览器代理插件（如 ZeroOmega）做应用级分流，就能和公司 VPN 和平共处。

---

## 五、Linux 命令行部署与网页仪表盘运维全流程

对于 Ubuntu、Debian、Fedora、Arch 等 Linux 系统用户，直接跑官方 `sing-box` 二进制配合 `systemd` 托管，比装一堆重型 Electron 桌面客户端要稳得多、省内存得多。下面是一套经过大量生产与开发机验证的标准部署流水线：

### 1. 安装官方 sing-box 二进制
推荐直接通过官方维护的包仓库或 GitHub Releases 安装（以 Debian / Ubuntu 为例，优先参考官方文档提供的最新 APT 源或直接下载对应架构 `amd64`/`arm64` 的 `.deb` 包安装），安装完成后先确认版本号：
```bash
sing-box version
```
务必核对你的客户端大版本号（如 `1.11.x` 或 `1.12.x`）与你的 `config.json` 模板版本一致，这是避免语法报错的第一道防线。

### 2. 放置配置并执行上线前强制校验（最关键一步）
将整理好的配置文件放到 `/etc/sing-box/config.json`，在启动或重启服务之前，**养成条件反射先跑一遍 `check` 命令**：
```bash
sing-box check -c /etc/sing-box/config.json
```
- 如果终端没有任何输出且退出码为 `0`，恭喜你，JSON 语法、字段版本、出站引用和规则集定义全部合法。
- 如果报错（比如 `unknown field "geosite"` 或 `outbound not found: proxy`），终端会精确告诉你哪一行、哪一个字段不合规，直接按提示修正即可，完全不会盲人摸象。
- 顺手推荐两个极好用的官方自带辅助子命令：手改 JSON 后担心格式缩进乱掉，可以执行 `sing-box format -c /etc/sing-box/config.json -w` 自动格式化整理；如果身处弱网或内网环境、想把自定义域名清单打包成二进制规则集避免远程拉取失败，还可以用 `sing-box rule-set compile` 把本地 JSON 规则源直接编译为 `.srs` 文件供离线加载，既省内存又不怕 GitHub 抽风。

### 3. 启动 systemd 服务与实时日志定位
校验通过后，启用开机自启并立刻拉起服务：
```bash
sudo systemctl enable --now sing-box
sudo systemctl status sing-box
```
如果遇到某个网站打不开或分流不符合预期，立刻用 `journalctl` 看实时路由命中日志：
```bash
journalctl -u sing-box -f
```
在实时日志里，你可以清清楚楚看到每一条请求“从哪个入口进来（`tun-in` / `mixed-in`）→ 嗅探出什么域名 → 命中了哪条规则 → 最终从哪个出站（`direct` 或具体节点）发出去”。如果日志里报 `connection refused`、`i/o timeout` 或 `EOF`，还能一眼判断是节点挂了还是 DNS 解析超时。

### 4. 挂载 MetaCubeXD / Yacd 网页控制台：命令行也能点鼠标选节点
很多人抗拒 Linux 命令行版 sing-box，是觉得“每次换个节点难道还要手动去改 JSON 文件再重启服务吗？”完全不需要！
只要你在配置文件的 `experimental` 区块里加上这两行：
```json
"experimental": {
  "cache_file": {
    "enabled": true
  },
  "clash_api": {
    "external_controller": "127.0.0.1:9090",
    "secret": "这里填你自己的访问密码"
  }
}
```
重启服务后，直接在浏览器里打开开源的 **MetaCubeXD** 或 **Yacd** 面板（也可以把面板静态文件下到本地，用 `external_ui` 参数直接托管在本地），把后端地址填成 `http://127.0.0.1:9090` 并输入密码，你立刻就拥有了一套媲美桌面图形客户端的可视化管理界面——实时流量曲线、活跃连接列表、一键测速、鼠标点击切换策略组节点、查看规则集更新时间全都能在浏览器里完成，而且得益于 `cache_file`，你点选的节点会自动持久化保存。

### 5. Linux 进阶避坑：`systemd-resolved`、Docker 网段与旁路由透明代理

在 Ubuntu 22.04 / 24.04、Debian 12 以及开发机重度使用 Docker 的环境里，有三个 Linux 特有的坑几乎每个折腾过 sing-box 的人都踩过一次：

- **Ubuntu `systemd-resolved` 抢占 53 端口与 DNS 缓存干扰**：现代 Ubuntu 默认由 `systemd-resolved` 在 `127.0.0.53:53` 接管系统 DNS。开启 sing-box 的 TUN 模式后，如果发现浏览器偶尔解析超时或国内域名还是被解析到了奇怪的地址，先检查 `/etc/resolv.conf` 的指向，并确认 `route.rules` 中的 `hijack-dns` 已经正常捕获了发出到上游 DNS 的流量；排障时可以直接用 `resolvectl status` 查看当前各块网卡（包括 `tun0`）实际生效的 DNS 服务器，避免被系统旧缓存误导。
- **Docker 容器内无法联网或与宿主机 TUN 冲突**：当你在一台开发机上同时跑着 Docker 和 sing-box 的 TUN（且开启了 `strict_route: true`），有时会出现宿主机上网飞快，但 `docker build` 或容器内部完全连不上外网的情况。原因在于 `strict_route` 会把非本机物理网段的流量也收紧进策略路由，干扰了 `docker0`（默认 `172.17.0.0/16`）桥接网段的转发。解决方法是在 `tun` 入站配置里把 Docker 桥接网段加入 `route_exclude_address`（例如 `["172.17.0.0/16", "192.168.0.0/16"]`），或者直接给 Docker 守护进程配置指向 sing-box `mixed` 端口的代理环境变量，两者立刻井水不犯河水。
- **软路由/旁路由场景：TUN 还是 TProxy？**
  如果你是把 sing-box 部署在家里 OpenWrt 软路由或树莓派旁路由上，负责给客厅电视、游戏机和全屋手机做无感透明代理，入门阶段优先用 **TUN 模式**（配置简单，不需要手写复杂的 `nftables` 标记转发规则）；只有当你追求极致千兆线速转发、对 Linux `nftables` / `TProxy` 策略路由非常熟悉，且需要彻底消除虚拟网卡内核态拷贝开销时，再考虑切换到基于 `tproxy` 入站的纯内核转发方案。

---

## 六、DNS 防污染、FakeIP、IPv6 双栈与 MTU 实战调优

配置跑起来只是第一步，想让 sing-box 在国内复杂运营商网络下做到“打开国内站不绕路、访问海外站不泄露 DNS、刷视频不卡顿”，这四个底层开关必须心里有数：

### 1. 杜绝 DNS 泄露与国内 CDN 绕路
很多新手配完 sing-box 后发现“淘宝、B 站加载变慢了”，一查日志，原来所有国内域名全被发给了远端的 `1.1.1.1`，结果返回了海外 CDN 节点 IP，流量绕地球半圈再回来。
- **正确分流闭环**：国内域名（命中 `geosite-cn`）必须走国内直连 DNS（如阿里 `223.5.5.5` 或腾讯 `119.29.29.29`，`detour: "direct"`），确保拿到离你最近的国内运营商 CDN IP；海外域名统一走经由代理转发的 DoH/DoT（如 `https://1.1.1.1/dns-query`，`detour: "proxy"`），彻底隔离国内运营商的 DNS 抢答污染。

### 2. FakeIP 该不该开？
sing-box 支持通过 `dns.fakeip` 启用虚拟 IP 池（常见为 `198.18.0.0/15`）。
- **开启 FakeIP 的好处**：浏览器发起请求时，sing-box 本地瞬间返回虚拟 IP，不用等待远端 DNS 解析往返，首屏打开速度会有明显体感提升，且能彻底杜绝应用层发出的 DNS 泄露。
- **需要注意的副作用**：如果你经常在电脑上连接公司内网 VPN、访问内网 NAS、或者运行对真实 IP 有强校验的网银与游戏反作弊程序，FakeIP 有可能引发兼容性异常。此时有两种解法：要么在 `dns.rules` 中把这些内网/特殊域名明确指向真实 IP 解析的直连 DNS 服务器；要么对于追求省心的桌面用户，直接关闭 FakeIP、采用正常的国内外分流 DNS + `sniff` 嗅探，稳定性同样非常出色。

### 3. 双栈网络（IPv6）与 `prefer_ipv4` 策略
国内家庭宽带和手机 5G 现在普遍分配了公网 IPv6 地址，但不少机场的海外落地节点仍然以纯 IPv4 出口为主，或者 IPv6 国际路由质量远不如 IPv4。如果客户端把海外域名同时解析出 AAAA（IPv6）记录并优先发起连接，经常会导致连接卡住几秒才回退超时。
- **稳妥建议**：在 `dns` 区块里显式配置 `"strategy": "prefer_ipv4"`（或者在确认无需 IPv6 代理时设为 `"ipv4_only"`），除非你明确知道当前使用的机场节点原生提供优质双栈出口，再按需放开 IPv6。

### 4. 移动网络大文件断流与 MTU 微调
在 `tun` 入站配置中，默认 MTU 通常为 `9000`（桌面高性能环境）或 `1500`。但在部分国内移动 5G 或经过多层 PPPoE 拨号、VPN 嵌套的网络环境下，过大的 MTU 会引发数据包分片丢弃，表现为“文字网页秒开，但发图片、传文件或看高码率视频频繁断流”。遇到这种怪现象时，尝试把 `tun` 里的 `"mtu"` 显式下调至 `1400` 或 `1280`，往往立竿见影。

### 5. 浏览器内置 DoH 冲突与三步 DNS 自检法
很多时候你把 sing-box 的 `dns` 区块配得天衣无缝，打开 Chrome 或 Edge 却还是打不开海外网站，或者日志里根本看不到任何 DNS 查询记录。罪魁祸首通常是浏览器默认开启的 **“使用安全 DNS（DNS over HTTPS）”**——它绕过了系统的常规 UDP 53 端口查询，直接把加密 DNS 请求发给了国内公共 DoH 或被阻断的海外 DoH，导致 sing-box 的 `hijack-dns` 根本抓不到包。

排查时按下面三步验证，一分钟就能分清究竟是 DNS 问题还是节点问题：
1. 进入浏览器 `设置 → 隐私和安全 → 安全`，先关闭“使用安全 DNS”，重启浏览器后再测。
2. 在终端执行 `nslookup github.com` 或 `dig google.com`，观察返回的是否是有效海外真实 IP（如果开启了 FakeIP，应该稳定返回 `198.18.x.x` 网段）；如果返回明显是国内错误 IP（例如常见的污染特征 IP）或直接超时，说明 DNS 劫持或规则集没有生效。
3. 将 `log.level` 临时调成 `debug` 并在刷新网页的同时盯着实时日志看：只要看到目标域名在 `dns` 阶段正确命中了 `dns_remote`，在 `route` 阶段正确命中了 `proxy` 却报 `i/o timeout` 或 `connection reset`，那就可以 100% 排除本地配置问题，直接换一个可用节点即可。

---

## 七、移动端续航保活与常见故障快速定位表

### 1. iOS（SFI）与 Android（SFA）省电稳定三板斧
- **开启缓存文件防反复拉取**：确认配置中 `experimental.cache_file` 的 `enabled` 与 `store_rdrc` 均已开启，避免移动端每次切换网络重启核心时重新下载 `.srs` 规则集，同时显著压低 iOS 扩展进程的内存峰值。
- **放宽 `urltest` 自动测速周期**：把 `interval` 设为 `10m` 到 `30m`，并设置合理的 `tolerance`（如 `50` 毫秒，防止两个节点延迟只差 5ms 就不停来回切换导致连接中断）。千万不要把移动端自动测速设成 1 分钟一次，否则手机待机耗电会肉眼可见地飙升。
- **安卓端电池策略与后台锁定**：在国产安卓系统（澎湃 OS、ColorOS、OriginOS、HarmonyOS）上，务必将 SFA 的电池优化设为“无限制”、允许后台自启并在多任务界面加锁，同时在 SFA 里排除国内网银和高频直连 App。

### 2. sing-box 常见报错与故障排查矩阵

| 报错信息 / 故障现象 | 核心成因 | 精准修复动作 |
| :--- | :--- | :--- |
| **`unknown field` / `legacy ... is deprecated` 启动失败** | JSON 模板过旧，仍在使用已废弃的 `geosite`/`geoip`/`dns-out`/`block` 字段 | 升级订阅转换模板至 sing-box 1.11/1.12+ 规范，全面改用 `rule_set`（`.srs`）与 `action` 动作写法 |
| **首次启动卡住 / `download rule-set failed`** | `.srs` 远程规则集托管在 GitHub，`download_detour` 走直连被阻断或首次启动代理未就绪 | 将 `download_detour` 设为代理分组、改用可直连镜像，或先预置本地 `.srs` 文件并开启 `cache_file` |
| **开启 TUN 后整机彻底断网（国内也打不开）** | 路由环路（漏写 `auto_detect_interface: true`）、缺失 `hijack-dns`，或与其他 VPN/加速器冲突 | 在 `route` 补齐 `auto_detect_interface: true`，检查 `hijack-dns` 规则，彻底关闭其他代理与加速器 |
| **浏览器正常，但终端 `git`/`curl`/`docker` 依然超时** | 只配置了 `mixed` 本地端口而未开 TUN，且终端未配置代理环境变量 | 开启 `tun` 入站接管全机流量，或在终端手动导出 `http_proxy`/`https_proxy` 指向本地 `mixed` 端口 |
| **节点测速全红或连接秒断，日志报 `EOF` / `timeout`** | 机场订阅过期/入口更换、系统时间偏差超标（VMess/SS2022），或 UDP 协议被运营商 QoS 限速 | 手动更新订阅并查余额；校准系统时间误差在 5 秒内；在受限宽带下从 Hysteria2 切回 443 端口 TCP/Reality 节点 |
| **所有国内网站变慢、视频加载转圈** | 缺失 `geosite-cn` / `geoip-cn` 直连规则，或国内域名被错误发往海外 DNS 导致解析出绕路 CDN | 核对 `dns.rules` 与 `route.rules` 中 `geosite-cn` 均指向 `dns_direct` 与 `direct` |
| **iOS SFI 运行一段时间自动断开** | 挂载过多大型 `.srs` 规则集或未关详细 debug 日志，触碰 iOS 50MB 扩展内存墙 | 仅保留必需的精简规则集，将 `log.level` 设为 `warn`，开启 `cache_file` |

### 3. 3 分钟体检法：验证分流、出口与规则是否真的生效
很多新手在配置跑起来以后，只打开百度和谷歌各看了一眼，觉得“都能打开就是成功了”。实际上，最容易埋雷的是“看着能打开，但国内网站其实绕了海外节点，或者海外流量悄悄漏了本地 DNS”。建议每次改完大版本配置或换完新模板后，花三分钟按下面四步做一次完整体检：

1. **国内直连归属校验**：在浏览器打开任意国内 IP 查询站点（例如淘宝、百度搜索“IP”或常用国内测速页），确认显示的归属地是你本机的真实宽带运营商与所在城市。如果显示成了香港、新加坡或日本，说明 `geosite-cn` / `geoip-cn` 规则集根本没下载成功，或者 `route.rules` 里直连规则写错位置了。
2. **海外出口与分流分组校验**：在浏览器访问海外 IP 检测站点（如 `ipinfo.io` 或 `ifconfig.me`），确认显示的是你在 `proxy` 策略组里选中的海外节点地区；同时再测一下你单独配置的 AI 策略组或流媒体策略组，确认它们确实走了你指定的独立地区节点，没有串回默认自动测速组。
3. **DNS 防泄露校验**：访问海外权威的 DNS 泄露检测页面，观察列出来的解析服务器里有没有夹杂你本地宽带运营商（电信、联通、移动）的 DNS IP。如果海外站点检测出了国内运营商 DNS，说明浏览器内置 DoH 或系统 DNS 没有被 `hijack-dns` 完整接管，必须回头检查第六节的 DNS 分流闭环。
4. **命令行与非浏览器应用校验**：对于开发者，务必打开系统终端执行一次 `curl -I https://github.com` 或 `git ls-remote` 测试。如果浏览器正常但终端卡住，直接就能判定是 TUN 未生效或本地 `mixed` 端口环境变量未配置。

如果排查完 sing-box 本地配置本身依然无法联网，建议沿着全链路继续对照 [机场连接失败排查指南](/articles/airport-connection-failed-troubleshooting/)、[机场订阅失效排查指南](/articles/airport-subscription-failed-troubleshooting/) 与 [常见问题解答](/faq/) 逐段定位。

### 上线前 6 步自检清单

- [ ] 已根据设备选对仍在持续维护的客户端版本，且客户端大版本与 JSON 模板规范一致（1.11/1.12+）。
- [ ] 已优先使用机场原生 sing-box 订阅，或通过 Hiddify / 自建 Sub-Store 完成安全转换（未向陌生在线转换站泄露 Token）。
- [ ] 命令行或高级配置已在上线前跑通 `sing-box check -c config.json` 且零报错。
- [ ] TUN 模式已选用 `mixed` 协议栈并确认 `route.auto_detect_interface` 为 `true`，且未与其他代理/VPN 同时运行。
- [ ] 已验证国内站点走 `direct` 且不绕路、海外站点走代理节点、DNS 解析无污染泄露。
- [ ] 已开启 `cache_file` 持久化，并根据需要配置了 `clash_api` 网页控制台与合理的 `urltest` 测速周期。

---

## 总结

sing-box 并不是为了“炫技”而造出来的复杂玩具，它解决的是多设备、多协议时代最现实的工程痛点：**用一份清晰透明的 JSON 配置和极轻量的单二进制内核，把手机、电脑、电视和 Linux 服务器的网络行为彻底统一起来**。只要你跨过了“分清 1.11+ 新版 `rule_set` 与 `action` 语法、理解 `dns` 与 `route` 防死锁闭环、用好 TUN `mixed` 栈与 `sing-box check` 校验”这几道门槛，后面的日常使用反而比传统客户端更稳、更省心。更多跨平台配置与协议科普，欢迎继续浏览 [新手使用指南](/guides/)、[客户端中心](/clients/) 与 [协议科普中心](/protocols/)。
