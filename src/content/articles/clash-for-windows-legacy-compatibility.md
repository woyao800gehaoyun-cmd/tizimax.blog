---
title: "Clash for Windows历史版本与兼容指南：停更风险与平滑迁移清单"
seoTitle: "Clash for Windows停更风险与迁移指南（2026）：历史版本兼容问题与替代客户端清单"
description: "全面解析Clash for Windows（CFW）归档停更后的安全漏洞与协议兼容风险，提供从CFW提取订阅、保留Mixin/Parsers规则并平滑迁移至Clash Verge Rev的完整清单。"
category: "clients"
categoryLabel: "客户端指南"
cluster: "客户端中心"
primaryKeyword: "Clash for Windows机场"
keywords:
  - "Clash for Windows机场"
  - "Clash for Windows停更"
  - "Clash for Windows替代"
  - "CFW迁移Clash Verge"
  - "Clash历史版本风险"
  - "Clash Mixin迁移"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 28
faq:
  - q: "我现在电脑上的 Clash for Windows 还能打开，有必要马上迁移吗？"
    a: "强烈建议尽快迁移。Clash for Windows 早在 2023 年底便已归档停更，其内置的 Electron 运行时与原版 Clash 内核均不再接收任何安全补丁，同时无法原生支持 VLESS Reality、Hysteria2 等新一代机场节点，继续使用既存在潜在安全隐患，也会错失机场的新线路与优化。"
  - q: "网上还能搜到所谓的“Clash for Windows 2025/2026 最新汉化版”，能下载吗？"
    a: "绝对不要下载。原项目早已彻底归档删除，所有打着“CFW 官网最新版”“一键汉化破解版”旗号的站点或网盘安装包，绝大多数都是经过二次打包的仿冒程序，极易携带木马、剪贴板劫持或订阅窃取代码。需要客户端请直接下载活跃开源项目 Clash Verge Rev 或 FlClash。"
  - q: "能不能保留 Clash for Windows 外壳，自己手动把内置内核替换成 Mihomo？"
    a: "不推荐这种折腾方式。即使强行替换二进制内核，CFW 老旧的 Electron 外壳依然没有任何安全更新，前端界面也无法识别 Mihomo 的新字段和 MRS 规则集，同时旧版 Service Mode 服务驱动在 Windows 11 新版本上极易出现权限和路由异常，整体维护成本远高于直接迁移。"
  - q: "原来在 CFW 里写的 Mixin 和 Parsers 规则，迁移到 Clash Verge Rev 会丢失吗？"
    a: "不会丢失，但需要做少量格式转换。CFW 的 Mixin 对应 Clash Verge Rev 的“全局扩展覆写配置（Merge）”，Parsers 的预处理规则则可以转换为 `prepend-rules` 或覆写脚本，按本文的迁移清单操作通常 10 分钟内即可无损完成。"
  - q: "迁移新客户端后，原来的机场订阅链接需要重新购买吗？"
    a: "不需要重新购买。绝大多数仍在运营的机场都已经升级支持 Mihomo（Clash Meta）订阅，直接使用原有账户面板里的 Clash / Mihomo 订阅链接导入新客户端即可；如果原链接是极旧的兼容格式，在面板中切换为 Meta 专用链接效果更好。"
howToSteps:
  - name: "评估当前 CFW 配置并备份订阅与自定义规则"
    text: "打开旧版 Clash for Windows 及本地 `.config\\clash` 目录，提取正在使用的机场订阅链接、Mixin 配置以及 Parsers 自定义分流规则，同时记录周边开发工具绑定的本地代理端口。"
  - name: "彻底卸载 CFW 并清理旧版系统服务与虚拟网卡残留"
    text: "在 CFW 中先关闭 System Proxy、TUN Mode 并卸载 Service Mode，卸载软件本体后用 PowerShell 核查残留服务、端口占用与系统代理开关，避免与新客户端冲突。"
  - name: "下载并校验活跃开源替代客户端"
    text: "从官方 GitHub Releases 获取 Clash Verge Rev（或 FlClash / V2RayN），通过 PowerShell 的 Get-FileHash 核对 SHA256 校验值后安装。"
  - name: "导入 Mihomo 订阅并转换原有 Mixin/Parsers 覆写规则"
    text: "在新客户端中拉取机场 Mihomo 订阅，将备份的自定义直连/代理规则写入全局扩展覆写配置（Merge）或扩展脚本，处理 `7890` 与 `7897` 端口差异。"
  - name: "执行上线验收与分流连通性检查"
    text: "开启规则模式并按需激活服务模式与 TUN，通过连接日志验证国内外分流、新协议节点可用性以及终端/浏览器代理是否全部畅通。"
relatedSlugs:
  - "clash-verge-tutorial"
  - "windows-airport-clients-guide"
  - "clash-meta-tutorial"
  - "clash-airport-recommendation-guide"
  - "airport-subscription-import-tutorial"
---

哪怕 **Clash for Windows（简称 CFW）** 归档停更已经过去这么久，我平时帮朋友和同事排查电脑网络问题时，依然隔三差五能在他们的任务栏右下角看见那只熟悉的蓝色猫咪图标。搜“**Clash for Windows机场**”“CFW 历史版本下载”的人也一直没断过。

大家的心理其实特别好理解：一套用了好几年的顺手工具，里面攒着自己一点点调好的 Mixin DNS、给公司内网加的 Parsers 直连规则，还有 Git、VS Code、SwitchyOmega 里写死的 `127.0.0.1:7890` 端口。只要它还能双击打开、能勉强连上一两个老节点，很多人就抱着“能跑就别动”的心态懒得折腾迁移。

但作为一名天天和 Windows 桌面环境、网络栈打交道的工程师，我得把话说透：**死守历史版 CFW，现在已经从“图省事”变成了一个成本越来越高的技术债**。一边是搜索引擎里铺天盖地的“CFW 2026 汉化新版”钓鱼木马，另一边是主流机场早就把主力线路切到了 VLESS Reality、Hysteria2 和 MRS 二进制规则集上，老内核连节点都认不全，花着全额订阅费却只能用残血节点。

这篇文章不讲空话，直接从工程实战出发，先把继续留在 CFW 上的五大现实风险拆给你看，解释清楚为什么“手动替换内核”这种偏方不值得折腾，再给出一份**完整可落地的无损迁移手册**——包括怎么把 `.config\clash` 里的订阅、Mixin、Parsers 一条不漏地提取出来，怎么彻底清干净 CFW 的旧服务与虚拟网卡残留，以及怎么把规则平滑迁进 **Clash Verge Rev** 并避开 `7890/7897` 端口冲突、TUN 拉不起来等高频大坑。想先看全平台桌面工具总览的，也可以同步翻看[客户端中心](/clients/)和[Windows机场客户端指南](/articles/windows-airport-clients-guide/)。

---

## 一、死守 Clash for Windows 历史版本的五大现实风险

很多人觉得“我不更新软件，只要不点陌生链接，旧版 CFW 放在电脑里能出什么事？”真正在日常排查中踩过的坑，往往比想象中直接得多。

### 1. 搜索引擎里的“CFW 官网 / 最新汉化版”几乎全是高危仿冒

原项目作者在 2023 年底就已经把仓库彻底删库归档，此后官方从未发布过任何新版本，也根本不存在所谓的“Clash for Windows 官方中文网”。如果你因为重装系统或换新电脑，随手在搜索引擎里找“CFW 历史存档”“CFW 永久更新汉化版”，排在前几页的下载站和网盘分享包，绝大部分都是第三方重新打包的仿冒程序。

这类二次打包的 `.exe` 安装包最阴险的地方在于：**它确实能正常打开、确实能导入你的机场订阅、甚至界面还给你汉化得挺漂亮**，让你完全放松警惕。但它会在后台悄悄做几件事：劫持你的剪贴板（替换加密货币转账地址）、静默回传你的机场订阅链接（带明文鉴权 Token，很快你会发现流量被陌生人刷光），或者读取浏览器本地缓存的 Cookie 与凭证。对于直接接管全机网络流量的代理软件而言，来源不明就是最大的安全红线。

### 2. Electron 外壳与旧版内核永远停留在历史版本，零安全补丁

CFW 本质上是一个基于较早版本 Electron（内置 Chromium 与 Node.js）封装的桌面程序，底层搭配已停止维护的原版 Clash 内核。熟悉软件安全的朋友都知道，Electron 应用最大的隐患在于**本地渲染页面一旦触发 XSS 或配置文件解析漏洞，极易直接升级为远程代码执行（RCE）**——历史上 CFW 就曾多次曝出恶意订阅配置触发代码执行的高危漏洞。

项目活跃时，作者还能及时跟进升级 Electron 并修补过滤逻辑；一旦归档停更，这套老旧的运行时就彻底冻结在了历史版本里。每天从外部拉取机场订阅 YAML、在本地解析渲染，相当于让一个不再打补丁的老旧浏览器内核一直以高权限（开了 Service Mode 甚至关联系统级服务）常驻后台，长期放在存有工作资料和开发密钥的主力机上，风险完全不可控。

### 3. 现代传输协议全面断代：花钱买的新线路你根本看不到

这两年国内跨网环境对传统加密流量的识别特征越来越敏感，正规机场为了保住晚高峰速度和可用率，早就把底层协议栈全面升级了。下面这张对照表能很直观地看出老版 CFW 内核和现代 **Mihomo（Clash Meta）** 内核之间的代差：

| 协议或核心特性 | CFW 原版 Clash 内核 | 现代 Mihomo（Clash Meta）内核 | 实际使用体感差异 |
| :--- | :--- | :--- | :--- |
| **VLESS + Reality / Vision** | 完全不支持 | 原生完整支持 | 机场新上的抗干扰直连/高速节点在 CFW 中直接消失或导入报错 |
| **Hysteria2（QUIC/UDP）** | 完全不支持 | 原生完整支持 | 晚高峰高丢包宽带环境下无法享受拥塞控制提速 |
| **TUIC v5** | 完全不支持 | 原生完整支持 | 并发多连接与弱网恢复场景缺失 |
| **Shadowsocks 2022（SS2022）** | 不支持 | 原生完整支持 | 许多专线机场的新一代轻量加密节点无法解析 |
| **AnyTLS / Mieru** | 不支持 | 较新版本原生支持 | 特殊受限网络下的备用协议通道完全不可用 |
| **MRS 二进制规则集** | 不支持 | 原生支持 | 大型规则集无法加速加载，内存占用与启动耗时居高不下 |
| **Sniffer 域名嗅探** | 缺失完整能力 | 原生支持 HTTP/TLS/QUIC | 应用绕过 DNS 直连 IP 时，CFW 域名规则全部失效，频繁误分流 |
| **`dialer-proxy` 链式代理** | 仅旧版 `relay`（无 UDP） | 原生支持 TCP+UDP 双跳 | 无法流畅搭建“机场中转 + 纯净落地”组合 |

很多老用户吐槽“某某机场最近怎么节点少了一大半，速度也变慢了”，结果拿手机一测快得飞起，最后查出来就是电脑上还装着老版 CFW，只能解析机场勉强保留的几个老式 Trojan / SS 兼容节点。关于新一代协议的技术差异，可以移步[协议科普专栏](/protocols/)进一步了解。

### 4. 规则集臃肿与 DNS 分流落后，导致国内网站越开越慢

以前在 CFW 时代，为了给国内网站和海外流媒体分流，配置文件动辄塞进去七八千行静态 `DOMAIN-SUFFIX` 规则，或者挂载好几个纯文本 `.yaml` 规则集。每次开机启动，旧内核都要逐行解析文本；更重要的是，CFW 时代的许多经典模板严重依赖早已过时的 `fallback-filter` 和老旧 `Country.mmdb` 数据库来做 DNS 防污染。

放到今天的网络环境里，很多现代桌面软件（比如新版浏览器、Electron 工具、游戏启动器）会内置 DoH 或直接缓存 IP 发起连接，老版 CFW 没有完善的 Sniffer 域名嗅探，看到纯 IP 根本认不出域名，要么把国内大流量误塞进代理白白烧流量，要么把海外关键接口放进直连直接超时。

### 5. 新版 Windows 11 驱动与系统代理兼容性持续下滑

Windows 11 每半年一次的大版本更新，对系统网络栈、虚拟网卡签名策略以及 UWP 沙盒权限都有微调。老版 CFW 内置的 TAP/Wintun 驱动和服务管理器已经多年未适配新系统，现在在 Windows 11 上最常见的几个折磨人毛病包括：
- 电脑休眠唤醒后，CFW 界面显示正常，但所有网页都转圈打不开，必须手动重启软件；
- Service Mode 的小地球图标莫名变红，怎么点重装都提示安装失败；
- 关机或蓝屏异常退出前没来得及还原注册表，下次开机浏览器直接报 `ERR_PROXY_CONNECTION_FAILED`，整机断网。

---

## 二、常见偏方避坑：为什么不建议“留着 CFW 外壳，手动替换 Mihomo 内核”？

技术论坛里曾经流行过一种“偷懒偏方”：把 CFW 安装目录 `resources\static\files\win\x64\` 里的 `clash-win64.exe` 删掉，下载最新的 `mihomo-windows-amd64.exe` 改名塞进去，号称“给 CFW 续命”。

如果你正打算这么干，听我一句劝：**别折腾，这是典型的“省了五分钟，埋了三个月雷”**。原因很实在：

1. **外壳安全漏洞一点没修**：替换内核只换了底层的代理二进制，前面提到的老旧 Electron、Chromium、Node.js 运行时原封不动，高危历史漏洞依然挂在你的电脑上。
2. **前端 UI 与新版内核 API 越来越脱节**：Mihomo 这两年迭代了大量新特性——新的连接管理字段、MRS 规则集状态展示、`unified-delay` 测速逻辑、新版 TUN 协议栈参数。CFW 冻结在几年前的前端代码根本看不懂这些新返回字段，轻则界面延迟显示异常、规则集刷新报错，重则点击某些开关直接把配置文件写坏。
3. **Service Mode 与新内核权限配合极易翻车**：CFW 的后台服务守护程序是按旧内核的参数签名写的，硬塞新版本 Mihomo 进去后，经常出现开机拉不起核心、退出时僵尸进程残留锁死 `7890` 端口等玄学问题。
4. **真正的迁移成本其实极低**：现在像 **Clash Verge Rev** 这样的活跃继任者，界面布局、左侧导航、订阅卡片、服务模式、覆写逻辑几乎完美继承了 CFW 的肌肉记忆，花 10 分钟正经迁过去，比魔改旧外壳省心得多。

---

## 三、CFW 主流替代客户端深度横向对比

离开 CFW 之后该去哪儿？Windows 平台目前活跃维护的开源客户端主要有下面五款。为了方便你按习惯对号入座，我把它们的核心架构、上手门槛和真实适配场景整理成一张表：

| 替代客户端 | 底层内核 | 与 CFW 操作相似度 | 内存与性能表现 | 突出优势 | 最适合哪类原 CFW 用户 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Mihomo（Clash Meta） | **极高（90%+）** | Tauri（Rust）架构，内存占用远低于 Electron | 社区最活跃、支持全局扩展覆写与 JS 脚本、内置服务模式一键开 TUN、自带 UWP 回环工具 | **90% 原 CFW 用户的默认首选**，详见[Clash Verge使用教程](/articles/clash-verge-tutorial/) |
| **FlClash** | Mihomo（Clash Meta） | 中高 | Flutter 渲染，流畅轻快 | 界面现代清爽，Windows / macOS / Linux / Android 多端操作完全统一 | 追求颜值与跨设备一致体验、不爱写复杂脚本的日常用户 |
| **Clash Nyanpasu** | Mihomo / Clash RS 多核 | 高 | Tauri 架构，轻量化 | 支持在界面内自由切换多个内核分支，提供丰富的覆写链管理 | 喜欢折腾前沿内核特性、需要多内核对比调试的进阶玩家 |
| **V2RayN** | Xray / sing-box / Mihomo | 中（节点表格流） | .NET 桌面应用，核心按需拉起 | 单节点参数透明可控、原生支持 Xray VLESS Reality 与 sing-box Hysteria2 混搭 | 手头既有机场通用订阅又有大量自建节点的技术用户，详见[V2RayN使用教程](/articles/v2rayn-tutorial/) |
| **sing-box / GUI.for.SingBox** | sing-box 原生 | 较低（JSON 体系） | 极低内存、高并发吞吐 | 新一代统一协议引擎，规则与路由表达能力极强 | 已全面转向 sing-box 生态的资深工程师，详见[sing-box完整指南](/articles/sing-box-complete-guide/) |

**一句话选型建议**：
如果你只是想把原来的 CFW 顺滑换掉，不想重新适应一套陌生逻辑，**直接选 Clash Verge Rev**，你甚至五分钟就能盲操上手；如果你同时在用 Android 和 macOS，希望所有设备界面长得一模一样，可以选 **FlClash**；如果你更习惯直观管理单条节点和自建 VPS，则去用 **V2RayN**。

下面整套迁移流程，我们以绝大多数人的首选 **Clash Verge Rev** 为主线展开（提取与清理步骤对所有替代客户端都通用）。

---

## 四、迁移前准备：100% 无损提取 CFW 中的四类核心资产

迁移最怕的不是装新软件，而是**还没把老配置扒出来，一冲动就把旧软件连同配置目录全删了**。动手卸载之前，先花三分钟把下面四样东西完整备份到桌面新建的一个临时文件夹（比如 `Desktop\cfw-backup\`）里。

### 1. 批量提取所有机场订阅链接（不用一个个右键抄）

很多人打开 CFW 的 `Profiles` 页面，一个个点右键复制链接，其实根本不用那么麻烦。CFW 把所有订阅元信息都明文存在你的用户配置目录里：
- 按 `Win + R` 输入 `%USERPROFILE%\.config\clash\profiles` 并回车；
- 找到里面的 **`list.yml`** 文件，用记事本或 VS Code 打开它。

在 `list.yml` 里，你能清清楚楚看到每一个订阅卡片对应的 `url:`（订阅地址）、`name:`（名称）以及本地缓存文件名（如 `1700000000000.yml`）。直接把 `list.yml` 整个复制到 `cfw-backup` 文件夹，你手里所有的订阅链接就一份不漏地保住了。

> **顺手提醒**：如果你的订阅链接已经两三年没换过，待会儿导入新客户端时，建议顺便登录一次机场官网后台，确认一下有没有提供更新的 **Clash Meta / Mihomo 专用订阅地址**。

### 2. 备份 `Mixin` 自定义配置

如果你以前在 CFW 里改过 DNS、加过 `fake-ip-filter` 或者开过 TUN 自定义参数，通常都是写在 Mixin 里的：
1. 打开 CFW，进入左侧 **Settings**，找到 **Profile Mixin** 区域；
2. 看看你当初用的是 `YAML` 还是 `JavaScript` 类型，点击对应的 **Edit** 按钮；
3. 把里面的全部代码复制出来，保存为 `cfw-backup\mixin.yaml`（或 `mixin.js`）。

或者直接在文件资源管理器进入 `%USERPROFILE%\.config\clash\`，把里面的 `mixin.yml`（如果存在）直接拷走。

### 3. 备份 `Parsers` 预处理规则

很多上班族和开发者在 CFW 里用得最多的是 `Parsers`，用来给每个机场订阅自动在顶部插入公司内网直连规则（`prepend-rules`）或者屏蔽某些广告域名：
1. 打开 CFW，进入 **Settings -> Profiles -> Parsers**，点击 **Edit**；
2. 把里面的完整 YAML 配置复制保存为 `cfw-backup\parsers.yaml`。

### 4. 盘点周边工具里写死的 `7890` 端口

这一步是 90% 的新手会漏掉、迁移后必定撞墙的地方！**CFW 的默认混合代理端口是 `7890`，而 Clash Verge Rev 的默认混合代理端口是 `7897`**。

在卸载之前，先回忆并记下你平时在哪些地方手动填过 `127.0.0.1:7890`：
- 浏览器扩展（如 Proxy SwitchyOmega / ZeroOmega 的情景模式）
- Git 全局配置（运行 `git config --global --get http.proxy` 和 `https.proxy` 检查）
- PowerShell 配置文件（`$PROFILE`）或 Windows 系统环境变量里的 `HTTP_PROXY` / `HTTPS_PROXY`
- 开发工具：VS Code 设置中的 `http.proxy`、JetBrains IDE（IDEA / PyCharm）、Docker Desktop、npm / yarn / pip / uv 配置
- 桌面通讯或下载软件：Telegram Desktop、Discord、qBittorrent 等内置代理设置

把这些地方记在小本本上，待会儿迁移完只需做一个统一选择（要么全改成 `7897`，要么把新客户端端口改回 `7890`），就不会出现“浏览器能上网，Git 和 Telegram 全挂了”的尴尬局面。

### 5. 顺手建立“可复用备份”习惯：订阅凭证与规则逻辑一定要拆开

很多工程师趁着这次从 CFW 往外迁，顺便想把自己的代理配置做个备份，方便以后换笔记本、重装 Windows 或者在公司台式机和家里电脑之间同步。这里有一个特别容易栽跟头的安全红线：**千万不要把包含机场订阅链接的整个 `.config\clash` 目录直接推到 GitHub 仓库（哪怕是自以为安全的小仓库）或者公开分享的网盘链接里**。

订阅 URL 里通常明文带着你的账户鉴权 Token，一旦外泄，别人不用登录你的机场账号就能直接拉取节点疯狂跑流量。最稳妥的工程拆分习惯是：
- **敏感资产（订阅 URL、自建节点密钥）**：单独存放在密码管理器（如 Bitwarden、1Password、KeePass 本地加密库）里，不落明文脚本；
- **通用规则资产（你的 Merge YAML、内网直连名单、Sniffer 与 DNS 调优、JS 扩展脚本）**：这些内容不含任何账号密钥，可以放心地放进私有笔记或 dotfiles 仓库长期版本化管理。以后不管换哪台电脑、换哪家机场，装好客户端 -> 从密码管理器贴入订阅 -> 粘贴这份通用覆写，三分钟就能把一模一样的丝滑网络环境复原出来。

---

## 五、彻底卸载与深度清理 CFW（防新旧服务打架的关键步骤）

我见过太多迁移失败的案例：用户直接把旧 CFW 关掉（甚至都没卸载），就兴冲冲地装上了 Clash Verge Rev，结果一开 TUN 模式就报服务安装失败，或者电脑一重启，新旧两个客户端抢占同一个端口和系统代理，互相把对方顶掉线。

**务必严格按下面五步把 CFW 清干净，再装新客户端**：

### 步骤 1：在 CFW 界面内按顺序解除三层接管
1. 打开 CFW，进入 **General** 页面；
2. 先把 **System Proxy（系统代理）** 开关拨到关闭状态；
3. 再把 **TUN Mode** 拨到关闭状态；
4. 找到 **Service Mode**，点击右侧的 **Manage**，在弹窗里点击 **Uninstall**，等待提示服务卸载完成、小地球图标变灰；
5. 把 **Start with Windows（开机自启）** 顺手关掉。

### 步骤 2：彻底退出并卸载程序本体
- 右键点击任务栏右下角托盘里的 CFW 图标，选择 **Quit**（不要只是点右上角叉号最小化到托盘）；
- 打开 Windows“设置 -> 应用 -> 已安装的应用”，找到 **Clash for Windows** 执行卸载（如果是当年解压的绿色便携版，则直接删除软件所在文件夹）。

### 步骤 3：用 PowerShell 核查残留服务、端口与系统代理
按 `Win + X` 打开 **终端（管理员）** 或 PowerShell，跑下面三条命令做一次“手术后清创检查”：

```powershell
# 1. 检查是否还有残留的 Clash 后台服务（理想情况应无任何输出）
Get-Service | Where-Object { $_.Name -match 'clash' -or $_.DisplayName -match 'clash' }

# 2. 检查 7890 端口是否仍有僵尸进程占用（理想情况应无输出）
netstat -ano | findstr ":7890"

# 3. 检查 Windows 注册表中的系统代理开关是否已归零（ProxyEnable 应为 0）
Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' | Select-Object ProxyEnable, ProxyServer
```

如果你在第 1 步里发现依然残留着类似 `Clash Core Service` 之类的服务，直接以管理员身份执行清理：
```powershell
sc.exe stop "Clash Core Service"
sc.exe delete "Clash Core Service"
```
如果在第 3 步里看到 `ProxyEnable` 还是 `1`，立刻打开 Windows“设置 -> 网络和 Internet -> 代理”，把“使用代理服务器”手动关闭，防止残留代理锁死你的正常网络。

### 步骤 4：清理残留虚拟网卡与开机启动项
1. 按 `Ctrl + Shift + Esc` 打开任务管理器，切到 **启动应用** 标签页，确认里面已经没有旧版 Clash for Windows；
2. 右键“此电脑”或开始菜单打开 **设备管理器 -> 网络适配器**，查看是否有残留的 `Clash` 或带黄色感叹号的旧版 `Wintun Userspace Tunnel` / `TAP-Windows Adapter`。如果确定没有其他 VPN 软件依赖它，右键选择“卸载设备”清理干净。

### 步骤 5：归档旧配置目录
回到 `%USERPROFILE%\.config\` 目录，确认前面 `cfw-backup` 已经完整保存了所需文件后，可以把旧的 `clash` 文件夹重命名为 `clash-legacy-backup` 留作观察一周，确认新环境完全稳定后再删除，避免新软件误读旧缓存。

### 特殊急救：旧版 CFW 已经打不开了，怎么强行清掉 Service Mode 和残留代理？

不少老用户拖到 Windows 11 大版本更新后，旧版 CFW 直接双击闪退或者白屏卡死，压根进不去界面点 `Uninstall Service Mode`，也点不到关闭系统代理。遇到这种“尸体卡在系统里”的情况，完全不需要重装系统，打开 **PowerShell（管理员）** 按顺序敲下面四组命令就能徒手清干净：

```powershell
# 1. 强制结束可能卡死在后台的旧版进程
Get-Process | Where-Object { $_.ProcessName -match 'clash' } | Stop-Process -Force -ErrorAction SilentlyContinue

# 2. 查找并删除旧版 CFW 注册的系统服务（常见名为 Clash Core Service）
Get-Service | Where-Object { $_.Name -match 'clash' -or $_.DisplayName -match 'clash' } | ForEach-Object {
    Stop-Service -Name $_.Name -Force -ErrorAction SilentlyContinue
    sc.exe delete $_.Name
}

# 3. 强行将当前用户的 Windows 系统代理开关归零，立刻恢复本机直连上网
Set-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -Name ProxyEnable -Value 0

# 4. 清理旧版安装目录（如果是绿色版，手动删除原文件夹即可）
```

执行完之后**重启一次电脑**，Windows 的网络栈和注册表就会彻底恢复干净。重启后再继续安装 Clash Verge Rev，基本可以 100% 避开“服务模式死活装不上”的玄学报错。

---

## 六、平滑迁移到 Clash Verge Rev：下载校验、订阅切换与规则转换

环境清干净了，接下来正式装新家。整个过程大概 5 到 10 分钟。

### 1. 官方下载与 SHA256 完整性校验

永远只从 **Clash Verge Rev** 的官方 GitHub Releases 页面下载安装包：
- 绝大多数 Intel / AMD 处理器 Windows 电脑选择 `Clash.Verge_*_x64-setup.exe`；
- 骁龙等 ARM 架构笔记本选择 `arm64-setup.exe`。

下载完成后，别嫌麻烦，顺手在 PowerShell 里跑一行哈希校验，对比 Release 页面给出的 SHA256 字符串是否一字不差：

```powershell
Get-FileHash .\Clash.Verge_*_x64-setup.exe -Algorithm SHA256
```

养成校验哈希的习惯，能把 99% 的供应链投毒和仿冒下载站挡在门外。校验无误后双击安装，建议安装路径保持纯英文（不要含空格或特殊字符）。安装完成首次打开后，在左侧“设置 -> Verge 设置”里将语言切为简体中文，并在“设置 -> Clash 内核”中确认当前选中的是最新版 **Mihomo**。

> **给习惯绿色便携版（Portable）老用户的补充提醒**：以前不少 CFW 老玩家喜欢把软件解压在 `D:\Tools\` 甚至 U 盘里随身带。Clash Verge Rev 同样提供免安装便携包，但在 Windows 11 上如果你打算开启 **服务模式 + TUN**，强烈建议优先使用官方标准安装版（`setup.exe`）装在本地固定路径（不要放桌面，也不要放带中文的目录）。原因是系统服务需要把可执行文件的绝对路径写进 Windows 服务管理器，如果目录移动、U 盘拔出或路径含非 ASCII 字符，重启后服务就会拉起失败。另外，首次启动时 Windows 防火墙可能会弹出“允许 `verge-mihomo.exe` 访问网络”的提示，**专用网络和公用网络建议按实际办公场景放行**，否则后面测速和局域网共享都会被静默拦住；如果遇到第三方安全管家把官方校验通过的内核误报隔离，去隔离区恢复并加入白名单即可，千万不要因此回头去搜来路不明的“免杀版”。

### 2. 导入机场的 Mihomo 订阅（别继续用陈旧兼容链接）

登录你的机场用户后台，留意订阅按钮上的命名：现在绝大多数还在认真维护线路的机场，都会明确提供 **Clash Meta / Mihomo 订阅**（或者默认 Clash 订阅已经升级为 Mihomo 格式）。如果你手头的机场支持现代协议栈，比如站内口碑靠前的[光年梯](/articles/guangnianti-review/)（优惠码 `GNT80`）、[极连云](/articles/jilianyun-review/)（优惠码 `JLY888`）、[快狸](/articles/kuaili-review/)（优惠码 `kl888`），以及[速界](/articles/sujie-review/)（优惠码 `sujie888`）、[边缘节点](/articles/bianyuan-review/)（优惠码 `xk808`）、[可信云](/articles/kexinyun-review/)（优惠码 `kxy80`）等，直接复制它们后台对应的 Mihomo 订阅链接即可。

打开 Clash Verge Rev 左侧 **订阅（Profiles）**，粘贴 URL 点击 **导入**。成功拉取后，点击该订阅卡片将其激活（卡片边框高亮）。跨端订阅导入的更多细节可参考[机场订阅导入通用教程](/articles/airport-subscription-import-tutorial/)。

### 3. 核心功能位置对照表：把 CFW 肌肉记忆无缝平移过来

| 原 CFW 功能位置 | Clash Verge Rev 对应位置 | 实操差异与注意点 |
| :--- | :--- | :--- |
| `Profiles` 订阅列表 | 左侧 **订阅（Profiles）** | 右键订阅卡片可编辑更新间隔、查看原始 YAML 或绑定局部覆写 |
| `Proxies` 代理组 | 左侧 **代理（Proxies）** | 顶部可切换规则（Rule）/ 全局（Global）/ 直连（Direct），支持按延迟排序与筛选 |
| `Connections` 连接日志 | 左侧 **连接（Connections）** | 可直接按域名/进程/规则搜索，排查分流失效极其顺手 |
| `Parsers -> prepend-rules` | 订阅页 -> **全局扩展覆写配置（Merge）** | 语法高度一致，直接写 `prepend-rules:` 列表 |
| `Mixin` 自定义 YAML | 订阅页 -> **全局扩展覆写配置（Merge）** | 修改 `dns`、`sniffer`、`tun` 等全局配置直接合入 |
| `Parsers` JavaScript 脚本 | 订阅页 -> **全局扩展脚本（Script）** | 函数签名不同，需按下方范例改写为 `function main(config)` |
| `General -> Service Mode` | 左侧 **设置 -> 系统设置 -> 服务模式** | 点击安装服务，待状态变为绿色激活后再开 TUN |
| `General -> UWP Loopback` | 左侧 **设置 -> 系统设置 -> UWP 工具** | 一键勾选解除微软商店等 UWP 应用的本地回环隔离 |
| 默认混合端口 `7890` | 设置 -> Clash 设置 -> **端口设置**（默认 `7897`） | 可按需改回 `7890`，或统一迁移周边工具到 `7897` |

### 4. 三类 CFW 历史规则实战转换范例

这是迁移过程中含金量最高的一步。打开 Clash Verge Rev 的 **订阅** 页面，在最下方（或右侧工具栏）找到 **全局扩展覆写配置（Merge）** 和 **全局扩展脚本（Script）**，对照你刚才备份的 `cfw-backup` 文件进行转换：

#### 范例 A：把 CFW `Parsers` 的内网直连 / 强制代理规则迁入 Merge YAML

以前你在 CFW `Parsers` 里大概写的是这样：
```yaml
parsers:
  - reg: ^https?://.*$
    yaml:
      prepend-rules:
        - DOMAIN-SUFFIX,corp.internal,DIRECT
        - DOMAIN-SUFFIX,openai.com,节点选择
        - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
```

在 Clash Verge Rev 的 **全局扩展覆写配置（Merge）** 里，**不需要再写外层的 `parsers:` 和正则 `reg:`**，直接扁平化写进去就行，简洁得多：

```yaml
prepend-rules:
  # 公司内网与私有网段优先直连
  - DOMAIN-SUFFIX,corp.internal,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 按进程名精准分流（Mihomo 在桌面端原生支持极佳）
  - PROCESS-NAME,qbittorrent.exe,DIRECT
  # 指定强风控域名走你机场里对应的策略组名（注意核对组名拼写）
  - DOMAIN-SUFFIX,openai.com,节点选择
```

> **踩坑提醒**：`prepend-rules` 里最后一段的策略组名称（例如上面的 `节点选择`），必须和你当前机场订阅里的真实策略组名**一字不差**；如果你换了机场，组名可能叫 `Proxy` 或 `手动选择`，写错了会导致配置重载直接报错。

#### 范例 B：把 CFW 老式 `Mixin` DNS 升级为现代 Mihomo 配置

很多人从 CFW 拷过来的 `mixin.yaml` 里还带着早就过时的 `fallback-filter`、`geoip-code: CN` 甚至老旧明文 UDP DNS。直接原样粘贴到 Mihomo 里，轻则日志报警告，重则拖慢解析。建议趁这次迁移，直接用下面这套精简现代的 Mihomo 覆写片段替换掉老 Mixin：

```yaml
unified-delay: true
tcp-concurrent: true
find-process-mode: strict

sniffer:
  enable: true
  force-dns-mapping: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "Mijia Cloud"
    - "+.push.apple.com"

dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  respect-rules: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  nameserver:
    - https://dns.cloudflare.com/dns-query
    - https://dns.google/dns-query
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "+.pool.ntp.org"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
```

关于 Mihomo 的 MRS 二进制规则集、策略组容差和 `dialer-proxy` 链式代理等更深度的调优，迁移完成后可以专门精读[Clash Meta（Mihomo）使用教程](/articles/clash-meta-tutorial/)。

#### 范例 C：把 CFW 的 JavaScript Parser 改写成 Clash Verge Rev 全局扩展脚本

以前不少极客用户在 CFW 里写过 JS 脚本来批量修改节点（比如过滤掉名字里带“剩余流量”“过期”的假节点，或者统一开启 UDP）。两者的函数入口有明显区别：
- **CFW 写法**：`module.exports.parse = (raw, { axios, yaml, notify, console }, { name, url, interval, selected }) => { ... }`（需要自己手动把 YAML 字符串反序列化再序列化回去）；
- **Clash Verge Rev 写法**：直接传入解析好的 JS 对象 `config`，改完直接 `return config`，省事很多！

看一个标准改写模板：
```javascript
// Clash Verge Rev 全局扩展脚本标准入口
function main(config, profileName) {
  // 1. 安全防御：确保 proxies 和 proxy-groups 存在
  if (!config || !Array.isArray(config.proxies)) {
    return config;
  }

  // 2. 批量给所有节点开启 UDP 转发，避免漏配
  config.proxies.forEach((proxy) => {
    proxy.udp = true;
  });

  // 3. 在规则最顶部动态插入自定义直连规则
  const customRules = [
    "DOMAIN-SUFFIX,internal.company.com,DIRECT",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve"
  ];
  config.rules = [...customRules, ...(config.rules || [])];

  return config;
}
```
保存后，Clash Verge Rev 会立刻做一次静默校验；如果脚本语法有误，页面会弹出红色错误提示，点开日志就能看到具体报错行，非常友好。

### 5. 老旧 CFW 模板字段清理速查表：哪些历史写法直接删掉别往新客户端里搬？

很多老用户当年从论坛里抄过一份“神仙 Mixin”，一用就是三四年。把这些老模板直接往 Clash Verge Rev（Mihomo 内核）里塞，经常会触发莫名其妙的警告甚至启动失败。动手搬家前，先对照下面这张表把陈年包袱直接清掉：

| 旧版 CFW 常见历史字段 | 为什么在新版 Mihomo 里建议废弃或改写 | 现代推荐替代方案 |
| :--- | :--- | :--- |
| `dns.fallback-filter` + 旧 `geoip` 过滤 | 当年原版 Clash 没有完善的策略分流 DNS，只能靠“国内和海外同时查，再根据 IP 是不是 CN 丢弃结果”这种曲线救国方式，极易拖慢解析并造成泄漏 | 彻底删掉 `fallback-filter`，改用 Mihomo 原生的 `respect-rules: true` + `direct-nameserver` + `proxy-server-nameserver` + `nameserver-policy` |
| `proxy-groups` 中的 `type: relay` | 原版 Clash 用于链式代理的老旧分组类型，不仅彻底不支持 UDP 转发，在新版 Mihomo 中也已正式废弃 | 改用节点属性里的 `dialer-proxy: "前置策略组名"`，支持 TCP 与 UDP 全双跳且配置更直观 |
| `dns.listen: 0.0.0.0:53` | 在 Windows 上强行监听全网卡 53 端口，极易与系统自带的 ICS 网络共享、Hyper-V / WSL2 虚拟交换机或本地 Docker DNS 撞车 | 改为仅监听本机非特权端口 `127.0.0.1:1053`，TUN 模式下交由 `tun.dns-hijack` 自动劫持即可 |
| 动辄上万行的静态 `rules:` 或纯文本 `.yaml` 规则集 | 每次启动客户端都要逐行解析纯文本并重建匹配树，内存占用动辄飙到上百 MB | 优先保留机场自带的 MRS 规则集，或参考 Mihomo 教程通过 `rule-providers` 挂载 `format: mrs` 二进制规则集 |
| 写死的机场节点名（如 `proxies: ["香港 01", "日本 02"]`） | 机场一旦调整节点命名或下线旧机器，你的自定义分组就会直接报 `references non-existent proxy` 导致整份配置瘫痪 | 改用 `include-all: true` 配合 `filter` / `exclude-filter` 正则动态匹配地区节点，一劳永逸 |
| 裸露的 `external-controller: 0.0.0.0:9090`（无 `secret`） | 以前为了手机局域网看面板随手改的监听全网卡，但在公司内网或公共 Wi-Fi 下等于把代理控制权敞开给同网段所有人 | 始终锁死在 `127.0.0.1:9090` 并开启强密码 `secret`，切勿放宽到 `0.0.0.0` |

顺手把这几处历史遗留清理掉，你会发现新装的 Clash Verge Rev 不仅启动速度比老 CFW 快了一大截，后台常驻内存也从以前 Electron 动辄三四百 MB 降到了几十 MB，整个机器在开着几十个浏览器标签和 IDE 时明显利索不少。

---

## 七、不止 Clash Verge Rev：迁往 FlClash 或 V2RayN 的实操差异与避坑

虽然 Clash Verge Rev 是最贴近 CFW 习惯的平替，但也有一部分老用户想借着这次迁移换个口味——比如嫌写脚本太折腾、想和手机端保持界面统一的，会选 **FlClash**；手里同时养着好几台自建 VLESS Reality 小鸡、想把单节点参数看得明明白白的，会选 **V2RayN**。如果你打算迁向这两款工具，下面这些差异提前摸清能少走不少弯路：

### 1. 从 CFW 迁往 FlClash：核心同源，重在极简覆写
- **订阅完全无缝**：FlClash 底层同样是 Mihomo 内核，你从机场后台复制的 Mihomo 订阅链接直接粘贴导入即可，策略组和节点解析体验与 Clash Verge Rev 基本一致。
- **规则迁移思路**：FlClash 更偏向轻量化图形交互，日常加几条直连域名或公司内网 IP，直接在软件内置的“覆写/脚本”入口写入 `prepend-rules` 即可，不必把以前 CFW 里动辄几百行的老 Mixin 全搬过去——越精简，多端同步和启动体验越轻快。
- **端口提醒**：留意 FlClash 设置中的默认混合端口（通常为 `7890`），如果你之前周边工具都绑在 `7890` 上，迁往 FlClash 反而基本不用改 Git 或浏览器扩展端口。

### 2. 从 CFW 迁往 V2RayN：从“YAML 策略组思维”切回“单节点 + 路由表思维”
- **订阅类型必须切换**：这是从 CFW 转 V2RayN 最容易踩的坑！千万别把原来 CFW 用的 Clash YAML 订阅链接直接塞进 V2RayN 的普通订阅栏里（容易解析出 0 个节点）。登录机场后台，改复制 **V2Ray / 通用 Base64 订阅链接**。
- **切忌把订阅丢进陌生公共 Subconverter 转换**：如果你手头某家小机场只给了 Clash 链接，不要随手搜个来路不明的在线“订阅转换网站”把链接贴进去转成 Base64——把带明文 Token 的订阅链接发给第三方未知服务器，等于把账号钥匙递给陌生人。优先联系机场客服获取原生通用订阅，或者干脆继续留在原生支持 YAML 的 Clash Verge Rev / FlClash 生态里。
- **原 CFW 自定义规则怎么搬进去**：V2RayN 不是靠 `prepend-rules` 文本块工作的，而是通过“设置 -> 路由设置”里的图形化规则表（`direct` / `proxy` / `block`）管理分流。把你从 CFW `Parsers` 里备份出来的内网域名（转成 `domain:corp.internal` 格式）和私网 CIDR（`10.0.0.0/8`）填进 `direct` 规则条目的域名/IP 栏即可；同时把周边工具端口改成 V2RayN 默认的 `10808`（或开启管理员权限的 Tun 模式）。完整的多核心配置与路由细节，可以直接对照[V2RayN使用教程](/articles/v2rayn-tutorial/)操作。

---

## 八、迁移后最容易踩的 8 个高频陷阱与排障手册

哪怕你每一步都照着做，Windows 复杂的网络环境还是可能在某些边角蹦出几个小状况。下面这 8 个问题是我帮人迁移 CFW 时遇到频率最高的，直接对照症状解决：

### 陷阱 1：浏览器能上网，但 Git、终端、Telegram、SwitchyOmega 全挂了
- **根因**：十有八九是 **端口变更** 导致的。CFW 默认是 `7890`，Clash Verge Rev 默认是 `7897`。
- **两种解法二选一**：
  - **省事派**：在确认旧 CFW 已完全卸载、没有任何进程占用 `7890` 后，直接打开 Clash Verge Rev“设置 -> Clash 设置 -> 端口设置”，把混合端口从 `7897` 改回 `7890`，周边所有工具零改动立刻复活；
  - **规范派**：保持 `7897` 默认端口，花两分钟把浏览器插件、Git（`git config --global http.proxy http://127.0.0.1:7897`）、PowerShell 和 Telegram 的端口统一刷成 `7897`。

### 陷阱 2：服务模式点安装没反应，或者 TUN 开关灰着打不开
- **根因**：通常是两个原因之一——要么上一步旧 CFW 的后台服务没清干净抢占了驱动，要么 Windows Defender / 第三方安全软件把 `clash-verge-service.exe` 拦截隔离了。
- **解决**：先回到第五节用 `Get-Service` 核查有没有旧服务残留；再去 Windows 安全中心的“保护历史记录”里查看是否有误报拦截，将官方校验过的 Clash Verge Rev 安装目录加入排除项，重启软件后重新点击“安装服务”。

### 陷阱 3：导入机场订阅后直接报 YAML 解析错或 `invalid field`
- **根因**：你从旧 `list.yml` 里扒出来的订阅链接，是几年前给老版 Clash 准备的旧接口，里面可能包含不规范字段，或者机场早已停用了那个旧域名。
- **解决**：登录机场官网后台，重新复制最新的 **Mihomo / Clash Meta 订阅链接**。如果直连拉取订阅超时，先检查机场是否更换了备用订阅域名，具体排障流程见[订阅更新失败排查指南](/articles/airport-subscription-failed-troubleshooting/)。

### 陷阱 4：开启 TUN 后微软商店、Xbox App、Windows 天气无法联网
- **根因**：Windows 的 UWP 应用默认运行在网络回环隔离沙盒里，无法直接访问本机代理环回接口。
- **解决**：打开 Clash Verge Rev 左侧“设置 -> 系统设置 -> **UWP 工具**”，点击打开解除回环面板，勾选需要联网的 UWP 应用（或直接点击 `Exempt All`）并点 **Save Changes** 保存，无需重启电脑即可生效。

### 陷阱 5：开了 TUN 后，公司 VPN、WSL2 或 Docker 容器断网
- **根因**：TUN 虚拟网卡接管了全局默认路由，和企业 VPN（如 Cisco AnyConnect、EasyConnect、WireGuard）或 Docker / WSL2 虚拟网桥抢路由表。
- **解决**：
  - 日常办公若必须同时挂公司 VPN，建议**关闭 TUN，只用系统代理**，终端需要走代理时按需设置环境变量；
  - 如果确实要开 TUN，在全局扩展覆写里把 `tun.strict-route` 保持为 `false`，并在 `tun.route-exclude-address` 中把公司内网段、Docker 网桥段（`172.17.0.0/16`）排除出去。

### 陷阱 6：订阅导进去了，但节点测速全是超时（`-1`）
- **根因**：Windows 系统时间误差超过 60–90 秒（TLS / VMess / Reality 握手直接拒连）、Windows 防火墙拦住了新装的 `verge-mihomo.exe`，或者节点本身已到期。
- **解决**：先右键任务栏时间 -> 调整日期和时间 -> 点击“立即同步”；再去 Windows 防火墙允许列表中确认 `verge-mihomo.exe` 在专用/公用网络下均已放行。如果依然全红，可顺着[节点连不上排查指南](/articles/airport-connection-failed-troubleshooting/)逐段定位。

### 陷阱 7：电脑重启后还是弹出旧 CFW 错误，或系统代理莫名被改成 `7890`
- **根因**：之前可能装过绿色版 CFW，在 Windows“计划任务程序（Task Scheduler）”或者启动文件夹（`Win + R` 输入 `shell:startup`）里留了隐藏启动项。
- **解决**：打开 `shell:startup` 和任务计划程序，把残留的旧版 CFW 启动触发器删掉即可。

### 陷阱 8：迁到新客户端后发现，手头这家老机场压根没有新协议
- **根因**：有些运营很多年的小作坊机场，至今只提供老旧裸协议，既不更新 Mihomo 订阅，也不维护线路入口。
- **解决**：趁这次客户端换代，顺便给你的机场体检一次。如果连基础的加密协议与稳定中转都跟不上，建议参考[机场推荐专区](/airports/)和[Clash机场推荐指南](/articles/clash-airport-recommendation-guide/)，挑选协议栈完整、原生下发 Mihomo 订阅的正规服务商。

### 附：迁移排查期必备的 4 条 PowerShell 应急自检命令

迁移后的头两天，如果偶发网页打不开或终端连不上，不用手忙脚乱重装软件，打开 PowerShell 敲这四行就能 30 秒判断出到底是客户端没起来、端口不对，还是系统代理卡死了：

```powershell
# 1. 看 Mihomo 核心进程是不是活着
Get-Process | Where-Object { $_.ProcessName -match 'mihomo|verge' }

# 2. 看本地混合端口（7897 或 7890）是否在正常监听
Test-NetConnection -ComputerName 127.0.0.1 -Port 7897

# 3. 绕过系统代理，直接拿 curl 指定本地端口测一条海外连通性
curl.exe -I --proxy http://127.0.0.1:7897 https://www.google.com

# 4. 紧急恢复本机直连（当客户端崩溃导致浏览器全断网时执行）
Set-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -Name ProxyEnable -Value 0
```

如果第 3 步能顺利返回 `200` 或 `301`，说明代理内核和机场节点本身完全健康，问题一定出在浏览器扩展、系统代理开关或某个软件的独立代理设置上，按着这个边界往下查，效率高得多。

---

## 九、迁移完成后的 10 项上线验收清单

全部配置完毕后，花两分钟把下面这 10 项从头到尾过一遍，确认全部打勾，你的 Windows 代理环境就算彻底告别历史包袱、进入现代稳态了：

- [ ] 旧版 Clash for Windows 本体、后台 Service Mode 与开机自启项均已彻底清理，无端口占用；
- [ ] 新客户端安装包来自官方 GitHub Releases 且通过 `Get-FileHash` SHA256 校验；
- [ ] 客户端内核显示为最新版 **Mihomo**，机场订阅中的所有 VLESS Reality / Hysteria2 / Trojan 节点均正常解析；
- [ ] 原先 CFW 中的 `Mixin` 与 `Parsers` 自定义规则已无损迁入“全局扩展覆写配置（Merge）”或扩展脚本，且不直接修改原始订阅文件；
- [ ] 代理模式处于 **规则（Rule）**，在“连接”日志中验证国内常用站点稳定命中 `DIRECT`，海外及 AI 站点命中预期策略组；
- [ ] 周边开发工具（Git、终端、IDE、浏览器插件、Telegram 等）的代理端口已与新客户端混合端口（`7897` 或改回的 `7890`）保持一致；
- [ ] 若使用 TUN 模式，服务模式状态为绿色正常，且已确认不影响公司内网、局域网设备访问及微软商店 UWP 应用；
- [ ] 订阅自动更新周期已设为合理的 12–24 小时，策略组测速未造成后台高频唤醒；
- [ ] 彻底关闭并退出新客户端后，检查 Windows 系统代理能自动还原归零，不会造成整机断网；
- [ ] 保留了 `cfw-backup` 备份文件夹与一份可用的新配置快照，遇到异常随时可回滚。

---

## 十、结语

**Clash for Windows** 在过去很多年里确实是 Windows 桌面端最好用的代理工具之一，但软件生态有自己的生命周期。当一个直接接管整机网络流量的核心工具早已归档停更、安全补丁归零、新协议全面掉队，且市面上充斥着借它名头投毒的仿冒包时，最理性也最省心的做法就是果断完成代际迁移。

按照上面这套“**先提取资产 -> 彻底清创旧服务 -> 官方校验安装 -> 覆写无损转换 -> 端口与分流验收**”的流程走下来，十分钟就能把你的老习惯原封不动地搬进 **Clash Verge Rev + Mihomo** 的现代生态里。迁移完成后，如果你想继续深入调优 MRS 规则集、DNS 防泄漏和策略组容差，推荐接着看[Clash Meta使用教程](/articles/clash-meta-tutorial/)，或去[新手使用指南](/guides/)查漏补缺。
