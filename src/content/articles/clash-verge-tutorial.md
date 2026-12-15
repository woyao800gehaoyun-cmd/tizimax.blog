---
title: "Clash Verge使用教程：Mihomo内核安装、订阅导入与TUN模式配置"
seoTitle: "Clash Verge Rev使用教程（2026）：Mihomo内核配置、订阅导入与TUN模式详解"
description: "手把手教你安装与配置Clash Verge Rev（Mihomo内核），涵盖官方下载校验、机场订阅导入、策略组分流、服务模式与TUN虚拟网卡开启、覆写规则与常见报错排查。"
category: "clients"
categoryLabel: "客户端指南"
cluster: "客户端中心"
primaryKeyword: "Clash Verge机场"
keywords:
  - "Clash Verge机场"
  - "Clash Verge使用教程"
  - "Clash Verge Rev"
  - "Mihomo内核安装"
  - "Clash Verge TUN模式"
  - "Clash订阅导入"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 11
faq:
  - q: "Clash Verge 和 Clash Verge Rev 是什么关系？应该下载哪一个？"
    a: "原版 Clash Verge 已停止维护，Clash Verge Rev 是社区接力维护的活跃延续分支，采用 Rust + Tauri 架构，默认集成最新 Mihomo（Clash Meta）内核并持续修复安全与兼容性问题。新老用户均应直接下载 Clash Verge Rev。"
  - q: "开启 Clash Verge Rev 的 TUN 模式为什么提示需要服务模式？"
    a: "创建虚拟网卡并修改系统路由表需要操作系统级高权限。在 Windows 上安装服务模式（Service Mode）后，后台系统服务会负责接管权限操作，这样你无需每次都以管理员身份启动客户端，就能随时一键开关 TUN 模式。"
  - q: "导入机场订阅后，如何给某个特定网站强制直连或走指定节点？"
    a: "不要直接编辑订阅源文件（更新订阅会被覆盖）。正确做法是在“订阅”页右键目标配置，选择“编辑扩展覆写（Merge / Script）”，或者在“全局扩展覆写配置”中添加 `prepend-rules`，把自定义的 `DOMAIN-SUFFIX` 规则置顶。"
  - q: "Clash Verge Rev 默认混合端口是多少？如何让终端共享代理？"
    a: "Clash Verge Rev 默认混合端口（Mixed Port）通常为 `7897`（可在设置中查看和修改）。如果想让终端共享代理，要么开启 TUN 模式实现全局接管，要么在终端里将 `HTTP_PROXY` 和 `HTTPS_PROXY` 指向 `http://127.0.0.1:7897`。"
howToSteps:
  - name: "从官方仓库下载并校验 Clash Verge Rev"
    text: "前往 Clash Verge Rev 的 GitHub Releases 页面，按操作系统与 CPU 架构下载安装包，并通过 SHA256 哈希校验确认文件未被篡改。"
  - name: "确认并切换至最新 Mihomo 内核"
    text: "安装启动后进入“设置 -> Clash 内核”，确认当前运行的是 Mihomo（Clash Meta）稳定版，必要时在客户端内一键检查内核更新。"
  - name: "导入机场订阅并设置规则模式"
    text: "在“订阅”页粘贴机场提供的 Clash / Mihomo 订阅链接完成拉取，选中该配置，并在“代理”页将运行模式设为“规则（Rule）”。"
  - name: "按需开启系统代理或安装服务模式启用 TUN"
    text: "日常网页浏览直接打开“系统代理”；若需终端、桌面客户端或游戏走代理，先安装“服务模式”，再开启“TUN 模式”并验证分流日志。"
relatedSlugs:
  - "clash-meta-tutorial"
  - "windows-airport-clients-guide"
  - "clash-airport-recommendation-guide"
  - "clash-for-windows-legacy-compatibility"
  - "airport-subscription-import-tutorial"
---

作为原版 Clash 生态归档后最受桌面用户欢迎的继任者，**Clash Verge Rev** 凭借轻量级 Tauri 架构、原生集成 **Mihomo（Clash Meta）内核**、清晰的策略组界面以及完善的覆写能力，成为目前搭配 **Clash Verge机场** 订阅的首选桌面端工具之一。

无论你是刚接触代理软件的新手，还是准备从旧版 Clash for Windows 平滑迁移的老用户，本篇教程都会按“下载校验 → 内核确认 → 订阅导入 → 系统代理与 TUN 配置 → 覆写进阶 → 排障清单”的顺序，带你一次配到位。更多同类客户端对比可查看[客户端中心](/clients/)与[Windows机场客户端指南](/articles/windows-airport-clients-guide/)。

## 一、下载、校验与安装（安全卫生第一步）

在安装任何代理客户端之前，守住来源与完整性校验是最基础的安全底线。

### 1. 选择正确的安装包版本
前往 Clash Verge Rev 的官方 GitHub Releases 页面，根据系统平台下载对应文件：

| 操作系统 | 常见 CPU 架构 | 推荐安装包格式 | 说明 |
| :--- | :--- | :--- | :--- |
| **Windows 10 / 11** | Intel / AMD 64位 | `x64-setup.exe` | 标准安装版，支持服务模式与开机自启 |
| **Windows 10 / 11** | ARM64（骁龙本） | `arm64-setup.exe` | 专为 ARM 架构 Windows 编译 |
| **macOS** | Apple Silicon (M1–M4) | `aarch64.dmg` | 原生 ARM 版本，性能与功耗最佳 |
| **macOS** | Intel 芯片 | `x64.dmg` | 适用于旧款 Intel Mac |
| **Linux** | x86_64 | `.deb` / `.rpm` / `.AppImage` | Debian/Ubuntu 选 `.deb`，通用桌面选 `.AppImage` |

> **安全提醒**：切勿通过搜索引擎广告位、非官方“中文官网”或网盘链接下载客户端。近年来大量钓鱼网站会仿冒 Clash Verge 官网，在安装包中植入剪贴板劫持或窃密木马。

### 2. 校验安装包 SHA256 哈希
下载完成后，建议与 Release 页面公布的校验文件比对 SHA256：
- **Windows (PowerShell)**：
  ```powershell
  Get-FileHash .\Clash.Verge_x64-setup.exe -Algorithm SHA256
  ```
- **macOS / Linux (Terminal)**：
  ```bash
  shasum -a 256 Clash.Verge_aarch64.dmg
  ```
确认哈希一致后再双击安装。Windows 安装时建议保持默认路径或英文路径，避免路径中包含特殊字符导致服务模式注册异常。

## 二、首次启动与 Mihomo 内核检查

安装完成并启动 Clash Verge Rev 后，建议先花 1 分钟检查基础环境：

1. **切换界面语言**：进入左侧菜单的 **设置（Settings） -> 界面设置**，将语言切换为“简体中文”。
2. **确认 Mihomo 内核**：进入 **设置 -> Clash 内核**，确认当前选中的是 **Mihomo**（部分版本标注为 Clash Meta）。Mihomo 原生支持 VLESS Reality、Hysteria2、TUIC 等新一代协议，兼容性远超旧版核心（协议细节可参考[协议科普专栏](/protocols/)）。
3. **核对本地混合端口**：在 **设置 -> Clash 设置 -> 端口设置** 中查看“混合端口（Mixed Port）”，默认一般为 `7897`。记住这个端口号，后续在终端或浏览器扩展中配置代理时会用到。

## 三、导入机场订阅与策略组选择

如果你还没有合适的订阅服务，可以先浏览[机场推荐专区](/airports/)或[Clash机场推荐指南](/articles/clash-airport-recommendation-guide/)；若想了解多端通用订阅逻辑，也可同步查阅[机场订阅导入通用教程](/articles/airport-subscription-import-tutorial/)。

### 1. 粘贴订阅链接拉取配置
1. 登录你的机场后台，复制 **Clash / Mihomo 订阅链接**。
2. 打开 Clash Verge Rev，点击左侧菜单的 **订阅（Profiles）**。
3. 将链接粘贴到顶部的“配置文件链接”输入框中，点击右侧的 **导入（Import）**。
4. 导入成功后，下方卡片会显示该订阅的名称、流量使用进度条与到期时间（取决于机场是否返回 `Subscription-Userinfo` 头）。
5. **单击该订阅卡片使其高亮选中**（带有蓝色/主题色边框即表示当前激活）。

### 2. 设置定时自动更新
为了避免机场更换节点域名或新增线路后本地配置过期，建议右键该订阅卡片 -> **编辑信息**：
- 将 **更新间隔（分钟）** 设为 `720`（12 小时）或 `1440`（24 小时）；
- 如果你的本地网络拉取订阅容易超时，可以勾选 **使用代理更新**（前提是当前有可用节点，或机场提供直连备用订阅域）。

### 3. 配置运行模式与策略组
点击左侧的 **代理（Proxies）** 页面：
1. 顶部模式栏默认选 **规则（Rule）**：这是最推荐的日常模式，国内直连、海外按规则分流。
   - **全局（Global）**：所有流量强制走同一出口，仅在排查规则问题时临时使用；
   - **直连（Direct）**：所有流量不经过代理，相当于临时暂停代理转发。
2. 在各策略组中按需选择节点：
   - **节点选择 / Proxy**：通常可选“自动选择（URL-Test）”或手动指定香港、日本、新加坡等低延迟节点；
   - **AI 服务 / 流媒体组**：建议手动挑选机场标注支持解锁或原生 IP 的地区节点，避免自动测速频繁跳 IP 触发风控。
3. 点击策略组右上角的“闪电/测速”图标，可发起 URL-Test 延迟检测，绿色数字代表延迟较低且连通正常，红色或 `Timeout` 表示节点不可达。

## 四、系统代理与 TUN 虚拟网卡配置详解

配置好订阅和节点后，必须打开流量接管开关，电脑的请求才会真正交给 Mihomo 内核处理。

### 方式一：开启系统代理（适合日常浏览网页）
进入左侧 **设置 -> 系统设置**，直接打开 **系统代理（System Proxy）** 开关。
- 适用范围：Chrome、Edge、Firefox（需开启使用系统代理）以及遵循系统代理设置的软件。
- 优势：无需管理员权限，对网络栈侵入最小。

### 方式二：安装服务模式并开启 TUN 模式（适合开发、游戏与全应用）
如果你需要让 **PowerShell、Git、Docker、IDE、桌面版聊天软件或游戏** 自动走分流规则，建议开启 TUN 模式：

1. 在 **设置 -> 系统设置** 中找到 **服务模式（Service Mode）**，点击右侧的设置/安装图标。
2. 弹出系统权限提示（Windows UAC / macOS 密码框）时点击允许，等待右侧小盾牌变为**绿色**，表示系统后台服务已就绪。
3. 打开 **TUN 模式（Tun Mode）** 开关。
4. 点击 TUN 模式旁的设置图标，确认推荐参数：
   - **堆栈（Stack）**：Windows 推荐 `gVisor` 或 `Mixed`（兼顾性能与兼容性），macOS/Linux 推荐 `System` 或 `Mixed`；
   - **严格路由（Strict Route）**：一般保持开启，可防止部分应用的流量绕过虚拟网卡泄漏；
   - **自动设置全局 DNS**：保持开启，配合内核 Fake-IP 机制避免 DNS 污染。

> **实用建议**：开启 TUN 模式后，建议关闭“系统代理”开关，避免浏览器流量既走系统代理又被 TUN 拦截，造成不必要的双层转发开销。

## 五、进阶技巧：用“扩展覆写”安全自定义分流规则

很多用户想把公司内网域名设为直连，或把某个小众海外工具站强制走美国节点。**千万不要直接修改订阅源文件**，因为下次自动更新订阅会把你的修改全部清空。

在 Clash Verge Rev 中，正确的无损定制方式是使用 **全局扩展覆写配置（Merge）**：
1. 进入 **订阅** 页面，找到底部的 **全局扩展覆写配置**（或右键单个订阅选择“编辑扩展覆写”）。
2. 在 YAML 编辑器中使用 `prepend-rules` 将自定义规则插入到机场原有规则的最前面（优先级最高）：
   ```yaml
   prepend-rules:
     - DOMAIN-SUFFIX,internal.company.com,DIRECT
     - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
     - DOMAIN-SUFFIX,example-ai-tool.com,美国节点
   ```
3. 保存后重启或重载配置即可生效，且今后无论订阅更新多少次，这几条个人规则都会自动保留。

同时请牢记安全边界：**不要直接复制陌生的 JavaScript 覆写脚本**，也不要把包含个人密钥的订阅链接发到公开论坛或不受信任的第三方转换站。更多关于规则集与策略组的高级玩法，请继续阅读[Clash Meta使用教程](/articles/clash-meta-tutorial/)。

## 六、Clash Verge Rev 常见问题排查表

| 问题现象 | 可能原因 | 解决方法 |
| :--- | :--- | :--- |
| 导入订阅提示 `invalid yaml` 或超时 | 订阅地址被拦截，或机场下发格式包含非法字符 | 先在浏览器测试订阅链接能否打开；若无法打开请更换机场备用域名或检查本地网络 |
| 节点全部显示 `Timeout` | 本地系统时间偏差过大，或机场流量已耗尽 | 校准系统时间（误差须在 1 分钟内），检查订阅卡片剩余流量与到期状态 |
| 开启 TUN 模式开关立刻自动弹回关闭 | 未安装服务模式，或安全软件拦截了虚拟网卡驱动 | 先安装并激活绿色盾牌的“服务模式”，检查防火墙/杀毒软件拦截记录 |
| 网页能打开但图片/视频加载极慢 | 选中了高负载节点，或 DNS 污染导致 CDN 解析到错误地区 | 切换低延迟节点，开启 Mihomo 域名嗅探（Sniffer），避免使用全局模式访问国内资源 |
| 升级后配置丢失或界面白屏 | 旧版本地缓存不兼容或 WebView2 异常 | Windows 确认已安装 Microsoft Edge WebView2 Runtime；备份配置目录后覆盖安装最新版 |

## 七、总结

**Clash Verge Rev** 结合 Mihomo 内核，兼顾了新手易用性与进阶可玩性。只要你坚持**官方渠道校验下载、规则模式日常运行、覆写功能管理个性规则、按需搭配服务模式与 TUN**这四条原则，就能在桌面端获得非常省心的网络体验。如果你还需要排查更多跨平台或疑难杂症，欢迎继续浏览[新手使用指南](/guides/)与[客户端中心](/clients/)。
