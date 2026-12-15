---
title: "Mac机场客户端指南：macOS原生客户端对比与终端代理配置"
seoTitle: "Mac机场客户端指南（2026）：macOS免费与付费客户端对比、Apple Silicon适配与终端代理配置"
description: "专为macOS（Apple Silicon与Intel）用户整理的机场客户端选型指南，深度对比Clash Verge Rev、FlClash、Surge、Stash与sing-box，并详解Zsh终端代理、Homebrew与Git加速配置。"
category: "clients"
categoryLabel: "客户端指南"
cluster: "客户端中心"
primaryKeyword: "Mac机场"
keywords:
  - "Mac机场"
  - "Mac机场客户端"
  - "macOS代理客户端"
  - "Clash Verge macOS"
  - "Mac终端代理配置"
  - "Surge Stash对比"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 29
faq:
  - q: "Mac 上免费开源客户端和付费原生客户端（Surge / Stash）差别大吗？"
    a: "对日常网页浏览、AI 工具和开发代理来说，免费的 Clash Verge Rev 和 FlClash 已经完全够用，底层 Mihomo 内核协议支持也很全；而付费的 Surge、Stash 优势在于纯原生 macOS 架构、极低内存功耗、网络抓包调试（MITM/Rewrite）、与 iOS 端 iCloud 配置同步以及极其细腻的增强模式（Enhanced Mode）体验。"
  - q: "M1/M2/M3/M4 芯片的 Mac 下载客户端应该选哪个版本？"
    a: "务必选择标注 `aarch64` 或 `arm64` 的 Apple Silicon 原生版本，不要下载 `x64`（Intel）版本。原生 ARM 版本无需经过 Rosetta 2 转译，内存占用更低、发热量更小，且网络吞吐性能更好。"
  - q: "在 Mac 上打开下载的开源客户端提示“已损坏，无法打开”怎么办？"
    a: "这是 macOS Gatekeeper 对未经过 Apple 公证（Notarization）的开源软件的常规拦截，并不一定代表文件损坏。在确保安装包来自官方 GitHub Releases 且已核对 SHA256 哈希的前提下，可以通过终端执行 `xattr -rd com.apple.quarantine` 移除隔离属性，切勿对来源不明的安装包执行此操作。"
  - q: "为什么 Mac 开了系统代理，终端里的 `brew`、`git`、`curl` 还是连不上？"
    a: "因为 macOS 终端命令行工具默认不会读取“系统设置 -> 网络”里的图形化代理开关。解决办法有两种：一是在 `~/.zshrc` 中配置快捷代理函数，按需注入 `HTTP_PROXY`、`HTTPS_PROXY` 和 `ALL_PROXY`；二是直接开启客户端的 TUN / 增强模式接管整机流量。"
  - q: "Mac 开启 TUN 或增强模式后，为什么 AirDrop（隔空投送）和公司 VPN 会出问题？"
    a: "因为虚拟网卡接管了系统默认路由与 DNS，若未放行 `*.local`（mDNS 局域网发现）与私有网段，就会干扰 AirDrop 与接力功能；同时开启多个虚拟网卡还会和企业 VPN 或 Tailscale 抢路由表。日常开公司 VPN 时建议只开系统代理配终端函数，开 TUN 时务必把内网段与 `*.local` 加入排除清单。"
howToSteps:
  - name: "确认芯片架构并按场景选定 macOS 客户端"
    text: "检查 Mac 芯片架构（Apple Silicon 选 arm64/aarch64，Intel 选 x64）；免费全能首选 Clash Verge Rev 或 FlClash，原生体验与苹果全家桶同步可选 Stash 或 Surge。"
  - name: "通过官方渠道下载、校验 SHA256 并安全放行 Gatekeeper"
    text: "从官方 GitHub Releases 或 Mac App Store 获取应用，终端运行 `shasum -a 256` 核对哈希，确认无误后按需移除隔离属性并授权系统扩展。"
  - name: "导入机场原生订阅并启用规则分流"
    text: "在机场后台复制对应的 Mihomo / Clash 或 Surge 托管订阅链接，切换至规则模式（Rule），验证国内直连与海外代理分流准确。"
  - name: "按工作流选择系统代理或 TUN / 增强模式"
    text: "纯网页浏览或与公司 VPN 共存时使用系统代理；需要全机应用、Raycast、Xcode 与 UDP 流量接管时开启服务模式 TUN 或原生增强模式。"
  - name: "配置 Zsh 终端快捷函数与 Git/Homebrew/容器代理"
    text: "在 `~/.zshrc` 中写入 `proxy` / `unproxy` 快捷函数，并为 Git SSH 配置 `nc` 穿透，确保命令行工具与 OrbStack/Docker 顺畅走代理。"
  - name: "排查 AirDrop、iCloud 专用代理与休眠唤醒冲突并完成验收"
    text: "关闭冲突的 iCloud 专用代理，补全 `*.local` 局域网放行与懒惰测速省电参数，完成全链路连通性验收。"
relatedSlugs:
  - "clash-verge-tutorial"
  - "clash-meta-tutorial"
  - "stash-tutorial"
  - "clash-airport-recommendation-guide"
  - "linux-airport-clients-guide"
---

如果说 Windows 代理客户端的痛点在于“历史遗留包袱多、系统服务易冲突”，那 macOS 平台的特点就刚好相反：**可选的好工具太多，从免费开源的 Mihomo 生态到纯原生 Swift 编写的商业标杆一应俱全**。

但每当有朋友新换了 M1/M2/M3/M4 芯片的 MacBook Pro，或者刚从 Windows 转到 macOS 写代码，配置 **Mac机场** 环境时依然高频卡在五个经典问题上：
1. 老牌的 ClashX / ClashX Pro 还能不能用？免费客户端和几百块的 Surge / Stash 到底差在哪儿？
2. 刚从 GitHub 下载的开源 `.dmg` 拖进应用程序，一双击就弹窗“**应用已损坏，无法打开，你应该将它移到废纸篓**”，以为下到了坏包；
3. 浏览器明明已经丝滑打开 Google 和 ChatGPT，切回 iTerm2 / Terminal 敲 `brew install`、`git clone`、`pip install` 却全部卡死超时；
4. 开了 TUN / 增强模式之后，公司 VPN 连不上、AirDrop 传个照片转半天圈、MacBook 合盖休眠一觉醒来网页全打不开；
5. 离电移动办公时，风扇偶尔莫名起转、电池掉得比平时快。

这篇文章从一名常年主力用 Apple Silicon MacBook 做开发和日常办公的工程师视角出发，把 **macOS 主流客户端真实横评、ARM64 原生下载与 Gatekeeper 安全放行、系统代理与增强模式底层差异、Zsh + Git SSH + Homebrew + OrbStack/Docker 全套开发代理脚本、以及苹果生态省电与防冲突清单** 全部一次写透。想先横向看多平台客户端索引的，也可以搭配查阅[客户端中心](/clients/)与[新手使用指南](/guides/)。

---

## 一、macOS 主流机场客户端深度横评：免费开源 vs 付费原生怎么选？

选型前先泼一盆冷水，帮老用户彻底断了念想：**早就停更的 ClashX 和 ClashX Pro 不要再用了**。它们底层停留在旧版 Clash 内核，不支持 VLESS Reality、Hysteria2、TUIC v5、SS2022 等主流新协议（协议演进详见[协议科普专栏](/protocols/)），不支持 MRS 二进制规则集，也长期没有任何安全补丁。继续在最新版 macOS 上硬撑老版本，只会越用越卡、节点越看越少。

如今 macOS 平台上真正活跃维护、值得主力托付的客户端，主要分“免费开源阵营”和“付费原生阵营”两大派系。下面这张表是我在 Apple Silicon Mac 上长期交替使用后的客观对照：

| 客户端名称 | 授权与获取方式 | 底层引擎 | 架构与功耗表现 | 核心优势与短板 | 最适合哪类 Mac 用户 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | 免费开源（GitHub） | Mihomo（Clash Meta） | Tauri（Rust）原生 ARM64，内存轻快 | 协议覆盖最全、全局扩展覆写与 JS 脚本极强、内置服务模式一键开 TUN；需手动处理首次 Gatekeeper 放行 | **绝大多数免费用户与开发者首选**，详见[Clash Verge使用教程](/articles/clash-verge-tutorial/) |
| **FlClash** | 免费开源（GitHub） | Mihomo（Clash Meta） | Flutter 原生 ARM64，交互流畅 | 界面现代清爽，Windows / macOS / Linux / Android 操作逻辑完全一致；高级脚本定制略弱于 Verge Rev | 追求轻简颜值、多系统跨端一致体验的用户 |
| **Stash** | 付费买断（App Store / 官网） | 自研兼容 Clash 引擎 | 纯原生 Swift/macOS 架构，极度省电 | 完美兼容绝大多数 Clash/Mihomo 订阅、支持 iCloud 自动同步 iOS 与 macOS 配置、菜单栏体验细腻 | **预算适中、想要原生苹果手感与全家桶同步的用户**，详见[Stash使用教程](/articles/stash-tutorial/) |
| **Surge for Mac** | 付费（单价较高，官网） | 自研高性能原生引擎 | 纯原生极致优化，后台存在感近乎为零 | 行业标杆级增强模式（Enhanced Mode）、强大的 HTTP/HTTPS 抓包（MITM）/重写/脚本能力、可当家庭局域网软路由网关；价格较高且不直接吃 Clash YAML | 重度 iOS/macOS 开发者、需要专业网络调试与旁路由网关的进阶玩家 |
| **sing-box（官方 App）** | 免费开源（App Store） | sing-box 原生 | 苹果官方 Network Extension 原生集成 | 极度轻量、通过 App Store 直接安装无需折腾公证、省电；但依赖标准 sing-box JSON 订阅，上手偏极客 | 已有原生 sing-box 订阅或自建节点矩阵的极简派，详见[sing-box完整指南](/articles/sing-box-complete-guide/) |
| **v2rayN（macOS 版）** | 免费开源（GitHub） | Xray / sing-box / Mihomo | .NET 跨平台架构 | 单节点参数完全透明、支持 Xray 与 sing-box 按协议自动分派；界面偏传统工具风 | 从 Windows V2RayN 转来、手里有大量自建单节点的工程师 |

### 顺手解答两个常见选型纠结

1. **“我 iPhone 上买过 Shadowrocket（小火箭），M 芯片 Mac 可以直接在 App Store 里安装 iPad/iOS 版小火箭凑合用吗？”**
   - 技术上 M 系列芯片确实能装得上，但**非常不推荐当 Mac 主力**。iOS 版小火箭在 macOS 上本质是触摸屏窗口套壳，没有原生菜单栏快捷切换、没有桌面级精细的终端端口协同与规则调试体验，遇到休眠唤醒也容易断流。真不想花钱，直接装免费的 **Clash Verge Rev** 或 **FlClash** 体验好出十倍；想要原生苹果生态，选 **Stash** 或 **Surge**。
2. **免费和付费到底值不值得掏钱？**
   - 说句大实话：**单论“连上机场节点上网、看 4K 视频、写代码调 AI 接口”的速度和协议兼容性，免费的 Clash Verge Rev 一点都不比付费软件慢**，甚至在新协议（如最新版本的 Reality、AnyTLS 等）跟进速度上，开源 Mihomo 社区往往最快。
   - 付费买 **Stash** 或 **Surge**，你买单的是三样附加价值：**零弹窗的纯苹果原生菜单栏质感与续航控制**、**iPhone/iPad/Mac 之间 iCloud 无感同步配置**，以及 Surge 独步江湖的 **MITM 抓包重写与局域网网关能力**。按自己实际需求和预算对号入座就行，不必盲目焦虑。

### 三大主力方案实战定位拆解

为了避免你看完对比表依然下不了手，我把 macOS 上最主流的三款主力客户端在真实日常里的差异拆细说透：

1. **Clash Verge Rev（免费全能派的主力标配）**
   - 它的底层直接跑最新 **Mihomo（Clash Meta）** 内核，只要你的机场提供 Mihomo 订阅，导入后所有新协议、策略组和 MRS 二进制规则集都能立刻满血运行。
   - 在 macOS 上，它通过安装一次后台守护进程（`LaunchDaemon`）实现服务模式，装好之后平时开关 TUN 虚拟网卡不需要每次输入管理员密码，配合全局扩展覆写（Merge YAML）可以非常精细地定制 DNS 和进程分流。缺点是开源软件未做苹果开发者公证，首次安装需要按第二节的步骤手动放行一次 Gatekeeper，且菜单栏交互略偏跨平台风格。
2. **Stash（预算适中、最像苹果原生的 Clash 阵营方案）**
   - 如果你平时已经在用 iPhone 上的 Stash，或者非常看重 macOS 原生 Swift 界面手感和极低的后台内存/电量消耗，Stash 是最平滑的付费选择。
   - 它最大的杀手锏是**原生吃得下绝大多数机场的 Clash/Mihomo 订阅**（不用像 Surge 那样操心配置格式转换），还内置了优雅的“覆写（Override）”机制——你可以只挂载一份自定义覆写给国内内网直连或调整 DNS，机场原订阅照常自动更新不冲突，并且通过 iCloud 自动同步到你名下的 iPhone 和 iPad。详细玩法可以参考[Stash使用教程](/articles/stash-tutorial/)。
3. **Surge for Mac（网络工程师与苹果深度玩家的终极工具箱）**
   - Surge 的定价确实不便宜，但它本质上已经超出了“单纯连机场上网”的范畴：它的增强模式（Enhanced Mode）在 macOS 休眠唤醒、Wi-Fi 与有线网无缝切换、以及 AirDrop 兼容性上打磨得极其细腻；更关键的是，它自带专业级 HTTP/HTTPS 抓包面板、脚本重写（Rewrite/MITM）和一键局域网网关（Gateway Mode），前端/移动端工程师拿它联调接口、家庭用户拿一台旧 Mac mini 当 Apple TV 的旁路由网关，体验几乎无可替代。需要注意的门槛是：Surge 使用独立的 `.conf` 托管配置格式，选机场时建议确认后台是否原生提供 Surge 托管订阅。

> **关于 MacBook 刘海屏与菜单栏图标的顺手提醒**：在 14 寸和 16 寸 MacBook Pro 的刘海屏上，顶部菜单栏空间非常宝贵。无论是 Clash Verge Rev、Stash 还是 Surge，都建议在设置里关闭“菜单栏实时显示网速数字”或只保留极简状态图标——一来省下大片菜单栏位置，二来避免每秒高频重绘菜单栏文字带来不必要的后台唤醒开销。真需要看实时流量和连接详情时，点开主窗口或用快捷键呼出面板看一眼即可，平时让它安安静静缩在右上角最舒服。

---

## 二、Apple Silicon 架构甄别、SHA256 校验与 Gatekeeper 安全放行

安装 macOS 开源代理客户端时，有三个细节决定了你后面用得顺不顺、安不安全。

### 1. 千万别下错芯片架构（拒绝 Rosetta 2 转译）
点击屏幕左上角苹果图标 -> **关于本机**，或者打开终端（Terminal）敲一行：
```bash
uname -m
```
- 如果输出 **`arm64`**（对应 Apple M1 / M2 / M3 / M4 系列芯片）：下载安装包时务必认准文件名里带 **`aarch64.dmg`** 或 **`arm64.dmg`** 的原生版本！
- 如果输出 **`x86_64`**（对应较早的 Intel Core 芯片 Mac）：下载 **`x64.dmg`**。

很多新手随手点了 `x64.dmg`，虽然靠 macOS 自带的 Rosetta 2 转译也能勉强跑起来，但代理内核是持续处理高并发网络包和加解密运算的常驻进程——走转译不仅内存多占一截，大流量下载时 CPU 占用和机身发热都会明显偏高。认准原生 ARM 版本是 MacBook 省电的第一步。

### 2. 官方来源下载与 `shasum` 哈希校验
开源客户端（Clash Verge Rev、FlClash 等）**只从对应项目的官方 GitHub Releases 页面下载**，绝对不要从搜索引擎里的所谓“Mac 破解软件站”“高速网盘合集”下载，更不要轻信带“内置节点”的魔改包。

下载 `.dmg` 到 `~/Downloads/` 后，打开终端跑一行校验命令，核对输出与官方 Release 页面的 SHA256 是否完全一致：

```bash
shasum -a 256 ~/Downloads/Clash.Verge_*_aarch64.dmg
```

确认一字不差后，再双击 `.dmg` 把应用图标拖进 `应用程序（Applications）` 文件夹。

> **用 Homebrew Cask 安装好不好？**：不少习惯命令行管软件的 Mac 开发者喜欢直接敲 `brew install --cask clash-verge-rev`。这种方式确实省去了手动拖图标的步骤，但有两个实战小坑要提前留心：第一，Homebrew 社区 Cask 的版本号偶尔会比 GitHub Releases 晚同步一两天，且首次拉取依然受本地网络直连 GitHub 速度影响；第二，以后执行 `brew upgrade --cask` 覆盖升级客户端前，**务必先在菜单栏彻底退出正在运行的客户端（`Cmd + Q`）**，否则新旧版本文件替换时，旧版后台核心进程可能残留成僵尸进程，导致升级完一启动就报端口被占用。另外，切记不要盲目添加来源不明的第三方非官方 Tap 仓库来装代理软件。

### 3. 正确处理“应用已损坏，无法打开”弹窗（别乱关全局安全保护！）
拖进应用程序首次双击时，很多个人维护的开源软件因为没有每年向苹果缴纳开发者公证费（Notarization），macOS 的 Gatekeeper 会给下载文件贴上 `com.apple.quarantine` 隔离标签并直接弹窗误报“已损坏”。

**仅在你已经确认文件来自官方仓库且通过上面 SHA256 校验的前提下**，打开终端执行这一行精准放行命令（以 Clash Verge 为例，其他开源应用替换引号内路径即可）：

```bash
sudo xattr -rd com.apple.quarantine "/Applications/Clash Verge.app"
```

按提示输入你的 Mac 开机登录密码（终端里输入密码不会显示星号，输完直接按回车），命令执行完毕后再双击打开就畅通无阻了。

> **安全红线提醒**：网上有些旧教程会教你运行 `sudo spctl --master-disable` 来全局关闭 macOS 的“任何来源”安全检查。**强烈反对这种一刀切的危险操作**！全局关闭 Gatekeeper 等于拆掉了整台 Mac 的第一道应用防线；针对单个校验通过的开源软件用 `xattr -rd` 精准解除隔离，既安全又干净。

### 4. 给老 Mac 用户的平滑过渡：彻底清理旧版 ClashX / ClashX Pro 残留

如果你电脑上以前装过早已停更的 **ClashX** 或 **ClashX Pro**，千万不要只是把旧图标拖进废纸篓就完事了——ClashX Pro 的增强模式会在 macOS 系统目录里注册后台特权辅助工具（Privileged Helper），不清干净很容易和新建的 Clash Verge Rev 服务模式或 Stash 增强模式抢权限、占端口。

按下面四步做一次干净清场，前后只要两分钟：
1. **先备份老订阅**：打开旧版 ClashX，先在“配置 -> 打开配置文件夹”（通常位于 `~/.config/clash/`）里记下你还在用的订阅 URL 或自己手写过的规则片段；然后把界面里的“设置为系统代理”“增强模式”“开机启动”全部关闭并彻底退出应用（`Cmd + Q`）。
2. **清理应用本体与旧 Helper 守护进程**：把应用程序里的 `ClashX.app` / `ClashX Pro.app` 移到废纸篓，再打开终端检查并清理历史特权服务残留（如果存在）：
   ```bash
   # 查看是否有残留的 ClashX 监听端口（7890）
   lsof -nP -iTCP:7890 -sTCP:LISTEN

   # 检查系统特权辅助工具与守护进程列表里是否有旧版 ClashX 残留
   ls -la /Library/PrivilegedHelperTools/ /Library/LaunchDaemons/ | grep -i clash
   ```
   如果确实看到旧的 `com.west2online.ClashX` 相关 `.plist` 和 Helper，先 `sudo launchctl bootout system /Library/LaunchDaemons/<对应文件名>.plist` 卸载再删除对应文件。
3. **核实系统代理归零**：终端敲一行 `scutil --proxy`，确认所有 `Enable` 均已变为 `0`。
4. **重启一次网络或 Mac，再装新客户端**：这一步能把旧内核残留的 `utun` 路由表彻底清空，保证新装的 Clash Verge Rev 或 Stash 一次拉起成功。

---

## 三、机场订阅导入与 macOS 两种流量接管机制深剖

软件装好后，接下来就是把机场订阅导进去并选对流量接管方式。

### 1. 选对订阅格式，少走弯路
登录你的机场用户后台，根据你刚装的客户端复制对应的原生订阅链接（跨平台通用导入步骤也可参考[机场订阅导入通用教程](/articles/airport-subscription-import-tutorial/)）：
- **Clash Verge Rev / FlClash / Stash**：优先复制 **Clash Meta / Mihomo 订阅链接**，这样机场新上的 VLESS Reality、Hysteria2、TUIC、SS2022 节点和精细策略组才能 100% 完整解析；
- **Surge for Mac**：优先复制机场后台专门提供的 **Surge 托管配置（Managed Profile）** 链接，打开 Surge 后选择“从 URL 下载配置”即可自动保活更新。

如果你正在挑选对 macOS 生态（特别是同时原生支持 Mihomo 与 Surge / Stash 订阅）友好的机场服务，可以先在[机场推荐专区](/airports/)按线路类型筛选；像站内评测口碑靠前的[光年梯](/articles/guangnianti-review/)（优惠码 `GNT80`）、[极连云](/articles/jilianyun-review/)（优惠码 `JLY888`）、[快狸](/articles/kuaili-review/)（优惠码 `kl888`），以及[速界](/articles/sujie-review/)（优惠码 `sujie888`）、[边缘节点](/articles/bianyuan-review/)（优惠码 `xk808`）、[可信云](/articles/kexinyun-review/)（优惠码 `kxy80`）等，均支持主流现代协议与多客户端订阅格式，选型时记得结合自己本地宽带与实际用途评估。

导入后，第一时间把运行模式设为 **规则模式（Rule）**，确认国内网站、微信、钉钉、苹果国区服务走 `DIRECT` 直连，海外开发站和 AI 服务走预期策略组。

> **20 秒验证 macOS 分流有没有漏**：装完别急着关面板，顺手在客户端的“连接（Connections）”实时监控里做两步抽查：先打开国内视频站（如 B 站）和微信传一张图，确认对应请求全部稳稳命中 `DIRECT`，不会傻傻绕道海外节点烧流量；再打开 GitHub 和常用的海外 AI 工具，确认它们命中你期望的海外策略组，且 AI 组尽量绑定固定节点或 `fallback` 故障转移组，避免对话到一半因为自动测速频繁跳 IP 而触发风控验证。最后顺手跑一次 DNS 泄漏测试，核实解析海外测试域名时没有暴露本地国内宽带运营商的 DNS IP。

### 2. 系统代理 vs TUN / 增强模式：macOS 底层到底差在哪儿？

很多 Mac 新手搞不清菜单栏里“系统代理”和“TUN / 增强模式”该开哪一个，甚至两个一起胡乱乱点。看懂下面这张对比表，你以后再也不会纠结：

| 对比维度 | 系统代理（System Proxy） | TUN 模式 / 增强模式（Enhanced Mode） |
| :--- | :--- | :--- |
| **底层工作原理** | 自动写入 macOS“系统设置 -> 网络 -> 代理”的 HTTP/HTTPS/SOCKS 字段 | 创建系统级 `utun` 虚拟网卡或调用 Apple Network Extension 接管三层 IP/UDP 数据包与 DNS |
| **生效软件范围** | 遵循系统代理的应用：Safari、Chrome、Arc、Edge、大多数 Electron 桌面应用 | **几乎整机全接管**：浏览器、Terminal/iTerm2 终端、Raycast、Xcode、Docker/OrbStack、Telegram、桌面游戏客户端 |
| **UDP 协议支持** | 仅支持显式走 SOCKS5 的少数应用 | 原生完整接管 UDP 流量与 QUIC 协议 |
| **功耗与系统侵入性** | 极低，零虚拟网卡，几乎零冲突 | 略高于系统代理；若未配好排除规则，可能与公司 VPN、AirDrop、局域网设备冲突 |
| **典型推荐场景** | 日常网页浏览、办公时同时挂公司 VPN、离电追求极限续航 | 需要所有 App 与命令行无感分流、无企业 VPN 冲突的独立开发/家庭网络环境 |

### 3. 一条 macOS 原生命令，3 秒查清系统代理状态
在 Mac 上排查“为什么浏览器走不了代理”或“关了软件怎么还断网”时，不用层层点开系统设置，终端直接敲：

```bash
scutil --proxy
```

你会立刻看到 `HTTPEnable : 1`、`HTTPPort : 7897`、`HTTPSEnable : 1`、`SOCKSEnable : 1` 等真实底层状态。如果客户端已经退出但这里依然显示 `1`，说明系统代理残留了，直接去网络设置里关掉，或者用下文第六节的一行 `networksetup` 命令秒清。

### 4. macOS 专属调优：防止酒店 Wi-Fi 认证页打不开与休眠断流的覆写模板

用 MacBook 经常出差住酒店、泡咖啡馆或者连公司访客 Wi-Fi 的朋友，十有八九遇到过一个极崩溃的场景：**连上 Wi-Fi 之后死活弹不出登录认证页面（Captive Portal），怎么刷新都显示无网络**。原因很简单：你开着 TUN 或增强模式，系统探针域名 `captive.apple.com` 被 Fake-IP 劫持或者扔进了代理策略组，导致路由器拦截认证页面的流程彻底失效！

如果你在 macOS 上使用 **Clash Verge Rev（Mihomo 内核）** 并开启了 TUN 模式，强烈建议把下面这段专为 macOS 精调的覆写片段放进“全局扩展覆写配置（Merge）”里：

```yaml
# 休眠唤醒与重启后保留上次选中节点和 Fake-IP 映射，消灭标签页断流
profile:
  store-selected: true
  store-fake-ip: true

tun:
  enable: true
  stack: mixed # macOS Apple Silicon 上兼顾吞吐与兼容的最佳选择
  auto-route: true
  auto-detect-interface: true
  strict-route: false # 保留与公司 VPN、OrbStack/Docker 网桥的和平共处空间
  dns-hijack:
    - any:53
    - tcp://any:53
  route-exclude-address:
    - 192.168.0.0/16
    - 172.16.0.0/12
    - 10.0.0.0/8
    - 100.64.0.0/10 # Tailscale 组网专用网段

dns:
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.arpa"
    - "captive.apple.com" # 放行苹果 Wi-Fi 门户认证页，出差住酒店救命用
    - "time.apple.com"
    - "time.*.apple.com"
    - "+.pool.ntp.org"
    - "localhost.ptlogin2.qq.com"
    - "mesu.apple.com"
    - "swscan.apple.com"
```

配完之后，在终端里敲一行 `ifconfig | grep -A 3 utun` 可以观察虚拟网卡是否成功拉起，再敲 `netstat -rn -f inet | head -n 20` 就能清晰看到哪些网段走了虚拟接口、哪些私有网段留在了物理网卡上，对整机网络路径做到心里完全有数。

### 5. 多场景丝滑切换：公司内网、家里宽带与出差热点的不同姿势

MacBook 用户大多每天要在“公司办公室 -> 家里路由器 -> 咖啡馆/高铁热点”三种网络环境之间来回切。如果死板地一直用同一套重度配置，迟早会碰到某一个场景闹脾气。我自己在主力本上摸索出一套零摩擦的场景切换习惯：

- **在公司内网（有企业 Wi-Fi 与内网域名）**：保持“系统代理”开启、关闭 TUN；把公司内部域名后缀（如 `+.corp.local`）和内网 DNS 服务器写进客户端覆写的 `nameserver-policy` 里，确保访问内部代码库、测试环境和报销系统全部直连秒开。如果你习惯把工作浏览器和海外研究浏览器彻底物理隔离，可以让 **Safari** 跟着系统代理处理日常混合办公，或者干脆关闭系统代理，只在 **Chrome / Arc** 里装一个 ZeroOmega 扩展指到 `127.0.0.1:7897`——这样微信、钉钉、飞书、公司内网全走原生直连，连丝毫误判的概率都没有。
- **在家里的独立宽带**：没有企业 VPN 抢路由表，直接打开 **TUN / 增强模式**，终端、Xcode、Raycast、OrbStack 容器和所有桌面应用自动按规则分流，最省心；如果用 Surge for Mac，还可以利用内置的 **SSID 策略（Subnet Settings）** 自动识别家中 Wi-Fi 名称，到家自动切换专属规则组，出门自动回落轻量配置。
- **外出连手机 5G 热点或酒店 Wi-Fi**：先确认 `captive.apple.com` 已在 `fake-ip-filter` 中放行，确保酒店登录认证页能顺利弹出来；同时顺手关闭大文件同步工具或临时暂停客户端的自动订阅刷新，避免手机热点流量被后台白白跑光。如果你需要在两套完全不同的公司固定 IP / DNS 方案之间频繁切换，还可以善用 macOS 自带的“**系统设置 -> 网络 -> 位置（Locations）**”，建好“公司”和“默认”两套网络位置，在左上角苹果菜单里一点即可秒切，绝不会把两边的网卡参数搅成一锅粥。

---

## 四、Mac 开发者全工具链终端代理实战（Zsh、Git、Homebrew、容器）

在 Mac 开发圈子里，最经典也最稳妥的日常工作流其实是：**平时只开“系统代理”（不开 TUN，彻底规避公司 VPN、Tailscale 和 AirDrop 冲突），需要终端跑命令时，一键注入环境变量**。

macOS 从 Catalina 开始默认 Shell 就是 **Zsh**，配置文件位于 `~/.zshrc`。下面这套脚本我自己在多台 MacBook 上用了好几年，直接抄作业就能打通几乎所有命令行工具。

### 1. 在 `~/.zshrc` 中加入 `proxy` / `unproxy` / `proxy_status` 快捷函数

先确认你当前 macOS 客户端的**本地混合代理端口**：
- **Clash Verge Rev**：默认 `7897`
- **Stash / FlClash**：默认 `7890`
- **Surge for Mac**：默认 HTTP 端口 `6152`（SOCKS5 默认 `6153`）
- **v2rayN（macOS 版）**：默认 `10808`

打开 `~/.zshrc`（以端口 `7897` 为例，使用其他客户端请自行替换端口号）：

```bash
nano ~/.zshrc
```

在文件末尾粘贴下面这段函数（注意**同时导出小写和大写变量**，因为 Linux/macOS 生态里，有的古老工具只认小写的 `https_proxy`，而 Go、Python、Curl 等现代工具常认大写的 `HTTPS_PROXY`，双写最省心）：

```bash
# ===== Mac 终端代理快捷开关 =====
PROXY_HOST="127.0.0.1"
PROXY_PORT="7897"

proxy() {
  export http_proxy="http://${PROXY_HOST}:${PROXY_PORT}"
  export https_proxy="http://${PROXY_HOST}:${PROXY_PORT}"
  export all_proxy="socks5://${PROXY_HOST}:${PROXY_PORT}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local,.internal"
  export NO_PROXY="$no_proxy"
  echo "Terminal proxy ON -> ${PROXY_HOST}:${PROXY_PORT}"
}

unproxy() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "Terminal proxy OFF"
}

proxy_status() {
  if [ -n "$https_proxy" ]; then
    echo "Proxy ACTIVE: $https_proxy"
  else
    echo "Proxy INACTIVE (Direct)"
  fi
}
```

保存退出（`Ctrl + O` 回车，再 `Ctrl + X`），然后让配置立刻生效：

```bash
source ~/.zshrc
```

### 2. 终端连通性与出口 IP 实测
在终端里敲两行测试：
```bash
proxy
curl -I https://www.google.com
curl -s https://api.ipify.org; echo
```
第一条返回 `HTTP/2 200` 或 `301`，第二条输出你当前海外节点的出口 IP，就说明终端 HTTP/HTTPS 代理全链路畅通；不需要时敲一下 `unproxy`，立刻切回本机直连。

### 3. 打通 Git SSH 协议（443 端口穿透，彻底告别 `git push` 超时）
上面那套环境变量对 `https://github.com/...`、Homebrew（`brew install` / `brew update`）、Python（`pip` / `uv`）、Node.js（`npm` / `pnpm` / `bun`）以及 Go（`go get`）**全部直接生效**。

但有一个大例外：**`git@github.com:user/repo.git` 这种 SSH 协议克隆的仓库，根本不读 `HTTP_PROXY`**！在网络受限环境里，`git pull` 和 `git push` 还是会直接报 `Connection timed out`。

好在 macOS 原生自带了支持 SOCKS5 代理的 `nc`（netcat）工具，不需要安装任何第三方依赖。只需编辑 `~/.ssh/config`（不存在就新建一个），写入下面几行：

```sshconfig
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
```

解释一下这几行的巧思：
- `HostName ssh.github.com` + `Port 443`：把原本走 `22` 端口的 SSH 流量改走到 GitHub 官方支持的 `443` 端口，避开不少公司防火墙或机场节点对 `22` 端口的拦截；
- `nc -X 5 -x 127.0.0.1:7897 %h %p`：通过本机代理的 SOCKS5 通道转发连接（如果你用 Surge 且 HTTP 端口为 `6152`，把 `-X 5` 改成 `-X connect` 并将端口改为 `6152` 即可）。

配置完跑一行 `ssh -T git@github.com`，看到 `Hi <你的用户名>! You've successfully authenticated` 就说明 Git SSH 彻底通了。

### 4. Homebrew、Python、Node.js 与容器（OrbStack / Docker Desktop）实战技巧
- **Homebrew**：如果你之前为了国内直连，在 `~/.zshrc` 里配置过清华/中科大的 `HOMEBREW_API_DOMAIN` 镜像，日常安装国区镜像有的包直接 `unproxy` 跑飞快；遇到新版本 Cask 或海外专属 Tap 拉不到时，先敲 `proxy` 再执行 `brew install`，丝滑拉取官方源。
- **OrbStack（Apple Silicon 强烈推荐的 Docker 替代品）**：OrbStack 对 macOS 系统代理的兼容性做得极好，默认开启“自动跟随 macOS 系统代理”，你在菜单栏打开 Clash Verge Rev 或 Stash 的系统代理后，容器里执行 `docker pull` 拉取 `ghcr.io`、`docker.io` 或 `quay.io` 镜像往往直接就能走代理，无需手改守护进程配置；如果使用传统 **Docker Desktop**，则可在 `Settings -> Resources -> Proxies` 中开启 Manual proxy configuration，把 Web Server (HTTP) 和 Secure Web Server (HTTPS) 均指向 `http://127.0.0.1:7897`（或勾选随系统代理同步）。
- **切忌把 `proxy` 直接写进 `~/.zshrc` 自动执行**：有些教程喜欢在 `~/.zshrc` 末尾顺手加一行 `proxy`，让每个终端窗口默认全开代理。这其实是个暗坑——哪天你关掉了代理客户端，或者想在本地连一个不走代理的测试接口，终端里所有 `curl` 和本地脚本都会因为连不上 `127.0.0.1:7897` 而全部报错。**按需敲 `proxy`、`unproxy`，永远是最清爽可控的工程习惯**。

### 5. Mac 高频开发与应用生态专项代理避坑（Xcode / IDE / Raycast / 证书报错）

除了基础命令行，macOS 上还有几类高频开发工具经常因为代理机制不同让人摸不着头脑：

- **Xcode 与 Swift Package Manager（SPM）**：Xcode 下载新版 iOS Simulator Runtime 或通过 SPM 拉取 GitHub 依赖包时，底层会混合调用 `NSURLSession`（遵循系统代理）和内置 `git`（不一定遵循系统代理）。如果遇到 SPM 卡在 `Fetching from https://github.com/...` 动弹不得，要么临时开启 TUN / 增强模式，要么在终端里用 `git config --global http.proxy http://127.0.0.1:7897` 给全局 Git 挂上代理，Xcode 里的依赖拉取速度立刻起飞。
- **VS Code / Cursor / JetBrains 全家桶（IDEA、PyCharm、GoLand）**：
  - VS Code 与 Cursor 默认读取系统代理，但某些内置 AI 补全插件或 MCP 工具子进程需要在设置里显式指定 `http.proxy` 为 `http://127.0.0.1:7897`，同时检查 `http.proxySupport` 为 `on`；
  - JetBrains IDE 需要在 `Settings -> Appearance & Behavior -> System Settings -> HTTP Proxy` 中勾选 **Auto-detect proxy settings**（跟随系统代理），或者手动填写 `127.0.0.1` + 对应端口，点击旁边的 `Check connection` 测通 `https://plugins.jetbrains.com` 即可。
- **Raycast 与菜单栏效率工具**：Raycast 插件商店（Store）和部分海外扩展接口在仅开系统代理时偶尔会超时，开启客户端的增强模式 / TUN，或者在 Raycast 高级设置里确认网络代理跟随系统设置，即可恢复流畅。
- **开启 Surge MITM 抓包后的 Node.js / Python 证书报错**：如果你在 Surge for Mac 上开了 HTTPS 解密（MITM）做接口调试，虽然已经把 Surge 根证书装进了 macOS 钥匙串并设为“始终信任”，但终端里的 Python `requests`、Node.js 和 `curl` 使用的是各自内置的 CA 证书库，不认 macOS 钥匙串，立刻会报 `UNABLE_TO_VERIFY_LEAF_SIGNATURE` 或 `SSL: CERTIFICATE_VERIFY_FAILED`。解决办法很简单：日常不上抓包调试时**把 MITM 关掉**；真需要抓终端流量时，只针对目标域名开启 MITM 主机名白名单，千万别对 `*` 全域名开启 MITM！

### 6. 常见 CLI 工具代理协议兼容对照表与 `socks5h://` 细节

不同语言的命令行工具对 `http_proxy` 和 `all_proxy` 的解析脾气完全不一样。很多开发者敲完 `proxy` 还是遇到某些命令报错（比如 `Unsupported proxy scheme` 或依然走本地 DNS 污染），看懂下面这张对照表就能一秒避雷：

| 命令行工具 / 生态 | 优先读取的代理变量 | 兼容性与常见踩坑点 |
| :--- | :--- | :--- |
| **`curl` / `Homebrew`** | `https_proxy` / `all_proxy` | 兼容 HTTP 与 SOCKS5；如果直接用 SOCKS5，推荐写 **`socks5h://127.0.0.1:7897`**（多一个 `h` 表示把域名解析也交给远端代理节点，防止本地 DNS 污染） |
| **Python（`pip` / `uv` / `requests`）** | `HTTPS_PROXY` / `ALL_PROXY` | 若同时导出了 `all_proxy=socks5://...`，部分未安装 `PySocks` 依赖的旧 Python 脚本会直接报 `Missing dependencies for SOCKS support`。遇到该报错只需执行 `unset all_proxy ALL_PROXY`，只留 HTTP 代理即可立刻解决 |
| **Node.js（`npm` / `pnpm` / `yarn`）** | `HTTP_PROXY` / `HTTPS_PROXY` | 现代包管理器大多自动识别 HTTP 环境变量；若使用 `node fetch` 写脚本调海外 API，原生 `fetch` 默认不读环境变量，需配合 `undici` 的 `EnvHttpProxyAgent` 或直接开启客户端 TUN 模式 |
| **Rust（`cargo`） / Go（`go get`）** | `HTTPS_PROXY` / `HTTP_PROXY` | 均原生支持标准 HTTP 代理；Go 拉取依赖时若国内配置过 `GOPROXY=https://goproxy.cn,direct`，遇到私有海外仓库时把 `GOPRIVATE` 配好再走 `proxy` |
| **`ping` / `traceroute`** | **不走任何环境变量代理** | `ping` 发的是三层 ICMP 包，HTTP/SOCKS 环境变量代理根本不管它！在 Mac 终端里测试代理节点通不通，永远用 `curl -I`，别用 `ping google.com` 下结论 |

---

## 五、苹果全家桶协同、MacBook 省电续航与多网卡防冲突指南

把 Mac 当主力移动办公机的人，最在意三件事：**和手边的 iPhone 能不能省心同步、外出不插电掉电快不快、以及在公司连企业 VPN 时打不打架**。

### 1. iPhone / iPad + Mac 跨设备配置统一方案
- **原生无缝同步路线（付费）**：如果你在 iPhone 上已经在用 **Stash** 或 **Surge**，Mac 端配同品牌软件后开启 iCloud Drive 同步，你在 Mac 上改了一条自定义规则、换了一个机场订阅，三秒钟后手机端就自动同步好了，不用两端重复折腾。iOS 端选型细节可同步查阅[iOS机场客户端指南](/articles/ios-airport-clients-guide/)。
- **免费开源跨端路线**：Mac 上用 **Clash Verge Rev** 或 **FlClash**，iPhone 上配合支持标准订阅的客户端，把个人定制规则尽量收敛在少量的通用覆写片段里，通过机场原生 Mihomo 订阅保持节点列表一致，同样很省心。

### 2. MacBook 离电办公省电 4 招
很多用户觉得“一开代理 MacBook 续航就缩水两小时”，排查下来往往不是加密运算费电，而是下面四个配置在后台偷偷烧电：
1. **务必开启策略组懒惰测速（`lazy: true`）**：如果在 Clash Verge Rev（Mihomo 内核）里开了十几个自动测速组却没开 `lazy: true`，内核每隔几分钟就会并发向全机场上百个节点发包测延迟，持续唤醒 Wi-Fi 网卡和 CPU，电量掉得肉眼可见。在全局覆写中给测速组保持 `lazy: true`，且 `interval` 设为 `300`–`600` 秒即可（详细参数调优见[Clash Meta使用教程](/articles/clash-meta-tutorial/)）。
2. **订阅自动更新别设太频**：设为每 `12` 或 `24` 小时更新一次完全足够，没必要每小时拉取重构规则树。
3. **拒绝 Rosetta 2 转译**：再次核实“活动监视器 -> CPU”页里，你的代理客户端和内核进程的“种类”一列必须显示为 **`Apple`**，而不是 `Intel`。
4. **外出纯浏览时关掉 TUN / 增强模式**：如果只是在高铁或咖啡馆回邮件、查网页、写文档，只开系统代理的功耗和发热表现明显优于常驻虚拟网卡。

### 3. 与公司 VPN（AnyConnect / WireGuard / Tailscale）和平共处
这是远程办公 Mac 工程师最高频的痛点。企业 VPN 和代理客户端的 TUN / 增强模式本质上都在争抢 macOS 的 `utun` 虚拟路由表，同时开启极易导致“能上公司内网就上不了 Google，能上 Google 就连不上内网 GitLab”。

两条经过实战验证的共存法则：
- **最省心法则**：开公司 VPN 时，**关闭机场客户端的 TUN / 增强模式，只保留系统代理**，终端需要走海外代理时用 `~/.zshrc` 里的 `proxy` 函数。两套链路分处三层（VPN 管路由）和七层（代理管端口），井水不犯河水。
- **进阶共存法则（必须开增强模式/TUN 时）**：在客户端的 `skip-proxy` / `tun.route-exclude-address` 与 `fake-ip-filter` 中，把公司内网网段（如 `10.0.0.0/8`）、Tailscale 的 CGNAT 网段（`100.64.0.0/10`）以及公司内部域名后缀（如 `*.corp.internal`）全部排除在外，并把内网 DNS 配进 `nameserver-policy` 交由企业 DNS 解析。

### 4. 家庭进阶玩法：把常开 Mac mini 变成 Apple TV 与游戏机的局域网网关

不少苹果全家桶用户在客厅摆了一台 Apple TV 4K（看 YouTube、Netflix、Infuse 挂载海外网盘）或者 PlayStation / Switch，但不想专门折腾一台 OpenWrt 软路由。如果你家里正好有一台 24 小时开机的 Mac mini（M1/M2/M4 功耗极低，待机只有几瓦），它完全可以兼职家庭透明网关：

- **最省心的 Surge Gateway 模式**：在路由器后台给这台 Mac mini 绑定一个静态局域网 IP（比如 `192.168.1.10`），打开 Surge for Mac 的 **网关模式（Gateway Mode）**，然后在 Apple TV 的网络设置里，把路由器（网关）和 DNS 手动指向 `192.168.1.10` 即可。这样家里其他手机电脑依然走主路由器互不影响，只有你指定指向 Mac mini 的 Apple TV 和游戏机享受 Surge 的规则分流与解锁。
- **免费 Clash Verge Rev 局域网代理方案**：如果不想买 Surge，也可以在 Mac 上打开 Clash Verge Rev 的“允许局域网连接”，在支持手动填写 HTTP 代理的设备（如 Switch、iPad、测试机）里直接填 Mac 的局域网 IP 和 `7897` 端口。
- **两条防掉线铁律**：第一，充当网关的 Mac 务必用**网线直连路由器**，不要走 Wi-Fi 转发；第二，在“系统设置 -> 节能 / 电池”中开启**显示器关闭时防止 Mac 自动进入睡眠**，否则半夜 Mac 一休眠，客厅电视立刻断网。同时切记此玩法仅限家里受信任的内网，移动 MacBook 出门前一定要关掉局域网共享与网关功能。

### 5. 换新 Mac 与 Time Machine 迁移注意点（防服务模式失灵与隐私外泄）

不少苹果用户换新 MacBook 时习惯直接用“时间机器（Time Machine）”或“迁移助理”整机克隆过去。代理客户端的配置虽然能一起带过去，但下面三个细节往往会在新机开机后给你个下马威：

1. **老 Intel Mac 迁到新 Apple Silicon Mac，务必重装 ARM64 原生版**：迁移助理会把老机上 `应用程序` 里的 `x64` 版本原封不动拷到新 M 芯片机器上，不知不觉就一直在跑 Rosetta 2 转译。新机到手后，先去“活动监视器”核实进程架构，发现还是 `Intel` 的立刻卸载重装原生 `aarch64` 版本。
2. **重新安装系统服务模式（LaunchDaemon）与网络扩展**：macOS 的系统级特权守护进程和 Network Extension 授权不会随用户文件自动激活。新机首次打开 Clash Verge Rev 后，如果发现 TUN 开关灰着点不动，先在“设置 -> 系统设置 -> 服务模式”里点一次卸载再重新安装并授权即可恢复；Surge / Stash 则按系统弹窗重新允许一次 VPN 配置。
3. **保护好本地配置目录里的订阅链接**：Clash Verge Rev 的配置保存在 `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/` 目录下，里面包含带明文鉴权 Token 的机场订阅地址。平时做 dotfiles 同步或个人云盘备份时，**只同步你手写的覆写规则（Merge YAML）和 `~/.zshrc` 里的 `proxy` 函数**，把订阅链接单独放进密码管理器，既能换机 3 分钟复原，又绝不会因为误传配置仓库导致机场流量被盗刷。

---

## 六、macOS 高频网络冲突与疑难排查清单（8 大真实坑）

哪怕配置再仔细，macOS 系统独有的苹果生态服务（AirDrop、iCloud、休眠机制、Network Extension 权限）还是容易冒出一些让 Windows 老用户摸不着头脑的状况。直接对照下面这张实战排障表解决：

| 常见故障现象 | 真实底层原因 | 工程师实操解法 |
| :--- | :--- | :--- |
| **1. 开启 TUN / 增强模式后 AirDrop、接力、通用控制失效或极慢** | 虚拟网卡拦截了局域网 mDNS（`*.local`）或组播设备发现流量 | 检查客户端 `skip-proxy` 与 `fake-ip-filter`，确保 `*.local`、`*.lan`、`192.168.0.0/16`、`224.0.0.0/4` 全部放行直连 |
| **2. MacBook 合盖休眠唤醒后，网页转圈断流十几秒甚至彻底打不开** | 休眠切断了原有 TCP 长连接，唤醒后浏览器手里还攥着旧 Fake-IP 映射或陈旧套接字 | 升级客户端与 Mihomo 内核至最新版；在 Mihomo 覆写中加上 `profile: { store-selected: true, store-fake-ip: true }`；必要时菜单栏重载内核或开关一次系统代理 |
| **3. 开启了 iCloud 专用代理（Private Relay）导致 Safari 无法分流或极慢** | 苹果内置的加密双跳转发与第三方代理分流规则互相打架 | 打开“系统设置 -> 顶部的 Apple ID -> iCloud -> 专用代理”，将其**关闭** |
| **4. 异常退出客户端后 Safari / Chrome 整机断网** | 系统网络代理字段未自动清零，浏览器仍在向已关闭的本地端口发请求 | 终端直接运行 `networksetup -setwebproxystate "Wi-Fi" off && networksetup -setsecurewebproxystate "Wi-Fi" off && networksetup -setsocksfirewallproxystate "Wi-Fi" off` 秒级恢复（有线网把 `"Wi-Fi"` 换成对应接口名） |
| **5. 挂着代理时 App Store 下载极慢、iCloud 照片同步卡住或苹果推送延迟** | 苹果国内 CDN 域名被误判走海外代理，或 `push.apple.com` 被 Sniffer 嗅探干扰 | 确认使用现代分流规则让苹果国区 CDN 走直连；在 Mihomo `sniffer.skip-domain` 中保留 `+.push.apple.com` 和 `+.apple.com` |
| **6. Clash Verge Rev 在 macOS 上点击安装服务模式失败或反复弹窗输密码** | macOS 后台登录项权限被拦截，或旧版本残留守护进程未清理 | 前往“系统设置 -> 通用 -> 登录项与扩展”，确认允许 Clash Verge 后台运行；必要时先卸载服务再重新安装 |
| **7. 装了 Little Snitch / LuLu 等出站防火墙后节点全红超时** | 本地防火墙拦截了代理内核二进制（如 `verge-mihomo`）的对外建连请求 | 在出站防火墙规则列表中放行对应代理核心进程的全部出站端口（TCP + UDP） |
| **8. 菜单栏开了“允许局域网连接”后，在咖啡馆担心安全风险** | 局域网代理端口暴露给同一 Wi-Fi 下的所有陌生设备 | 仅在家中受信任路由器下临时给 Apple TV / 手机借网时开启；外出连接公共 Wi-Fi 前务必关闭，同时锁死 `external-controller` 仅监听 `127.0.0.1` |

如果排查完系统冲突后依然出现所有节点测速超时或订阅拉取失败，可以顺着[节点连不上排查指南](/articles/airport-connection-failed-troubleshooting/)和[订阅更新失败排查](/articles/airport-subscription-failed-troubleshooting/)继续往线路侧定位。

### 附：macOS 网络故障 5 条命令行急救箱

遇到网页打不开、终端连不上或者 DNS 抽风时，别靠反复重启 Mac 碰运气，打开终端按顺序跑下面五条原生命令，30 秒就能把故障精确钉死在哪一层：

```bash
# 1. 看代理客户端的本地端口到底有没有在监听（把 7897 换成你的实际端口）
lsof -nP -iTCP:7897 -sTCP:LISTEN

# 2. 看 macOS 当前系统代理开关与端口配置是否正常或有残留
scutil --proxy

# 3. 绕过浏览器和系统代理，直接拿本地代理端口测一次海外站握手与详细报错
curl -v --proxy http://127.0.0.1:7897 https://www.google.com -o /dev/null

# 4. 看 macOS 当前所有网络接口的真实 DNS 服务器分配（检查是否被旧 VPN 劫持）
scutil --dns | head -n 35

# 5. 列出全部网络服务名称（给 networksetup 关闭残留代理时填准确名称用）
networksetup -listallnetworkservices
```

排查逻辑极其清晰：如果第 1 步没输出，说明客户端核心压根没启动起来；如果第 1 步在监听、第 3 步 `curl -v` 能顺利拿到 `200/301`，说明节点和核心 100% 正常，问题肯定出在浏览器插件、iCloud 专用代理或系统代理开关上；如果第 3 步直接超时或 TLS 报错，再去看客户端实时日志与节点状态，效率比盲猜高出一个量级。

---

## 七、macOS 上线前 8 项验收清单

配完你的 Mac 代理环境后，花一分钟过一遍下面 8 条清单，全部打勾就能安心长期投入工作了：

- [ ] 在“活动监视器”中确认客户端与代理内核均以原生 **`Apple`（ARM64）** 架构运行（Intel Mac 则为原生 `Intel`），无 Rosetta 转译损耗；
- [ ] 开源客户端均从官方 GitHub Releases 下载并核对过 `shasum -a 256`，仅对可信应用精准解除隔离属性，未全局关闭 Gatekeeper；
- [ ] 代理处于 **规则模式（Rule）**，国内常用网站、微信与苹果国区服务稳定命中 `DIRECT`，海外及 AI 站点走预期策略组；
- [ ] 已在系统设置中关闭冲突的 **iCloud 专用代理（Private Relay）**；
- [ ] `~/.zshrc` 已配置 `proxy` / `unproxy` 快捷函数，实测 `curl -I https://www.google.com` 与 `ssh -T git@github.com` 均正常返回；
- [ ] AirDrop 隔空投送、局域网 NAS / 路由器访问以及公司内网均不受代理或 Fake-IP 干扰；
- [ ] 策略组已开启懒惰测速（`lazy: true`）且订阅更新间隔设为 `12`–`24` 小时，合盖休眠唤醒后网络恢复顺畅；
- [ ] 彻底退出客户端后，通过 `scutil --proxy` 核实系统代理已自动清零，不会留下断网隐患。

---

## 八、结语

在 macOS 上搭一套称心如意的 **Mac机场** 工作流，从来不需要把配置搞得花里胡哨：选对原生架构客户端（免费全能上 **Clash Verge Rev / FlClash**，苹果全家桶原生体验上 **Stash / Surge**），守住官方校验与 Gatekeeper 精准放行底线，再根据自己是否挂公司 VPN 合理搭配“**系统代理 + Zsh 终端快捷函数**”或“**TUN / 增强模式**”，就能兼顾极速分流、开发顺手与长效续航。

如果你平时还要在 Linux 工作站、Ubuntu 桌面或无头云服务器上写代码、拉 Docker 镜像，推荐接着阅读下一篇[Linux机场客户端指南](/articles/linux-airport-clients-guide/)；想进一步调优 Mihomo 的 MRS 规则集与 DNS 防泄漏，可以直接移步[Clash Meta使用教程](/articles/clash-meta-tutorial/)。
