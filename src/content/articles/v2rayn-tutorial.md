---
title: "V2RayN使用教程：Windows多核心配置、订阅更新与路由分流详解"
seoTitle: "V2RayN使用教程（2026）：Windows多核心切换、机场订阅导入与自定义路由分流"
description: "详解Windows平台经典开源代理客户端V2RayN的完整配置流程，覆盖官方版本选择与校验、Xray与sing-box多核心切换、机场订阅更新、路由分流规则定制与TUN模式开启。"
category: "clients"
categoryLabel: "客户端指南"
cluster: "客户端中心"
primaryKeyword: "V2RayN机场"
keywords:
  - "V2RayN机场"
  - "V2RayN使用教程"
  - "V2RayN多核心"
  - "V2RayN订阅更新"
  - "V2RayN路由分流"
  - "Windows代理客户端"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 28
faq:
  - q: "V2RayN 和 Clash Verge Rev 应该怎么选？"
    a: "如果你手头既有机场订阅又有自建单节点，希望直观查看每条节点的协议参数、自由切换 Xray 与 sing-box 核心，并习惯手动精细调整路由规则，V2RayN 非常合适；如果你只用机场提供的完整 Clash YAML 订阅，追求开箱即用的策略组界面，Clash Verge Rev 会更省心。"
  - q: "下载 V2RayN 时应该选带 `SelfContained` 的版本还是精简版？"
    a: "绝大多数用户直接选择官方发布的 `v2rayN-windows-64-SelfContained.zip`（自带 .NET 运行时与常用核心）即可，解压即用、不易报缺少运行环境；只有确认电脑已安装对应版本的 .NET Desktop Runtime 时，才考虑体积更小的普通版。"
  - q: "V2RayN 里的“自动配置系统代理”和“开启 Tun”有什么区别？"
    a: "底部状态栏的“自动配置系统代理”只接管遵循 Windows 系统代理的应用（如主流浏览器）；“开启 Tun”则会调用 sing-box 创建虚拟网卡接管整机 TCP/UDP 流量（需要以管理员权限运行 V2RayN）。日常浏览开系统代理即可，终端、游戏或非代理感知应用再开启 Tun，且开启 Tun 时建议将系统代理改为“清除系统代理”。"
  - q: "为什么在 V2RayN 里导入了机场订阅，却提示节点无法连接或缺少核心？"
    a: "常见原因有两个：一是机场下发了 Hysteria2、TUIC 等需要 sing-box 核心支持的协议，而你的 V2RayN 未下载或未更新 sing-box 核心；二是误复制了 Clash YAML 订阅链接而不是 V2Ray / 通用 Base64 订阅链接。核对订阅格式并在“检查更新”中补齐核心即可解决。"
  - q: "V2RayN 的路由域名策略 `IPIfNonMatch` 和 `AsIs` 有什么区别，该选哪个？"
    a: "`AsIs` 只按域名规则匹配，不会主动把域名解析成 IP 去匹配 IP 规则，速度最快但可能漏掉未收录的国内小众域名；`IPIfNonMatch` 在域名规则未命中时会查询 IP 再比对国内 IP 段，更适合“绕过大陆”场景确保绝大多数国内站点直连。日常推荐 `IPIfNonMatch`，若遇到特定本地 DNS 污染则配合自定义路由与加密 DNS 使用。"
howToSteps:
  - name: "下载官方 V2RayN 发行包并完成完整性校验"
    text: "前往 V2RayN 官方 GitHub Releases 下载与系统匹配的 Windows 64 位独立运行包，用 PowerShell 核对 SHA256 后解压至纯英文无权限限制路径。"
  - name: "核对多核心类型映射并补齐 Xray 与 sing-box 核心"
    text: "在“设置 -> 核心类型设置”中确认 VLESS/VMess/Trojan 指向 Xray、Hysteria2/TUIC/WireGuard 指向 sing-box，通过“检查更新”补全最新核心与 Geo 数据库。"
  - name: "配置机场通用订阅分组并拉取节点列表"
    text: "在“订阅分组 -> 订阅分组设置”中添加机场提供的通用 Base64 订阅链接，配置自动更新周期与假节点过滤正则，拉取最新节点。"
  - name: "批量执行真连接测速并激活稳定节点"
    text: "全选节点执行“测试服务器真连接延迟（Ctrl + R）”，按延迟排序并结合地区需求敲击回车设为当前活动服务器。"
  - name: "定制路由分流规则并打通系统代理或 Tun 模式"
    text: "在底部状态栏切至“绕过大陆”路由，按需在“设置 -> 路由设置”中追加公司内网直连或 AI 强制代理规则；日常开系统代理，全应用接管则以管理员身份开启 Tun。"
  - name: "配置 PowerShell/Git 终端代理并完成上线验证"
    text: "为命令行工具配置本地端口 `10808` 快捷代理函数，通过日志窗口验证国内直连与海外分流是否精准命中。"
relatedSlugs:
  - "windows-airport-clients-guide"
  - "clash-verge-tutorial"
  - "clash-airport-recommendation-guide"
  - "clash-meta-tutorial"
  - "airport-subscription-import-tutorial"
---

在 Windows 代理客户端的演进史里，Clash 系产品经历了从 CFW 到 Clash Verge Rev 的几轮更迭，而 **V2RayN** 几乎是一棵屹立不倒的常青树。我自己主力机上常年同时留着 Clash Verge Rev 和 V2RayN：处理纯机场 YAML 策略组时用前者，但凡涉及**调试自建 VLESS Reality 节点、混搭多家机场的通用订阅、或者想一眼看清每条节点的底层传输参数和实时日志**，我第一时间双击打开的永远是 V2RayN。

它最大的魅力在于**透明和克制**。它不会把节点藏在层层嵌套的自动脚本后面，而是直接把每一条服务器的协议、地址、端口、伪装、核心引擎摆在表格里任你调度；同时，新版 V2RayN 早就跳出了早期只管 V2Ray 的局限，进化成了一套成熟的**多核心前端**——原生按协议自动分派 **Xray、sing-box、Mihomo** 等底层引擎，不管你用的是提供通用订阅的 **V2RayN机场**，还是自己搭的 VPS 落地机，都能塞进同一个界面里统一管理。

这篇文章不会停留在“点两下连上网”的表面，而是按照一名长期折腾 Windows 网络栈的工程师习惯，把 **官方版本挑选与目录避坑、Xray/sing-box 多核心分工、通用订阅与正则去噪、Geo 路由与域名策略调优、系统代理与 Tun 虚拟网卡协同、PowerShell/Git 终端打通、以及十大高频报错排查** 一次讲透。如果你还在纠结 V2RayN 和 Clash Verge Rev 到底选哪个，也可以先对比阅读[Windows机场客户端指南](/articles/windows-airport-clients-guide/)和[客户端中心](/clients/)。

---

## 一、官方版本选择、SHA256 校验与目录避坑

新版 V2RayN 已经升级为基于 .NET 跨平台架构的现代桌面客户端（同时支持 Windows、macOS、Linux），但在 GitHub Releases 页面上一下子会列出好几个名字很像的 `.zip` 压缩包，新手特别容易下错。先看懂命名规则：

| 发布包名称特征 | 包含内容 | 适合人群与避坑提示 |
| :--- | :--- | :--- |
| **`v2rayN-windows-64-SelfContained.zip`** | V2RayN 本体 + 内置 .NET 运行时 + 常用核心 | **90% 的 Windows x64 用户直接选这个**。体积稍大几十 MB，但解压就能直接双击运行，绝不会弹出“缺少 .NET Desktop Runtime”报错 |
| **`v2rayN-windows-64.zip`** | V2RayN 本体（依赖系统已装 .NET 运行时） | 仅适合电脑里已经装好对应版本 .NET 8/9 Desktop Runtime 的开发者；没装环境双击会闪退或弹窗引导下载 |
| **`v2rayN-windows-arm64-SelfContained.zip`** | ARM64 原生编译 + 内置运行时 | 搭载高通骁龙等 ARM 芯片的 Windows 笔记本专用 |
| **名称不带 Core 或精简版** | 仅前端界面，不含 `xray.exe`/`sing-box.exe` | 首次启动需要自己在“检查更新”里拉取核心，若本地直连 GitHub 不顺畅会卡在第一步，新手不建议折腾 |

### 1. 下载来源与 PowerShell 校验（守住安全底线）

搜索引擎里充斥着各种打着“V2RayN 中文官网”“极速破解内置节点版”旗号的钓鱼站，这些二次打包的压缩包往往暗藏剪贴板劫持或订阅窃取木马。**务必只从 V2RayN 官方 GitHub Releases 下载**，下完后顺手在 PowerShell 里跑一行哈希核对：

```powershell
Get-FileHash .\v2rayN-windows-64-SelfContained.zip -Algorithm SHA256
```

把终端输出的 64 位哈希字符串和发布页上核对一致，再进行解压。

### 2. 解压目录的三条铁律（90% 的“保存失败”都源于此）

V2RayN 是绿色便携式软件，不需要走传统安装向导，但**解压位置绝对不能乱放**：
1. **严禁解压到 `C:\Program Files\` 或 `C:\Program Files (x86)\`**：Windows 对这两个系统目录有严格的 UAC 写入保护，V2RayN 运行时需要实时往同级目录写入配置文件、节点缓存和核心更新包，放进去会导致改完设置一重启全丢，甚至拉不起核心。
2. **严禁直接放进带中文、空格或 OneDrive 实时同步的文件夹**：比如 `C:\Users\张三\Desktop\翻墙工具\` 或 OneDrive 桌面目录。部分底层核心和命令行参数遇到非 ASCII 路径或被 OneDrive 锁文件时，会直接报核心启动异常。
3. **严禁直接在压缩包预览窗口里双击 `v2rayN.exe`**：必须完整解压出来再运行。

最省心的做法是在非系统盘建一个纯英文固定路径，例如 **`D:\Tools\v2rayN\`**，把压缩包完整解压进去，再右键 `v2rayN.exe` 发送一个快捷方式到桌面。

### 3. 顺手认识一下目录里的三个关键子文件夹

打开解压后的目录，了解这几个文件夹能让你以后备份、换电脑和排障游刃有余：
- **`guiConfigs\`**：存放你的所有个人资产——订阅链接、节点列表、自定义路由规则、软件参数（核心配置文件为 `guiNDB.db` 等）。以后重装系统或换新电脑，只需把新版 V2RayN 解压好，再把旧的 `guiConfigs` 拷进去覆盖即可无损复原。
- **`bin\`**：存放所有底层代理内核二进制文件（`xray\xray.exe`、`sing_box\sing-box.exe`、`mihomo\mihomo.exe` 等）以及 `geosite.dat` / `geoip.dat` 规则库。
- **`binConfigs\`**：V2RayN 每次切换节点时自动生成的临时核心配置文件（`config.json`）。遇到诡异的路由或连接问题，打开这里面生成的 JSON 看一眼，一切真相大白。

> **首次启动防火墙提醒**：第一次运行 V2RayN 并激活节点时，Windows 安全中心会弹出网络访问提示，允许 `v2rayN.exe`、`xray.exe` 和 `sing-box.exe` 通过防火墙即可；如果使用第三方安全软件误报隔离了 `bin\` 目录下的官方核心，去隔离区恢复并给 `D:\Tools\v2rayN\` 加白名单。

### 4. 先别急着折腾：V2RayN 与 Clash Verge Rev 到底该怎么选？

很多 Windows 用户在装客户端前都会在这两款王牌工具之间犹豫。下面这张表是我长期在主力开发机上双开使用后的真实取舍对照，帮你一分钟拍板：

| 对比维度 | V2RayN | Clash Verge Rev |
| :--- | :--- | :--- |
| **底层内核架构** | 多核心按协议自动调度（Xray + sing-box + Mihomo） | 单一现代 Mihomo（Clash Meta）内核 |
| **最擅长的订阅格式** | 通用 Base64 / V2Ray 订阅 + 单节点分享链接 | 标准 Clash / Mihomo YAML 订阅（带完整策略组） |
| **自建节点与参数调试** | **极强**：双击节点即可可视化修改 UUID、Flow、Reality 公钥、指纹、伪装域名 | 较弱：需要手写 YAML 节点块并放进覆写文件 |
| **多地区自动测速与精细策略组** | 支持基础策略组与链式代理，图形交互偏工程师表格风 | **极强**：可视化卡片一键切换地区、正则动态过滤、MRS 二进制规则集 |
| **Tun 模式实现方式** | 需管理员权限运行 V2RayN，调用 sing-box 虚拟网卡 | 安装一次系统服务模式（Service Mode）后，普通权限即可一键开关 TUN |
| **默认本地混合端口** | `10808`（SOCKS5 + HTTP 混合） | `7897`（SOCKS5 + HTTP 混合） |

**一句话分工**：如果你买的是原生下发复杂策略组的机场，平时只想省心点点卡片自动选最快节点，去用 [Clash Verge Rev](/articles/clash-verge-tutorial/)；如果你手头既有通用订阅机场，又有好几台自己搭的 VLESS Reality 落地机，或者习惯在表格里清清楚楚地管每一条节点和每一条 Geo 路由，**V2RayN 就是你的本命工具**。另外，新版 V2RayN 已经基于跨平台 .NET 框架推出了 macOS 与 Linux 版本，如果你是多系统用户，同一套操作逻辑也能顺滑带过去。

---

## 二、多核心调度机制深度解析：Xray、sing-box 与 Mihomo 怎么配合？

很多新手用了半年 V2RayN，一直以为它底层就只有一个叫“V2Ray”的程序。其实老版 V2Ray-core 早就退居二线了，如今 V2RayN 真正强大的地方在于**“按节点协议自动分派最合适的底层核心”**。

下面这张映射表把当前主流机场和自建节点的协议与最佳核心对应关系讲得清清楚楚（各类协议的加密与抗干扰原理可延伸阅读[协议科普专栏](/protocols/)）：

| 节点协议类型 | 推荐默认核心 | 为什么选这个核心？ | 常见踩坑点 |
| :--- | :--- | :--- | :--- |
| **VLESS（含 Reality / XTLS-Vision）** | **`Xray`** | Xray 是 VLESS 与 Reality 的原生缔造者，新特性支持最快、握手稳定性与吞吐表现最扎实 | 千万别用几年前的旧版 Xray 核心，必须保持较新版本才能解析最新 Reality 参数 |
| **VMess / Trojan / Shadowsocks** | **`Xray`** 或 `sing-box` | 两者均原生完整支持；日常保持默认 `Xray` 即可，遇到新版 SS2022 特殊加密方式可切 `sing-box` | 部分极老机场的加密参数如果 Xray 报错，可单节点测试切换 `sing-box` |
| **Hysteria2（QUIC/UDP）** | **`sing-box`** | **Xray 至今原生不支持 Hysteria2**，必须交由 `sing-box` 接管 | 很多人导入机场的 Hysteria2 节点全红连不上，99% 是没下 `sing-box` 或核心映射被改乱了 |
| **TUIC v5 / WireGuard / AnyTLS** | **`sing-box`** | `sing-box` 对新一代 UDP 多路复用和三层隧道支持最统一、内存占用低 | 需要保证 `sing-box` 版本与机场服务端协议版本匹配 |
| **导入完整 Clash/Mihomo 配置文件** | **`Mihomo`** | 当你直接把一整份自定义 YAML 丢进 V2RayN 当作“自定义配置服务器”运行时，可指定 Mihomo 接管 | 普通单节点/Base64 订阅无需切 Mihomo，留给 Xray + sing-box 更轻快 |

### 1. 检查并锁定核心映射
打开顶部菜单 **设置 -> 核心类型设置**，确认右侧各协议的映射符合上表原则（默认配置通常已经非常合理，除非你明确知道自己在干什么，否则不要把所有协议一股脑全改成同一个核心）。

### 2. 在线补齐与升级核心 + Geo 规则库
点开顶部菜单 **检查更新**：
- 依次点击 **检查更新 Xray**、**检查更新 sing-box**，确认两个主力核心都已是较新稳定版；
- 顺手点击 **检查更新 Geo 文件**，把 `geosite.dat` 和 `geoip.dat` 更新到最新版本——这两个文件直接决定了“绕过大陆”分流准不准，每隔一两个月顺手点一次，能避免新上线的国内域名误走代理烧流量。

### 3. 工程师排障私藏：善用 `binConfigs\config.json` 与 `Mux` 避坑

V2RayN 还有一个让技术用户爱不释手的设计：它不是一个黑盒。每次你在主界面选中一个节点并回车启动，V2RayN 都会根据你当前的协议、路由规则和 DNS 设置，实时在程序目录的 `binConfigs\` 文件夹下生成一份完整的最终核心配置（通常是 `config.json` 或 `configPre.json`）。

遇到“明明写了直连规则怎么还是走代理”或者“某个自建节点死活握不上手”的疑难杂症时，直接用 VS Code 打开 `binConfigs\config.json`，顺着 `inbounds`、`outbounds` 和 `routing.rules` 三个数组扫一眼，你立刻就能看清到底是不是哪条内置规则排在了你的自定义规则前面，或者哪个 `realitySettings` 字段漏填了。

另外，在 **设置 -> 参数设置 -> Core 基础设置** 里有一个经常被新手误点的开关叫 **开启 Mux 多路复用**。这里给一个明确结论：**日常使用请保持关闭**！Mux 是早年为了优化老旧 VMess 协议高并发握手而生的技术；如今面对 VLESS + XTLS-Vision（本身就会拒绝与 Mux 混用）以及基于 QUIC 原生自带多路复用的 Hysteria2 / TUIC，强行开启 Mux 不仅不会提速，反而极易造成连接卡顿、断流甚至节点直接报错。同时，同页面里的 **Sniffing（流量探测）** 建议保持开启，它能在应用直接用 IP 发包时从 TLS SNI 里还原域名，大幅降低漏分流概率。

如果你手头偶尔拿到一份写得很成熟的完整 `sing-box` JSON 或 Mihomo YAML，又不想为了临时测试再装第二个客户端，新版 V2RayN 还支持通过顶部 **服务器 -> 添加自定义配置服务器** 直接导入这份完整配置，并在弹出的下拉框里指定用 `sing-box` 或 `Mihomo` 核心运行——相当于把 V2RayN 变成了一个统一的多引擎启动器。

---

## 三、机场订阅导入、正则去噪与自建节点混搭实战

V2RayN 的分组管理非常灵活，你可以把主用机场、备用机场和自己搭的 VPS 节点放在不同的标签页里互不干扰。如果你还在挑选支持多协议通用订阅的线路服务，可以先逛逛[机场推荐专区](/airports/)；像站内评测口碑靠前的[光年梯](/articles/guangnianti-review/)（优惠码 `GNT80`）、[极连云](/articles/jilianyun-review/)（优惠码 `JLY888`）、[快狸](/articles/kuaili-review/)（优惠码 `kl888`），以及[速界](/articles/sujie-review/)（优惠码 `sujie888`）、[边缘节点](/articles/bianyuan-review/)（优惠码 `xk808`）、[可信云](/articles/kexinyun-review/)（优惠码 `kxy80`）等，在用户后台通常都会同时提供通用订阅和 Clash 订阅。

### 1. 复制正确的订阅链接（别拿错格式！）
登录机场后台后，**优先复制标有“V2Ray / 通用订阅 / Shadowrocket（Base64）”字样的订阅链接**，不要把 Clash YAML 订阅链接直接贴进 V2RayN 的普通订阅栏里（Clash YAML 包含复杂的策略组嵌套，V2RayN 普通订阅解析器无法直接展开成标准单节点）。关于各平台订阅格式的差异，也可以对照[机场订阅导入通用教程](/articles/airport-subscription-import-tutorial/)。

### 2. 添加订阅分组并顺手做好“假节点过滤”
1. 点击顶部菜单 **订阅分组 -> 订阅分组设置**，点击 **添加**；
2. 逐项填写：
   - **别名**：比如“主力机场”或机场简称；
   - **可选地址（Url）**：粘贴刚才复制的通用订阅链接；
   - **启用更新**：勾选；
   - **自动更新间隔（分钟）**：建议填 `720`（12 小时）或 `1440`（24 小时），不要设成 10 分钟高频拉取；
   - **过滤（支持正则，极其好用！）**：很多机场会在订阅开头插两三条叫“剩余流量：xxx GB”“官网地址：xxx”“到期时间：2026-xx-xx”的提示型假节点，测速时老报错。你可以在“节点名称过滤”或按需配置过滤词，把无用信息项筛干净；
   - **User-Agent**：一般留空即可，若某家机场对 UA 有特定要求，按机场文档填写。
3. 保存后回到主界面，选中该分组标签页，点击顶部 **订阅分组 -> 更新当前订阅（不通过代理）**。如果当前宽带直连订阅域名超时，可以在已经有可用节点时选择 **更新当前订阅（通过代理）**。

### 3. 三种测速方式的区别：千万别动不动全选跑下载测速！
节点列表刷出来后，右键菜单里有三个长得挺像的测速按钮，新手经常点错：
- **测试服务器 Tcping（`Ctrl + P`）**：只测你本机到节点入口 IP+端口的 TCP 三次握手耗时。**优点**是极快、不耗流量；**缺点**是测不出“入口通但出口挂了”的假活节点，也测不了基于 UDP 的 Hysteria2 / TUIC。
- **测试服务器真连接延迟（`Ctrl + R`，日常最推荐！）**：V2RayN 会真正拉起核心通过节点去请求一次目标测试 URL（默认 `generate_204`）。能返回绿色数字，就代表协议加密、认证和远端出口全链路都是通的！按 `Ctrl + A` 全选后敲 `Ctrl + R` 跑一遍，点“测试结果”表头升序排列，一眼就能挑出稳当的低延迟节点。
- **测试服务器速度（`Ctrl + T`，谨慎使用！）**：会通过每个节点真实下载一段测试文件来算带宽。**千万不要按 `Ctrl + A` 对几十上百个节点同时跑下载测速**——一轮跑完轻轻松松烧掉你好几个 GB 的机场流量，还容易触发机场并发风控。只针对你精挑细选出来的两三个候选节点单独测即可。

挑好主力节点后，选中它按一下 **Enter（回车键）**，该行左侧会出现高亮标记，代表它已经成了当前的“活动服务器”。

### 4. 混搭自建 VLESS Reality 节点
如果你自己有一台纯净 IP 的海外 VPS（比如用来稳定跑 AI 或固定 IP 办公），把服务端生成的 `vless://...` 分享链接复制到剪贴板，切到 V2RayN 主界面直接按 **`Ctrl + V`** 就能瞬间导入。建议新建一个叫“自建纯净”的独立分组把它放进去，需要切纯净 IP 时点一下分组敲回车，1 秒切换，完全不和机场订阅混在一起，更新机场订阅时也绝不会被覆盖。

---

## 四、路由分流（Geo Routing）深度定制：把国内直连与海外代理调到极致

很多人刚用 V2RayN 时，只知道选个节点连上，结果发现：看 B 站卡了、微信传文件慢了、访问公司内网 OA 打不开了、甚至查一下机场后台流量哗哗往下掉。这全是因为**路由分流没配明白**。

### 1. 底部状态栏三大预置路由速查
在 V2RayN 主界面最底部的状态栏，可以看到 **路由（Routing）** 下拉菜单，默认提供三套方案：

| 预置路由名称 | 分流逻辑 | 适用场景与注意 |
| :--- | :--- | :--- |
| **绕过大陆（Bypass Mainland）** | 局域网 + 国内域名 + 国内 IP 全部直连（`direct`），其余海外流量走代理（`proxy`） | **95% 用户的日常默认首选**。兼顾国内访问速度和海外无障碍 |
| **全局（Global）** | 除局域网私有地址外，几乎所有流量全部走代理节点 | 仅适合临时排查“是不是分流规则误伤导致某个海外网站打不开”，或者测试节点原生解锁情况；平时千万别一直开着，否则国内视频和网盘全在烧你机场流量 |
| **黑名单（Blacklist）** | 只有命中被墙/海外常见名单的流量才走代理，其余默认直连 | 适合机场流量极其紧张、只逛几个固定海外大站的用户；缺点是遇到冷门海外小站或新 AI 工具容易漏分流打不开 |

### 2. 资深玩家必懂：`domainStrategy`（域名策略）该选哪一个？
打开 **设置 -> 路由设置**，上方有一个不起眼但极其关键的下拉框叫 **域名策略（domainStrategy）**，有三个选项：
- **`AsIs`**：只根据域名字符串匹配规则，完全不触发本地 DNS 解析去比对 IP 规则。优点是延迟最低、最省资源；缺点是如果遇到一个没被 `geosite:cn` 收录的国内小众站点（比如某个地方政务网或小厂内网域名），它会因为没命中域名规则而直接落到代理组里绕一圈。
- **`IPIfNonMatch`（推荐日常主力）**：先拿域名匹配规则；如果域名规则全都没命中，内核再去查一次这个域名对应的 IP，拿 IP 去比对 `geoip:cn` 和 `geoip:private`。国内小众站点和局域网服务几乎 100% 都能准确直连。
- **`IPOnDemand`**：只要规则列表里出现任何 IP 规则，就立刻强制解析域名再去比对。会显著增加不必要的解析开销，一般不推荐。

### 3. 规则语法速查与四类高频定制实战
点击 **设置 -> 路由设置**，选中 **绕过大陆** 并点击 **编辑**（或者右键“复制一份”改名叫 `我的精细分流`，这样以后更新规则库不怕丢），就能看到一排按**从上到下顺序匹配**的规则条目。

写自定义规则前，记住这六种最常用的前缀语法：
- `domain:example.com`：匹配 `example.com` 及其所有子域名（如 `api.example.com`），日常最常用；
- `full:www.example.com`：只精确匹配这一个完整域名；
- `keyword:openai`：域名中包含该关键词就命中（慎用，容易误杀）；
- `geosite:cn` / `geosite:private` / `geosite:category-ads-all`：调用内置地理域名库；
- `geoip:cn` / `geoip:private` / `192.168.0.0/16`：IP 段匹配；
- `process:qbittorrent.exe`：按 Windows 进程名精准匹配（**注：需在 sing-box 核心或开启 Tun 模式下生效最稳**）。

下面直接给你四个真实办公和开发场景的现成写法，点 **添加规则** 把对应项填进去，并用右侧的“上移”按钮放到合适优先级即可：

1. **场景一：公司内网域名与办公网段置顶直连（放到第 1 位）**
   - `outboundTag`（出站标签）：选 **`direct`**
   - `domain`（域名）：`domain:corp.internal,domain:oa.company.com,geosite:private`
   - `ip`（IP）：`geoip:private,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16`
   - 效果：无论你挂着哪国节点，访问公司 GitLab、内网盘、路由器管理页和 NAS 永远秒开不绕路。

2. **场景二：AI 服务与开发平台强制走代理（放到国内直连规则之前）**
   - `outboundTag`：选 **`proxy`**
   - `domain`：`domain:openai.com,domain:chatgpt.com,domain:oaistatic.com,domain:anthropic.com,domain:claude.ai,domain:github.com,domain:githubusercontent.com`
   - 效果：防止某些套了国内可直连 CDN 的海外开发或 AI 资源走偏，保证会话出口一致。

3. **场景三：广告与追踪域名静音拦截（可选）**
   - `outboundTag`：选 **`block`**
   - `domain`：`geosite:category-ads-all`
   - 效果：直接丢弃常见广告追踪请求（如果发现某个国内 App 开屏或正常业务被误拦，删掉或禁用这条规则即可）。

4. **场景四：国内大流量软件与 BT 下载强制直连**
   - 如果你开启了 Tun 模式，平时开着 qBittorrent、迅雷或 Steam 国区下载，记得把对应下载进程加进 `direct` 规则（或把 Steam 下载服务器域名放进直连），不然挂一晚上 100GB 游戏直接把机场月流量清零。

改完规则点确定保存后，**切回主界面对着当前活动节点重新敲一下回车**（重载核心），新规则就会立刻生效。

### 4. DNS 简明防泄漏设置与 Geo 规则库升级思路
在 **设置 -> DNS 设置** 中，新版 V2RayN 已经内置了比较合理的国内/海外分离 DNS 模板。日常使用只需留意三点：
- 保持“开启自定义 DNS”处于合理默认或指定国内 DoH（如 `https://dns.alidns.com/dns-query`、`https://doh.pub/dns-query`）解析 `geosite:cn`，海外解析交由 `https://dns.cloudflare.com/dns-query` 或远端节点处理，防止把海外域名明文发给本地宽带运营商 DNS；
- 如果你本地宽带没有稳定的 IPv6 环境，或者机场节点不支持 IPv6 出口，在“设置 -> 参数设置 -> Core 基础设置”中关闭不必要的 IPv6 优先解析，能少掉很多莫名其妙的网页白屏等待时间；
- 对于分流精度要求极高的用户（比如既想精准剥离国内大厂的海外接口，又想把 Apple、Microsoft、Steam 下载流量拆得明明白白），可以在“设置 -> 参数设置 -> v2rayN 设置”的 **自定义 Geo 文件来源** 中选用社区长期维护的增强版 `geosite.dat` / `geoip.dat` 源（务必核实来自知名开源仓库，切忌随便填陌生链接），更新后就能在路由规则里使用更细粒度的标签（如 `geosite:apple-cn`、`geosite:google`、`geosite:openai` 等）。

### 5. 怎么验证你的路由分流真的生效了？
规则写完别凭感觉，花 30 秒用下面两个动作实地验收：
1. **盯紧主界面底部信息窗口**：在“设置 -> 参数设置 -> Core 基础设置”里将日志级别临时切为 `info`，然后依次在浏览器打开一个国内网站（如 B 站或淘宝）和一个海外网站（如 GitHub 或 Google）。你会看到日志里清晰打印出每一条连接的出站去向——国内域名后方应明确标注 `[direct]`，海外域名后方应明确标注 `[proxy]`。
2. **排查 DNS 泄漏**：在规则模式下访问常见的 DNS Leak Test 测试页，确认解析海外测试域名的 DNS 服务器归属于当前节点地区或 Cloudflare/Google，而没有出现本地宽带运营商的国内 DNS IP。验证完毕后再把日志级别调回 `warning`，减少后台磁盘刷写。

---

## 五、系统代理、Tun 模式与开发者终端代理全打通

节点和分流都配好了，接下来决定“电脑里哪些软件的流量要送进 V2RayN”。在底部状态栏，V2RayN 提供了两套互相配合的接管机制。

### 1. 系统代理模式（日常浏览器办公首选）
把底部状态栏的 **系统代理** 下拉菜单切到 **自动配置系统代理**：
- 此时任务栏右下角的 V2RayN 图标会变成**红色**（未开系统代理时通常是蓝色），表示已经自动写入 Windows 系统代理；
- 盯着底部状态栏最右侧，你会看到类似 `http:10808` 的端口提示——新版 V2RayN 默认开放的是 **`10808` 混合入站端口**（同时兼容 SOCKS5 和 HTTP 协议，非常省事）；
- Chrome、Edge、Firefox（设为使用系统代理）、大多数 Electron 桌面应用都会立刻生效，且**零虚拟网卡冲突、几乎零额外 CPU 开销**。

### 2. 开发者必配：PowerShell、Git、Python 与 Node.js 终端代理
开了系统代理后，Windows 下的 PowerShell、CMD、Git Bash、curl、pip、npm 往往还是不走代理，拉个 GitHub 仓库或安装 Python 依赖依然慢如蜗牛。

如果你不想为了敲两条命令就去开全局 Tun，最优雅的做法是把一对快捷开关函数写进你的 PowerShell 配置文件（`$PROFILE`）里。打开 PowerShell 执行：

```powershell
# 如果配置文件不存在则先创建
if (!(Test-Path -Path $PROFILE)) { New-Item -ItemType File -Path $PROFILE -Force }
notepad $PROFILE
```

在打开的记事本里贴入下面这段函数（假设 V2RayN 本地混合端口为 `10808`，如你改过端口请对应替换）：

```powershell
function proxy {
    $env:HTTP_PROXY  = "http://127.0.0.1:10808"
    $env:HTTPS_PROXY = "http://127.0.0.1:10808"
    $env:ALL_PROXY   = "socks5://127.0.0.1:10808"
    $env:NO_PROXY    = "localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"
    Write-Host "V2RayN terminal proxy ON -> 127.0.0.1:10808" -ForegroundColor Green
}

function unproxy {
    Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY, Env:NO_PROXY -ErrorAction SilentlyContinue
    Write-Host "V2RayN terminal proxy OFF" -ForegroundColor Yellow
}
```

保存后重启 PowerShell，以后需要拉代码或装包时敲一下 `proxy`，用完敲一下 `unproxy`，测试连通性直接用 `curl.exe -I https://www.google.com`（注意在 Windows PowerShell 5.1 里加 `.exe` 调用真正的 curl，别用成内置别名）。

如果只想让 Git 单独走 V2RayN 端口，也可以执行：
```powershell
git config --global http.proxy http://127.0.0.1:10808
git config --global https.proxy http://127.0.0.1:10808
# 需要取消时执行：
# git config --global --unset http.proxy
# git config --global --unset https.proxy
```

### 3. 不能开 Tun 也不想改系统代理？高频软件“局部定点代理”清单

在不少企业办公电脑上，IT 策略会限制安装虚拟网卡（开不了 Tun），甚至锁死 Windows 系统代理，或者你希望只有开发工具和特定浏览器走海外节点，其余国产办公软件纹丝不动。此时只需把 V2RayN 的系统代理保持为 **清除系统代理**（只让本地 `127.0.0.1:10808` 安静监听），然后给需要的软件单独指过去：

- **Chrome / Edge 浏览器（ZeroOmega / SwitchyOmega 扩展）**：新建情景模式，协议选 `HTTP` 或 `SOCKS5`，服务器 `127.0.0.1`，端口 `10808`。配合自动切换规则，就能做到“只有海外标签页走 V2RayN，公司 OA 和国内网银完全直连”。
- **VS Code / Cursor 等编辑器**：打开设置搜索 `http.proxy`，填入 `http://127.0.0.1:10808`，并将 `http.proxySupport` 设为 `on` 或 `override`，插件市场下载和 AI 补全接口立刻丝滑。
- **Telegram Desktop**：打开设置 -> 高级 -> 连接类型 -> 使用自定义代理 -> 添加代理，选 `SOCKS5`，主机 `127.0.0.1`，端口 `10808`，无需用户名密码即可秒连。
- **Python（`pip` / `uv`）与 Node.js（`npm` / `pnpm`）**：在 PowerShell 里执行上面配好的 `proxy` 函数后，这些包管理器都会自动继承 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量，不用单独去改各自的配置文件；用完输入 `unproxy` 立刻恢复国内镜像源直连。

### 4. Tun 模式深度指南（全应用、游戏与终端无感接管）
有些软件根本不认系统代理，也不认环境变量（比如部分桌面游戏、特定 IDE 插件、命令行工具、或者需要完整 UDP 转发的应用）。这时候就轮到 **Tun 模式** 出场了。

V2RayN 的 Tun 模式底层是通过调用 **`sing-box`** 创建一块系统级虚拟网卡来接管整机流量，开启时记住下面四个实操铁律：

1. **必须具备管理员权限**：先退出当前 V2RayN，右键 `v2rayN.exe` 选择 **以管理员身份运行**；如果你打算长期开机用 Tun，可以在“设置 -> 参数设置 -> v2rayN 设置”里同时勾选“开机启动”和“以管理员身份运行”（部分系统会通过计划任务实现静默提权）。
2. **开启 Tun 后，务必将系统代理切回“清除系统代理”**：这是新手最容易踩的坑！既开 Tun 又开系统代理，浏览器流量会先走 HTTP 代理再被虚拟网卡绕一圈，极易触发环路卡死或网页间歇性打不开。**记住：日常二选一，开 Tun 就清系统代理，关 Tun 再开自动系统代理**。
3. **调优 Tun 参数避开 VPN / WSL2 冲突**：进入 **设置 -> 参数设置 -> Tun 模式设置**：
   - **协议栈（Stack）**：Windows 11 上推荐 `mixed` 或 `gvisor`（`system` 吞吐高但偶尔和特定防火墙冲突，`gvisor` 兼容性最稳，`mixed` 兼顾两者）；
   - **MTU**：保持默认 `9000` 即可，如果遇到某些网页能打开但图片/大文件传到一半卡死，试着降到 `1500` 或 `1420` 避免分片丢包；
   - **严格路由（Strict Route）**：如果你电脑上同时装着公司 VPN、Docker Desktop 或 WSL2，**建议关闭 Strict Route**，否则容易把本地容器网桥和企业内网路由直接掐断。
4. **解除微软商店 UWP 应用回环隔离**：如果开启 Tun 或系统代理后发现微软商店（Microsoft Store）、Xbox App、Windows 终端里的部分 UWP 组件连不上网，直接点顶部菜单 **设置 -> 启用/配置 UWP**，在弹出的小工具里勾选对应应用（或全选）并点击 **Save Changes** 即可立刻恢复。

> **多客户端共存底线**：不少技术用户电脑上同时装着 V2RayN 和 Clash Verge Rev（或 FlClash），平时互相备用完全没问题，但**切忌把两款软件的系统代理或 Tun 模式同时打开**。两块虚拟网卡同时往 Windows 路由表里抢默认网关，或者两个软件互相改写注册表里的代理端口，最终结果一定是整机断网或疯狂丢包。切换软件时，养成“先在旧软件里关 Tun、清系统代理并彻底退出，再启动另一款”的肌肉记忆，就能永远保持网络栈清爽。

---

## 六、进阶实用功能：策略组合、局域网共享与无损迁移

用顺手之后，V2RayN 里还有三个特别省心的进阶能力，平时不显山露水，关键时刻能省掉不少麻烦。

### 1. 用“策略组”与“链式代理”实现故障转移和纯净 IP 双跳
很多用户以为“自动切节点”和“链式代理”是 Clash 独有的能力，其实新版 V2RayN 早就原生补齐了这两项高阶能力：
- **故障转移与最低延迟策略组**：在顶部 **服务器 -> 添加策略组**（支持 `leastPing` 最低延迟、`leastLoad` 负载均衡、`fallback` 故障转移等）里，可以把你挑出来的 3–5 个稳定节点编成一个虚拟组合节点。对于经常开远程会议、挂 SSH 或者刷 AI 对话的人来说，把 3 个同地区稳定节点编进一个 `fallback` 策略组当活动服务器，平时锁定第一位不乱跳 IP，只有主节点真断了才自动切到第二位，体验非常稳。
- **链式代理（前置机场中转 + 落地纯净节点）**：如果你自己买了一台纯净家宽或原生静态 IP VPS 用来跑高风控 AI / 跨境后台，但国内宽带直连它晚高峰丢包严重，可以点顶部 **服务器 -> 添加链式代理**。把机场的高速香港或新加坡中转节点排在第一位（前置跳板），把你的纯净落地节点排在第二位（最终出口），保存后回车激活这个链式节点。这样流量路径就变成了 `本机 -> 机场高速专线中转 -> 你的纯净落地机 -> 目标网站`，既吃到了机场专线的低延迟和稳吞吐，对外呈现的又完全是你独享的干净 IP。如果你还不确定自己是否需要额外自建落地，可以先看看[原生IP与家宽IP机场区别](/articles/native-vs-residential-ip/)做个评估。

### 2. Windows 11 下的 WSL2 怎么无缝复用 V2RayN？
不少 Windows 开发者日常代码都在 WSL2（Ubuntu / Debian 子系统）里跑，如果为了拉 Git 仓库或 `apt update` 又去 WSL2 里单独装一套代理内核，维护起来非常分裂。其实在 Windows 11 22H2 及以上版本中，只需要在宿主机目录 `%UserProfile%\.wslconfig` 里写入两行：

```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
```

在 PowerShell 里执行 `wsl --shutdown` 重启子系统后，WSL2 就会进入**镜像网络模式**并自动同步 Windows 宿主机的代理配置——你在 Windows 上开了 V2RayN 的系统代理或 Tun 模式，WSL2 终端里的 `curl`、`git`、`docker`、`pip` 立刻就能顺畅走上同一套规则分流，完全不需要折腾旧版 NAT 模式下每次重启都要手动查宿主机 IP 的麻烦脚本。

### 3. 局域网共享代理：让手机、平板或游戏机借用电脑节点
有时候手边的 Nintendo Switch、测试机或者不方便装客户端的平板需要临时过一下海外网络，可以直接让它们借用电脑上已经跑起来的 V2RayN：
1. 打开 **设置 -> 参数设置 -> v2rayN 设置**，勾选 **允许来自局域网的连接**，记下底部显示的局域网端口（通常在默认端口基础上有固定偏移或复用混合端口，可在参数设置“本地监听端口”页面一目了然看到）；
2. 在 PowerShell 里运行 `ipconfig` 记下电脑当前的局域网 IPv4 地址（例如 `192.168.1.105`）；
3. 确认 Windows 防火墙对专用网络放行了 `v2rayN.exe` 及核心端口；
4. 在手机/游戏机的 Wi-Fi 详情里把代理设为“手动”，填上电脑的局域网 IP 和对应 HTTP 端口即可。

> **安全边界提醒**：在家里路由器下用完没问题，但如果你的笔记本带去了咖啡馆、机场候机厅或公司公共 Wi-Fi，**务必把“允许来自局域网的连接”关掉**，防止同一网段的陌生设备扫描并蹭走你的机场流量。

### 4. 一分钟无损换机备份
只要你的 V2RayN 是按第一节建议装在 `D:\Tools\v2rayN\` 里的，换电脑或重装系统前，直接把 `guiConfigs\` 文件夹打包加密存进 U 盘或私有加密盘（切勿把带明文订阅链接的数据库传到公开网盘）。新电脑解压官方最新 V2RayN 后，把 `guiConfigs\` 放回去，所有分组、自定义路由规则、自建节点一秒复活。

---

## 七、V2RayN 高频故障实战排障手册

遇到连不上网的时候，先别急着重装软件或骂机场。V2RayN 主界面下半部分有一个实时**信息日志窗口**——排障的第一步永远是盯着那块日志看。你可以在“设置 -> 参数设置 -> Core 基础设置”里临时把日志级别调到 `info` 或 `debug`，看清每一条请求到底走了 `direct`、`proxy` 还是报错被拒。

下面这 10 个是我帮人排查 V2RayN 时遇到频率最高的问题，直接对症下药：

| 故障现象 | 高概率根因 | 工程师实操解法 |
| :--- | :--- | :--- |
| **1. 双击 `v2rayN.exe` 无反应或瞬间闪退** | 下载了非 `SelfContained` 精简包且系统缺少对应 .NET Desktop Runtime，或被杀软静默拦截 | 改下 `SelfContained` 独立完整包；检查 Windows 安全中心隔离区 |
| **2. 更新订阅报错或拉出 0 个节点** | 复制成了 Clash YAML 链接而非通用 Base64 链接，或者订阅域名被本地宽带阻断 | 回机场后台改复制“V2Ray / 通用订阅”；参考[订阅更新失败排查](/articles/airport-subscription-failed-troubleshooting/)尝试备用订阅域名 |
| **3. 全组真连接测速全是 `-1`（超时）** | Windows 系统时间误差超过 1 分钟、防火墙拦截了 `xray.exe`/`sing-box.exe`、或机场套餐已过期 | 右键任务栏时钟 -> 调整日期和时间 -> 立即同步；检查防火墙放行列表；核实机场剩余流量 |
| **4. 选中 Hysteria2 / TUIC 节点日志报不支持或无法启动** | 未安装 `sing-box` 核心、核心版本太旧，或核心映射里误指向了 `Xray` | 点“检查更新 -> 更新 sing-box”；进入“设置 -> 核心类型设置”确认 Hysteria2/TUIC 指向 `sing-box` |
| **5. 开启 Tun 后全机断网或网页极慢** | 没有以管理员身份运行、同时开着“自动配置系统代理”导致双重代理，或 `Strict Route` 与公司 VPN/WSL2 冲突 | 右键管理员重启 V2RayN；系统代理切回“清除系统代理”；关闭 `Strict Route` 并将 MTU 试调为 `1500` |
| **6. 退出 V2RayN 后 Chrome/Edge 打不开任何网页** | 异常关机或强杀进程导致 Windows 系统代理残留指向 `127.0.0.1:10808` | 重新打开 V2RayN 将系统代理切回“清除系统代理”，或在 Windows“设置 -> 网络和 Internet -> 代理”手动关闭代理服务器 |
| **7. 启动核心报错 `bind: address already in use`** | `10808` 端口被残留的僵尸 `xray.exe` 进程或其他代理软件占用 | 打开任务管理器结束残留的 `xray`/`sing-box` 进程；或在 V2RayN 参数设置里更换本地监听端口（如 `10818`） |
| **8. 看国内视频很卡或机场流量掉得飞快** | 底部路由误选成了“全局（Global）”，或者 `geosite.dat`/`geoip.dat` 几年没更新 | 底部路由切回“绕过大陆”；点“检查更新 -> 更新 Geo 文件” |
| **9. 浏览器能上外网，但 PowerShell / Git / pip 超时** | 命令行工具不读 Windows 系统代理 | 按第五节在 `$PROFILE` 配置 `proxy` 快捷函数注入 `10808` 端口，或改用管理员权限开启 Tun 模式 |
| **10. 只有个别节点能通，其余节点全红** | 机场局部入口波动或本地宽带晚高峰对 UDP 协议限速（QoS） | 在 TCP 协议（VLESS Reality / Trojan）与 UDP 协议（Hysteria2）节点之间切换对照；详细排障流程见[节点连不上排查指南](/articles/airport-connection-failed-troubleshooting/) |

### 进阶排障心法：30 秒看懂 V2RayN 底部日志里的四类关键报错

很多人一遇到打不开网页就反复重启软件，其实 V2RayN 下半截的实时日志窗口早就把原因写得明明白白。临时在“设置 -> 参数设置 -> Core 基础设置”里把日志级别切成 `info` 后，盯住下面四类高频关键词就行：

1. **看见 `accepted tcp:example.com:443 [proxy -> direct]`**：说明这条连接已经被你当前的路由规则分流到了 `direct`（直连）。如果你原本想让它走代理却打不开，说明它命中了 `geosite:cn` 或没进黑名单，直接把该域名补进 `proxy` 规则里即可。
2. **看见 `failed to handler mux client connection` 或 `unexpected EOF`**：往往是因为不小心打开了 `Mux` 多路复用，或者本地网络与中转入口之间出现了瞬时重置。先确认关闭了 Mux，再切换另一条同地区节点对照。
3. **看见 `x509: certificate has expired` 或 `tls: handshake failure`**：先核对 Windows 系统时钟有没有偏差超过一分钟；如果时钟准确，说明机场该节点的 TLS 证书过期或 Reality 公钥参数已变更，点一次“更新当前订阅”即可拉回最新参数。
4. **看见 `context deadline exceeded` 或 `i/o timeout`**：代表请求发出去石沉大海。优先检查本机防火墙是否拦了核心，或者当前宽带是否对 Hysteria2/TUIC 的 UDP 流量做了严厉限速，切回 TCP 类的 VLESS Reality / Trojan 节点往往立竿见影。

排障结束后，记得把日志级别调回 `warning`，既干净又省磁盘 IO。

---

## 八、上线前 8 项验收清单

全部配置就绪后，花一分钟对照下面这 8 条打一遍勾，确认每一环都没有隐性隐患：

- [ ] 安装包来自官方 GitHub Releases 且通过 `Get-FileHash` SHA256 校验，解压在纯英文非系统目录（如 `D:\Tools\v2rayN\`）；
- [ ] `Xray`、`sing-box` 核心与 `geosite.dat`、`geoip.dat` 规则库均已更新至较新稳定版，协议与核心映射准确无误；
- [ ] 机场采用通用 Base64 订阅并开启了 `720`/`1440` 分钟自动更新，假节点已清理或忽略；
- [ ] 通过真连接测速（`Ctrl + R`）选出稳定低延迟节点并回车激活，信息日志无红色报错；
- [ ] 底部路由设为“绕过大陆”，域名策略为 `IPIfNonMatch`，公司内网与私网 IP 段已置顶直连；
- [ ] 清晰区分了“系统代理”与“Tun 模式”（开 Tun 时已清除系统代理，避免双重代理）；
- [ ] PowerShell 终端代理函数（`10808`）或 Tun 模式实测 `curl.exe -I https://www.google.com` 返回正常状态码；
- [ ] 公共网络环境下“允许来自局域网的连接”保持关闭，且退出 V2RayN 后 Windows 系统代理能干净恢复直连。

---

## 九、结语

**V2RayN** 之所以在 Windows 生态里十几年如一日地受技术用户喜爱，靠的不是花哨的皮肤，而是把**多核心调度、透明节点参数、可控 Geo 路由与轻量便携架构**做到了极高的工程完成度。只要守住官方校验与纯英文目录两条底线，把 Xray 和 sing-box 的分工理顺、把 `绕过大陆` 和自定义内网直连配干净，无论是配合主流 **V2RayN机场** 还是管理自己的纯净落地机，它都能安安静静地在托盘里稳定跑上好几年。

如果你平时更习惯开箱即用的自动测速策略组界面，或者想对比 Mihomo 的 MRS 规则集体验，可以接着阅读[Clash Verge使用教程](/articles/clash-verge-tutorial/)与[Clash Meta使用教程](/articles/clash-meta-tutorial/)，也可以返回[新手使用指南](/guides/)查阅全平台配置路线图。
