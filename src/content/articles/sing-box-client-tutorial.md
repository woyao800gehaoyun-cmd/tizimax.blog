---
title: "sing-box客户端教程：多平台配置结构、TUN模式与订阅转换实操"
seoTitle: "sing-box客户端教程：2026全平台配置结构、TUN模式与订阅转换指南 | 梯子精选"
description: "手把手掌握2026新一代代理核心sing-box客户端：涵盖Windows/macOS/Linux/iOS/Android官方图形客户端选型、JSON配置结构、TUN模式与规则集、机场订阅转换及排障。"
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
readingMinutes: 10
faq:
  - q: "sing-box 官方有图形界面客户端吗，还是只能敲命令行？"
    a: "官方不仅提供跨平台命令行核心（适合 Linux 服务器与路由器），还正式维护了 iOS（SFI）、macOS（SFM）、Android（SFA）以及 Apple TV（SFT）的原生图形界面客户端；在 Windows 和 Linux 桌面端，则常用基于 sing-box 内核的 Hiddify、NekoRay/Throne、GUI.for.SingBox 或 Clash 系兼容工具。"
  - q: "普通机场只提供 Clash 或 V2Ray 订阅，能在 sing-box 客户端里用吗？"
    a: "可以。首先查看机场面板是否已经新增“sing-box 订阅”；如果暂时没有，可以通过自建或可信的订阅转换服务（如 Sub-Store）将机场的 Clash/通用订阅实时转换为符合 sing-box 1.11+ 规范的 JSON 配置文件，或直接使用内置自动转换能力的 Hiddify 客户端。"
  - q: "为什么旧版 sing-box 配置文件升级新版本后会报错无法启动？"
    a: "sing-box 迭代非常快，1.11/1.12 及以上版本逐步废弃了早期的 `geoip`/`geosite` 内置字段以及部分旧式出站/路由写法，全面转向远程或本地二进制规则集（`rule_set` / `.srs`）与新版 `route` 结构。升级客户端后，务必同步更新你的订阅模板或转换规则。"
  - q: "sing-box 的 TUN 模式和普通系统代理（Mixed/HTTP）有什么区别？"
    a: "普通系统代理只接管遵循系统代理设置的浏览器和部分应用；而 TUN 模式会创建一块虚拟网卡，接管整机几乎所有 TCP/UDP 流量（包括命令行工具、Git、Docker、终端 SSH 和部分游戏），在 Linux 和开发场景下体验远胜系统代理。"
howToSteps:
  - name: "按操作系统选择对应的 sing-box 客户端"
    text: "iOS 选官方 SFI、macOS 选 SFM、Android 选 SFA；Windows 与 Linux 桌面端可选 Hiddify 或 GUI.for.SingBox；Linux 命令行与软路由直接部署 sing-box 二进制与 systemd 服务。"
  - name: "获取原生 sing-box JSON 订阅或完成订阅转换"
    text: "优先从机场后台复制原生 sing-box 订阅链接；若机场仅提供 Clash/通用订阅，使用 Sub-Store 等可信转换工具生成兼容最新 sing-box 版本的 JSON 订阅地址。"
  - name: "核对 JSON 核心区块并启用 TUN 与规则集"
    text: "确认配置文件包含规范的 dns、inbounds（TUN 或 mixed）、outbounds、route 与 rule_set（.srs）结构，确保国内外分流准确且开启域名嗅探（sniff）。"
  - name: "校验配置语法并测试真连接与路由分流"
    text: "命令行端执行 `sing-box check -c config.json` 校验无误后启动服务；图形客户端导入远端 Profile 后开启连接，验证国内直连、海外代理与 DNS 解析均正常。"
relatedSlugs:
  - "sing-box-complete-guide"
  - "linux-airport-clients-guide"
  - "android-airport-clients-guide"
  - "ios-airport-clients-guide"
  - "airport-subscription-import-tutorial"
---

作为 2026 年发展势头最猛的新一代通用代理核心，**sing-box** 凭借高并发低内存架构、对 **VLESS-Reality、Hysteria2、TUIC、AnyTLS、ShadowTLS、WireGuard、SS2022** 等全协议的原生支持，以及全平台统一的配置语言，已经成为越来越多进阶用户、开发者和 Linux 用户的首选方案。

如果你想系统了解 sing-box 的架构背景与协议生态，可以先看我们的 [sing-box 完整指南](/articles/sing-box-complete-guide/)；而这篇 **sing-box客户端教程** 将聚焦**实操落地**：带你在 iOS、Android、macOS、Windows 和 Linux 上选对客户端、看懂新版 JSON 配置结构、开启 TUN 虚拟网卡，并把普通机场订阅顺利接入 sing-box。

---

## 一、多平台 sing-box 客户端选型对照表

sing-box 生态分为“官方图形客户端（Apple/Android）”与“社区桌面端/命令行”两条路线，按设备选择即可：

| 操作系统 | 推荐客户端 | 形态 | 获取渠道 | 特点与适用人群 |
| :--- | :--- | :--- | :--- | :--- |
| **iOS / iPadOS / tvOS** | **sing-box VT (SFI / SFT)** | 官方免费 GUI | 海外区 App Store | 原生极简、免费无广告、支持 iCloud 同步 |
| **macOS** | **sing-box VT (SFM)** | 官方免费 GUI | 海外区 App Store / GitHub | 原生系统扩展、TUN 稳定、低资源占用 |
| **Android** | **sing-box for Android (SFA)** | 官方开源 GUI | GitHub Releases / Google Play | 轻量省电、支持分应用代理与原生 JSON |
| **Windows / Linux 桌面** | **Hiddify** 或 **GUI.for.SingBox** | 开源跨平台 GUI | GitHub Releases | Hiddify 自带订阅兼容最省心；GUI.for.SingBox 适合精细折腾 JSON |
| **Linux 服务器 / 软路由** | **sing-box CLI 核心** | 命令行守护进程 | 官方 GitHub / APT / RPM 源 | 配合 `systemd` 开机自启，极致轻量与透明代理 |

如果你主要在 Linux 桌面或服务器环境下配置代理，强烈建议同步阅读 [Linux 机场客户端指南](/articles/linux-airport-clients-guide/)，或返回 [客户端中心](/clients/) 对比其他核心生态。

---

## 二、3分钟看懂新版 sing-box JSON 配置结构

很多新手看到 sing-box 的 `.json` 配置文件就望而生畏，其实它的逻辑比想象中清晰得多，核心只包含五个顶层模块：

| JSON 顶层字段 | 核心职责 | 新版（1.11+）配置要点 |
| :--- | :--- | :--- |
| **`dns`** | 国内外分流 DNS 与 FakeIP 解析 | 区分 `remote`（海外 DoH/TLS）与 `local`（国内 223.5.5.5），防止 DNS 污染与泄露 |
| **`inbounds`** | 接收本机流量的入口 | 常见为 `tun`（接管全机流量）或 `mixed`（同时提供 HTTP/SOCKS5 本地代理端口） |
| **`outbounds`** | 节点服务器与策略组出口 | 包含具体机场节点、`selector`（手动选择）、`urltest`（自动测速）以及 `direct` |
| **`route`** | 决定流量走向的分流大脑 | 通过 `rules` 与 `rule_set`（二进制 `.srs` 规则集）匹配域名、IP 与进程名 |
| **`experimental`** | 面板接口与缓存 | 可配置 `clash_api`（兼容 Yacd/MetaCubeXD 网页控制台）与 `cache_file`（记住上次选的节点） |

### 极简配置骨架示例（展示结构与关键字段）

```json
{
  "log": { "level": "warn" },
  "dns": {
    "servers": [
      { "tag": "dns_remote", "address": "https://1.1.1.1/dns-query", "detour": "proxy" },
      { "tag": "dns_direct", "address": "223.5.5.5", "detour": "direct" }
    ],
    "rules": [
      { "rule_set": "geosite-cn", "server": "dns_direct" }
    ],
    "final": "dns_remote"
  },
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "mixed"
    }
  ],
  "outbounds": [
    { "type": "selector", "tag": "proxy", "outbounds": ["auto", "node-hk-01", "node-sg-01"] },
    { "type": "urltest", "tag": "auto", "outbounds": ["node-hk-01", "node-sg-01"], "interval": "10m" },
    { "type": "direct", "tag": "direct" }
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
  }
}
```

> **版本避坑提醒**：如果你是从网上复制的老教程配置，看到 `route.rules` 里还在用旧式 `geosite`/`geoip` 字段或 `outbound: "dns-out"`，在新版 sing-box（1.11/1.12+）中会直接提示弃用或启动报错。请优先使用 **`rule_set`（`.srs` 二进制规则集）** 与 **`action: "sniff"` / `action: "hijack-dns"`** 的新版标准写法。

---

## 三、机场订阅导入与转换实操

市面上已经有越来越多新锐机场开始直接提供 **原生 sing-box 订阅**（你可在 [机场品牌库](/airports/) 了解各家支持的客户端类型），但仍有不少老牌机场仅提供 Clash 或通用 Base64 订阅。下面分两种情况实操：

### 情况一：机场原生提供 sing-box 订阅（最简单）
1. 在机场面板复制 **sing-box 订阅链接**。
2. **SFI / SFM / SFA 官方客户端**：进入 `Profiles（配置）` → 点击 `New Profile（新建）` → Type 选择 **`Remote（远程）`** → 粘贴订阅 URL，开启 `Auto Update（自动更新，建议 1440 分钟）` → 点击保存创建。
3. 回到 `Dashboard（仪表盘）`，选中刚创建的 Profile，打开连接开关即可。

### 情况二：机场只有 Clash / 通用订阅 → 使用订阅转换
如果你手头的机场没有 sing-box 专用链接，推荐以下两种安全方案（切忌随意把机场订阅贴到来源不明的公共在线转换网站，以防订阅泄露）：

1. **懒人无痛方案（桌面与安卓）**：直接使用基于 sing-box 内核的 **Hiddify** 客户端，它内置了自动解析层，直接粘贴机场的 Clash 或 V2Ray 通用链接即可自动生成合规的 sing-box 内部配置。
2. **进阶标准方案（全平台通用）**：使用开源自部署工具 **Sub-Store**（或本地运行 sing-box 订阅模板脚本），将机场的原始订阅转换为适配你目标 sing-box 版本的远程 JSON 链接，再填入 SFI / SFM / SFA 或 Linux 定时拉取脚本中。更多订阅链接获取与转换安全规范可参考 [机场订阅导入教程](/articles/airport-subscription-import-tutorial/)。

---

## 四、TUN 模式配置与 Linux 命令行部署实操

对于开发者与桌面重度用户，sing-box 最香的特性就是**极其稳定的 TUN 模式**——开启后，无论是终端里的 `curl`、`git clone`、`pip`/`npm`/`go get`，还是不支持系统代理的桌面软件，都会自动遵循你的分流规则。

### 1. 图形客户端开启 TUN 的关键细节
- **stack（网络协议栈）选择**：
  - `system`：性能最高、占用最低，但偶尔受限于操作系统防火墙或权限。
  - `gvisor`：用户态协议栈，兼容性极佳，在部分受限容器或特殊网络下最稳。
  - **`mixed`（最推荐）**：TCP 走 `system` 保证高吞吐，UDP 走 `gvisor` 保证兼容性，兼顾速度与稳定。
- **权限要求**：在 Windows 上开启 TUN 需以管理员身份运行或安装系统服务；在 macOS / iOS / Android 上由系统 Network Extension / VpnService 自动接管；在 Linux 上需具备 `root` 权限或为二进制授予 `CAP_NET_ADMIN` 能力。

### 2. Linux 端命令行快速部署与验证
在 Ubuntu / Debian 等 Linux 系统上部署官方 sing-box 服务非常简洁：

1. **安装官方二进制**：通过官方 GitHub Releases 或官方 APT/RPM 仓库安装 `sing-box`。
2. **校验配置文件语法（上线前必做）**：
   ```bash
   sing-box check -c /etc/sing-box/config.json
   ```
   若终端无任何报错输出，说明 JSON 语法、字段版本与路由引用全部合法。
3. **启动并设置开机自启**：
   ```bash
   sudo systemctl enable --now sing-box
   sudo systemctl status sing-box
   ```
4. **查看实时日志定位分流命中**：
   ```bash
   journalctl -u sing-box -f
   ```

---

## 五、移动端续航、网络切网与常见故障排查

### 1. 移动端（SFI / SFA）省电与稳定建议
- **开启缓存文件**：在 `experimental.cache_file` 中启用缓存（`enabled: true`）并勾选 `store_rdrc: true`（缓存远程规则集），能避免每次重启都重新下载 `.srs` 文件，并记住你上次手动选好的节点。
- **控制 `urltest` 测速频率**：自动测速间隔 `interval` 建议设为 `10m`–`30m`，不要设成 1 分钟高频探测，否则蜂窝网络下待机耗电明显增加。
- **安卓端配合后台保活与分应用代理**：在 SFA 中将网银与国内常用 App 加入排除列表，并在手机电池设置中设为“无限制”（详见 [Android 机场客户端指南](/articles/android-airport-clients-guide/)）。
- **搭配网页仪表盘进行可视化管理**：在 Linux 服务器、软路由或桌面端使用 sing-box 命令行核心时，只需在 `experimental.clash_api` 中开启外部控制端口（如 `127.0.0.1:9090`），即可通过浏览器直接打开开源的 MetaCubeXD 或 Yacd 面板，实时查看连接列表、流量统计、规则命中情况，并像图形客户端一样一键测速和切换策略组节点，极大降低日常运维成本。

### 2. IPv6 与双栈网络环境注意事项
在国内宽带与手机 5G 普遍默认分配 IPv6 地址的环境下，部分老旧或纯 IPv4 机场节点如果遇到目标域名解析出 IPv6 记录，容易出现连接缓慢或超时回退的问题。建议在 sing-box 的 `dns` 策略中按需设置 `"strategy": "prefer_ipv4"`（优先解析 IPv4），或仅在确认机场节点原生支持 IPv6 出口时再启用双栈解析；同时在 `tun` 入站中保持默认合理的 MTU（通常为 `9000` 或 `1500`，若移动网络下大文件传输断流可尝试下调至 `1400`），能有效提升复杂运营商网络下的传输稳定性。

### 3. 常见报错快速定位表

| 报错 / 故障现象 | 常见原因 | 解决方法 |
| :--- | :--- | :--- |
| **`unknown field` 或配置解析失败** | JSON 模板过旧，使用了已废弃的 `geosite`/`dns-out` 等旧版字段 | 更新订阅转换模板至 sing-box 1.11+ 规范，改用 `rule_set`（`.srs`）与 `action` 语法 |
| **首次启动卡住或规则集下载失败** | `rule_set` 的 `download_detour` 指向了 `direct` 但直连 GitHub 失败 | 将远程规则集的 `download_detour` 设为代理组，或改用可直连的镜像/预置本地 `.srs` 文件 |
| **TUN 开启后本机完全断网** | 路由环路（未设 `auto_detect_interface: true`）或 DNS 劫持规则缺失 | 在 `route` 中务必开启 `"auto_detect_interface": true`，并确保配置了 `hijack-dns` 动作 |
| **浏览器能用但终端/Git 依然超时** | 仅开启了 `mixed` 本地端口而未开 TUN，且终端未设置环境变量 | 开启 TUN 模式，或在终端导出 `http_proxy` / `https_proxy` 指向本地 `mixed` 端口 |

如果遇到节点本身不通或订阅链接拉取超时，可进一步对照 [机场连接失败排查](/articles/airport-connection-failed-troubleshooting/)、[机场订阅失效排查](/articles/airport-subscription-failed-troubleshooting/) 与 [常见问题解答](/faq/) 进行排查。

---

## 总结

sing-box 正在迅速成为跨平台代理生态的新标准：一份结构清晰的 JSON 配置，就能在 iPhone、Android、Mac、Windows 和 Linux 上实现一致的分流逻辑与最新协议支持。只要掌握 **“官方/社区客户端选型 → 规范 JSON 与 `.srs` 规则集 → TUN `mixed` 协议栈 → `sing-box check` 校验”** 这四个关键环节，你就能轻松驾驭这套现代核心。更多跨平台教程与排障技巧，欢迎继续浏览 [新手使用指南](/guides/) 与 [客户端中心](/clients/)。
