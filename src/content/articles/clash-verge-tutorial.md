---
title: "Clash Verge使用教程：Mihomo内核安装、订阅导入与TUN模式配置"
seoTitle: "Clash Verge Rev使用教程（2026）：Mihomo内核配置、订阅导入与TUN模式详解"
description: "手把手教你安装与配置Clash Verge Rev（Mihomo内核），涵盖官方GitHub下载与SHA256校验、Windows/macOS/Linux避坑、机场订阅导入与策略组心法、服务模式与TUN虚拟网卡、无损扩展覆写（Merge）与DNS/Sniffer调优、WebDAV备份及完整排障决策树。"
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
  - "Clash Verge覆写"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 26
faq:
  - q: "Clash Verge 和 Clash Verge Rev 是什么关系？应该下载哪一个？"
    a: "原版 Clash Verge 已于早期停止维护，Clash Verge Rev 是开源社区接力维护的活跃延续分支，采用 Rust + Tauri 架构，默认集成最新 Mihomo（Clash Meta）内核并持续修复安全与跨平台兼容问题。无论新老用户，现在都应该直接从官方仓库下载 Clash Verge Rev。"
  - q: "开启 Clash Verge Rev 的 TUN 模式为什么提示需要安装服务模式（Service Mode）？"
    a: "在操作系统中创建虚拟网卡并修改系统路由表属于高权限操作。在 Windows 上安装服务模式后，后台系统服务会统一承接权限调用，这样你既不需要每次右键“以管理员身份启动”软件，也不会因为 UAC 提权拦截导致开机自启失效，随时可以一键无感开关 TUN 模式。"
  - q: "导入机场订阅后，如何给公司内网或某个特定网站强制直连/走指定节点，且更新订阅不被覆盖？"
    a: "千万不要直接右键编辑订阅源文件（下次自动更新会把修改全清掉）。正确做法是在“订阅”页找到“全局扩展覆写配置（Merge）”，或右键单个订阅选择“编辑扩展覆写”，在 YAML 里用 prepend-rules 把自定义的 DOMAIN-SUFFIX 或 IP-CIDR 规则置顶保存即可。"
  - q: "Clash Verge Rev 默认混合端口是多少？为什么我的浏览器插件连不上？"
    a: "Clash Verge Rev 默认混合端口（Mixed Port）通常为 7897，而老版 Clash for Windows 默认是 7890。如果你以前在 Chrome/Edge 里装过 SwitchyOmega 等代理扩展并写死了 7890 端口，换用 Clash Verge Rev 后就会直接连不上网。把浏览器扩展改为“系统代理”模式，或把扩展端口改成 7897 即可解决。"
  - q: "在 Clash Verge Rev 里导入订阅后，为什么点击“代理”页面却一片空白或依然用着旧节点？"
    a: "最常见的原因有两个：第一，导入订阅卡片后忘了鼠标左键单击卡片激活它（高亮带主题色边框才算生效）；第二，机场下发的 YAML 或你自己写的全局扩展覆写里存在缩进错误（混用了 Tab 键）或引用了不存在的策略组名称，导致 Mihomo 内核重载失败并回退。打开左侧“日志”页就能直接看到具体报错行号。"
howToSteps:
  - name: "从官方 GitHub Releases 下载并校验 Clash Verge Rev"
    text: "前往 Clash Verge Rev 官方仓库 Releases 页面，按操作系统和 CPU 架构下载对应安装包，在终端执行 SHA256 哈希比对确认文件未被篡改。"
  - name: "完成首次初始化与 Mihomo 内核及端口核对"
    text: "切换简体中文界面，在“设置 -> Clash 内核”确认启用 Mihomo 稳定版，并检查默认混合端口（7897）是否与本机其他软件或 Hyper-V 保留端口冲突。"
  - name: "导入机场 Mihomo 订阅、激活卡片并配置规则模式"
    text: "在“订阅”页粘贴机场提供的 Clash / Mihomo 订阅链接完成下载，点击激活该订阅卡片并设置 12–24 小时自动更新，随后在“代理”页保持规则（Rule）模式并合理分配业务策略组。"
  - name: "按需启用系统代理或安装服务模式开启 TUN 虚拟网卡"
    text: "日常网页浏览直接打开“系统代理”；需要终端、Git、Docker、WSL2 或游戏走分流时，先安装绿色盾牌“服务模式”，再开启“TUN 模式”并关闭系统代理。"
  - name: "配置无损扩展覆写（Merge）并验证国内外分流"
    text: "在全局扩展覆写中补全私有网段直连、公司内网域名与 Fake-IP 跳过列表，打开“连接”面板验证国内直连命中 DIRECT、海外请求命中预期分组。"
relatedSlugs:
  - "clash-meta-tutorial"
  - "windows-airport-clients-guide"
  - "clash-airport-recommendation-guide"
  - "clash-for-windows-legacy-compatibility"
  - "airport-subscription-import-tutorial"
---

自从原版 Clash 内核和老牌客户端 Clash for Windows 归档停更后，桌面端几乎无缝完成了代际交接：**Clash Verge Rev** 凭借极轻量的 Rust + Tauri 架构、原生内置 **Mihomo（Clash Meta）** 内核、直观的策略组面板以及极其好用的无损扩展覆写系统，成了目前搭配各类 **Clash Verge机场** 订阅最省心的全平台主力客户端。

不过，“好用”不代表“零踩坑”。在帮大量新手和开发者排查 Clash Verge Rev 故障的过程中，我发现大家卡住的地方高度集中在那么几个坎上：搜索引擎点进山寨钓鱼站下错安装包、装完打开发现界面纯白、导入订阅忘了点激活卡片、服务模式（Service Mode）装不上导致 TUN 开关点一下就弹回、直接手改订阅源文件结果第二天更新全丢，或者开了 Fake-IP 后 Windows 任务栏右下角老显示“无 Internet”小地球。

这篇教程直接按真实上线顺序，从**官方下载与 SHA256 校验 → 初始化内核与端口 → 机场订阅导入与策略组心法 → 系统代理与服务模式 TUN 深潜 → 扩展覆写（Merge）与 DNS/Sniffer 实战模板 → 双订阅容灾与 WebDAV 备份 → 高频排障决策树**，一步一步带你把 Clash Verge Rev 配到长期免维护的状态。如果你想先横向对比其他桌面软件，可以同步翻阅 [Windows机场客户端指南](/articles/windows-airport-clients-guide/) 和 [客户端中心](/clients/)。

---

## 一、官方下载、SHA256 校验与三大系统安装避坑

装代理软件的第一条铁律不是看界面好不好看，而是**守住供应链安全底线**。Clash Verge Rev 爆火之后，搜索引擎广告位里冒出了大量仿冒“Clash Verge 中文官网”“高速下载器”的钓鱼站点，它们会把真软件重新打包，暗中塞进剪贴板劫持木马（专门替换钱包地址）或浏览器 Cookie 窃取程序。**请永远只通过 Clash Verge Rev 的官方 GitHub Releases 页面下载安装包。**

### 1. 各平台与 CPU 架构安装包对照表

| 操作系统 | 对应 CPU 架构 | 官方推荐安装包文件名特征 | 安装与使用要点 |
| :--- | :--- | :--- | :--- |
| **Windows 10 / 11** | Intel / AMD 64位（最常见） | `x64-setup.exe` | 标准安装版，最方便注册后台服务模式与开机自启；安装路径务必用**纯英文无空格路径** |
| **Windows 10 / 11** | ARM64（骁龙笔记本） | `arm64-setup.exe` | 专为高通骁龙 Surface / Copilot+ PC 原生编译 |
| **Windows 便携使用** | x64 便携免安装 | `x64_portable.zip` | 适合公用电脑或 U 盘随身带，全部数据留在解压目录内，不写入系统 `AppData` |
| **macOS** | Apple Silicon（M1–M4 芯片） | `aarch64.dmg` | 原生 ARM 版本，能耗与流畅度远胜转译版，切勿错下 `x64` |
| **macOS** | 老款 Intel 芯片 | `x64.dmg` | 仅限 2020 年及更早的 Intel Mac 机型 |
| **Linux 桌面** | x86_64 / arm64 | `.deb` / `.rpm` / `.AppImage` | Debian/Ubuntu 系选 `.deb`，Fedora/Arch 系按包管理选对应包，通用桌面选 `.AppImage` |

### 2. 花三秒钟核对 SHA256 哈希值
安装包下载到本地后，先别急着双击。打开终端与官方 Release 页面公布的 `sha256` 校验值逐段核对：

- **Windows（PowerShell）**：
  ```powershell
  Get-FileHash .\Clash.Verge_x64-setup.exe -Algorithm SHA256
  ```
- **macOS / Linux（终端）**：
  ```bash
  shasum -a 256 Clash.Verge_aarch64.dmg
  ```

确认输出的 64 位哈希值与发布页完全一致后再执行安装。

### 3. 三大系统安装阶段最容易撞上的“拦路虎”
- **Windows 启动后白屏（什么按钮都看不到）**：Clash Verge Rev 基于 Tauri 框架，依赖系统自带的 **Microsoft Edge WebView2 Runtime** 渲染界面。如果你用的是精简版 Windows 10、LTSC 或老旧 Ghost 系统，系统里可能缺这个组件。直接去微软官网下载安装一个“WebView2 常青独立安装程序”，重启 Clash Verge Rev 立刻恢复正常。
- **Windows 安装路径含中文导致服务模式报错**：如果自定义安装路径里带了中文目录（比如 `D:\软件\梯子\`），后期安装 TUN 所需的 Windows 系统服务时极易注册失败。强烈建议保持默认路径，或安装到类似 `D:\Tools\ClashVerge\` 的纯英文目录。
- **macOS 提示“已损坏，无法打开，应移到废纸篓”**：开源软件通常未购买苹果商业开发者公证签名，macOS Gatekeeper 会默认给下载的应用打上隔离标记。把应用拖进 `应用程序` 文件夹后，打开终端执行一行命令解除隔离属性即可正常启动：
  ```bash
  sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
  ```
- **从旧版 Clash for Windows 迁移前先打扫战场**：如果你电脑里以前装过停更的老版 Clash for Windows，**务必先在旧软件里关掉 System Proxy、关掉 TUN 并卸载它的 Service Mode，再彻底卸载旧软件并重启电脑**，然后再装 Clash Verge Rev，防止旧服务和旧虚拟网卡残留跟新内核抢路由（完整迁移清单见 [Clash for Windows历史版本与兼容指南](/articles/clash-for-windows-legacy-compatibility/)）。

---

## 二、首次启动初始化：Mihomo 内核、混合端口与基础设置

软件装好第一次打开，先别急着把订阅链接塞进去，花一分钟把下面四项基础底座调好，后面能省掉无数莫名其妙的排障时间。

1. **切换界面语言与外观**：点击左侧菜单栏最下方的 **设置（Settings）** -> **界面设置（Verge Setting）**，把语言切为 **简体中文**，顺手可以打开“开机自启”与“静默启动（启动时自动缩小到右下角系统托盘）”。
   > **Windows 避坑提醒**：千万不要手动去右键软件快捷方式勾选“以管理员身份运行”！Windows 出于安全策略会静默拦截需要 UAC 提权的开机自启程序，勾选之后开机自启反而会失效。需要高权限开 TUN 时，老老实实走第四节的“服务模式”就行。
2. **核对 Mihomo 内核版本**：在 **设置 -> Clash 内核（Clash Core）** 中，确认当前选中运行的是 **Mihomo**（部分早期版本显示为 Clash Meta）。界面里通常还提供 `Mihomo Alpha` 测试版内核切换，**普通日常用户建议稳稳停留在 Mihomo 稳定版即可**，没必要为了尝鲜测试版去承受偶发崩溃风险。只有当你的机场用上了极其前沿的新协议而稳定版暂未收录时，再临时切 Alpha 测试。
3. **记住并核对混合端口（Mixed Port）**：在 **设置 -> Clash 设置 -> 端口设置** 里可以看到默认的混合端口，Clash Verge Rev 通常默认为 **`7897`**（HTTP 和 SOCKS5 协议共用这一个端口）。
   - 如果你的 Windows 电脑装了 **WSL2 或 Docker Desktop（开启了 Hyper-V）**，Windows 每次更新重启后可能会把 `7890`–`7899` 这段端口划进系统保留区，导致内核启动报权限拒绝。建议开发机顺手把混合端口改到一个冷门高位端口（比如 **`17897`** 或 **`27897`**），一劳永逸避开端口冲突。
4. **保持“允许局域网连接（Allow LAN）”默认关闭**：除非你明确需要在家里安全 Wi-Fi 下给 Switch、PS5 或手机共享电脑代理，否则这项开关务必保持关闭，让端口只监听本机 `127.0.0.1`。带笔记本去咖啡厅或酒店连公共 Wi-Fi 时，更要确认它处于关闭状态。

### 哪些设置项值得改，哪些开关新手千万别乱动？
Clash Verge Rev 的设置页选项不少，新手很容易出于好奇把一堆开关全点亮，结果反而把自己搞断网。记住下面这份“红绿灯清单”：
- **放心调整项（绿灯）**：把 **默认测速链接（Test URL）** 设为 `https://www.gstatic.com/generate_204` 或 `https://cp.cloudflare.com/generate_204`（轻量 204 无内容返回，测速快且准）；把 **切换节点时自动中断旧连接** 打开，防止旧长连接赖在失效节点上不走；根据习惯开启 **开机自启** 和 **静默启动**。
- **谨慎触碰项（红灯）**：第一，**随机端口（Random Port）** 千万别随便开——开了之后每次重启客户端混合端口都会变，你在 Git、Docker、Telegram 或浏览器里写死的 `7897` 代理端口全都会失效；第二，**IPv6 开关** 除非你确认自己的机场落地节点全线原生支持 IPv6，否则建议保持关闭，防止网页首屏陷入双栈等待黑洞；第三，**外部控制器（External Controller）** 保持默认监听 `127.0.0.1` 即可，切勿在未设高强度 `secret` 密码的情况下改成 `0.0.0.0` 暴露到局域网甚至公网。

---

## 三、导入机场订阅、定时更新与策略组实战心法

底座稳了，现在开始导入订阅。如果你还没想好搭配哪家服务商，可以先阅读 [Clash机场推荐指南](/articles/clash-airport-recommendation-guide/) 和 [机场品牌库](/airports/) 了解各家线路架构与订阅工程化水平。按梯子精选的综合推荐梯队，如果你希望在 Clash Verge Rev 里实现原生 Mihomo 订阅导入即用、策略组分层清晰，可以重点关注 **光年梯**（[光年梯评测](/articles/guangnianti-review/)，优惠码 `GNT80`）、**极连云**（[极连云评测](/articles/jilianyun-review/)，优惠码 `JLY888`）、**快狸**（[快狸评测](/articles/kuaili-review/)，优惠码 `kl888`）和 **速界**（[速界评测](/articles/sujie-review/)，优惠码 `sujie888`）这类主力中转/专线生态服务；如果你偏好在 Mihomo 里折腾多协议节点（如 VLESS Reality、Hysteria2）或准备第二套独立备用订阅做容灾，也可以把 **边缘节点**（[边缘节点评测](/articles/bianyuan-review/)，优惠码 `xk808`）与 **可信云**（[可信云评测](/articles/kexinyun-review/)，优惠码 `kxy80`）纳入评估。

### 1. 复制正确的订阅链接并导入激活
1. 登录你的机场后台面板，寻找订阅导出区域。如果面板同时提供了“通用订阅”“旧版 Clash 订阅”和 **“Clash Meta / Mihomo 订阅”**，**一律优先复制 Mihomo / Clash Meta 专用链接**。
2. 切回 Clash Verge Rev，点击左侧菜单的 **订阅（Profiles）**。
3. 将链接粘贴到页面顶部的“配置文件链接”输入框，点击右侧的 **导入（Import）**。
4. 稍等几秒，下方就会生成一张新的订阅卡片，上面通常会直观展示套餐名称、已用流量/总流量进度条以及剩余到期天数。
5. **新手最常漏的一步：用鼠标左键单击一下这张新卡片，让它高亮显示主题色边框！** 光点导入不点卡片，客户端并不会自动切换过去激活它，很多人以为“怎么代理页面还是空的”，其实只是忘了点这一秒钟的激活。

### 2. 配置定时自动更新与防超时拉取
机场的入口域名、落地节点 IP 和分流规则随时可能扩容调整，手动隔三差五点更新太麻烦。右键刚才激活的订阅卡片 -> **编辑信息（Edit Info）**：
- **更新间隔（分钟）**：推荐填入 **`720`**（每 12 小时）或 **`1440`**（每 24 小时）。千万不要设成 10 分钟或 30 分钟，过于频繁拉取很容易触发机场防火墙限流，导致更新返回 `429` 或 `403`。
- **更新代理选项**：如果机场的默认订阅域名在你的本地宽带直连经常超时，可以在拥有可用节点后勾选 **使用代理更新（With Proxy）**；首次导入就直连超时的话，回机场后台切换他们提供的“国内直连备用订阅域名”再试（更多导入故障见 [机场订阅导入教程](/articles/airport-subscription-import-tutorial/) 与 [机场订阅失败排查指南](/articles/airport-subscription-failed-troubleshooting/)）。
- **什么时候应该重置订阅链接？** 如果你某次不小心把包含完整 URL 的截图发到了群里，或者发现面板里的已用流量在自己没上网时莫名其妙暴涨，第一时间登录机场后台点击“重置订阅链接（Reset Subscription Token）”。旧链接会立刻失效，随后回到 Clash Verge Rev 右键该订阅卡片 -> 编辑信息，把新生成的链接替换进去并重新更新即可，所有个人全局扩展覆写规则都会原样保留。

### 3. 运行模式与策略组（Proxy Groups）的正确打开方式
点击左侧的 **代理（Proxies）** 页面，顶部会看到三个核心模式开关：
- **规则（Rule）**：**99% 日常场景的唯一推荐模式**。国内网站、网银、局域网走 `DIRECT` 直连，海外网站和特定业务按订阅内置规则自动分流。
- **全局（Global）**：所有流量不分青红皂白全塞进同一个海外节点。除了排查某条分流规则是不是漏写了之外，日常千万别开——开着全局访问国内视频、云盘和网银既慢又浪费套餐流量，还可能触发国内 App 异地风控。
- **直连（Direct）**：所有流量直接走本地宽带出站，相当于临时旁路代理。

在规则模式下，展开下方的各个策略组选节点时，记住三条老手血泪经验：
1. **把“自动测速”和“风控业务”严格分开**：日常网页浏览的主入口组（如 `节点选择` / `Proxy`）可以选 `自动选择（url-test）` 或 `故障转移（fallback）`，省心省力；但 **AI 服务（ChatGPT / Claude / Gemini）、海外流媒体（Netflix / Disney+）以及 PayPal/海外银行** 对应的策略组，**务必手动钉死在一个延迟稳定、IP 干净的目标地区节点（比如日本、新加坡或美国原生节点）**！千万别让自动测速每隔几分钟就帮你跨国家切 IP，否则极易触发 Cloudflare 无限验证甚至账号风控。
2. **警惕自动测速组里混进“高倍率节点”**：点开 `自动选择` 组扫一眼里面的节点列表，如果机场把 `3x`、`5x` 倍率的顶配专线也混在自动优选池里，一旦它延迟比 `1x` 普通节点低了几毫秒，你的日常 4K 视频和大文件下载就会全跑去高倍率节点，流量瞬间蒸发。发现这种情况直接手动切回 `1x` 节点，或用覆写过滤掉高倍率节点。
3. **看懂测速按钮的真实含义**：点击每个策略组右上角的“测速/闪电”图标，Clash Verge Rev 发起的是 **HTTP URL-Test**（完整走完代理握手并访问测试 URL 返回 204 状态码的耗时），比普通 Ping 真实得多。绿色数字表示低延迟连通，黄色表示偏高，红色 `Timeout` 说明该节点当前不可达或超时。

### 4. 学会看“连接（Connections）”面板：三分钟体检与切换节点立刻生效的秘诀
很多新手装完 Clash Verge Rev，一辈子只点过“订阅”和“代理”两个菜单，却忽略了左侧最实用的两个诊断窗口：**连接（Connections）** 和 **规则（Rules）**。

刚导入订阅并开启代理后，强烈建议点开 **连接（Connections）** 实时面板做一次直观体检：
- **一眼揪出“偷跑流量”的大户**：表格里每一行都清楚写着目标域名/IP（`Host`）、命中的分流规则（`Rule`）、最终走的出口链路（`Chains`）、发起请求的本机程序名（`Process`）以及实时上传下载流量。打开国内常用网站（比如 B站、百度、淘宝）或 Steam 下载，观察对应的 `Chains` 列是不是稳稳显示 **`DIRECT`**；如果发现 Steam 下载或网盘同步居然走去了香港/美国节点，立刻记下域名或进程名，按第五节的方法加进直连覆写，省得一夜之间把整月套餐流量吸干。
- **切完节点觉得“没生效”？记得点一下“断开全部连接”**：这是一个极其经典的细节。像 YouTube 正在缓冲的视频流、Telegram 后台长连接、ChatGPT 对话页的 WebSocket，在你在“代理”页把节点从日本切到新加坡之后，**已经建立好的旧 TCP 长连接并不会自动断掉重连**，它们还会死死挂在原来的旧节点上直到超时！养成习惯：每次手动切换主力节点或修改完覆写规则后，顺手去“连接”面板点一下右上角的 **关闭所有连接（Close All）**，或者在“设置 -> Clash 设置”里开启“切换节点时自动中断旧连接”，新节点就会毫秒级接管所有正在跑的网页和应用。

---

## 四、系统代理 vs 服务模式（Service Mode）与 TUN 虚拟网卡深度配置

选好节点之后，必须打开流量接管开关，电脑里的软件才会把请求交给 Mihomo 处理。Clash Verge Rev 提供两种接管姿势，用错场景就会出现“浏览器能开、终端不通”或者“开了之后企业 VPN 断网”。

### 1. 方式一：系统代理（System Proxy）——日常纯浏览网页首选
进入左侧 **设置 -> 系统设置**，直接把 **系统代理（System Proxy）** 开关拨到开启。
- **接管范围**：Chrome、Edge、Firefox（需在浏览器网络设置里勾选“使用系统代理设置”）、Telegram（读取系统代理时）等主流桌面应用。
- **核心优势**：零管理员权限要求，不碰底层虚拟网卡和系统路由表，和游戏加速器、公司 VPN 冲突概率最低。
- **两个隐藏坑点**：
  1. **浏览器扩展冲突**：如果你以前在 Chrome/Edge 装过 SwitchyOmega、ZeroOmega 或某些免费浏览器代理插件，插件优先级往往高于系统代理！如果插件里还锁着老版 Clash 的 `7890` 端口，新客户端开着 `7897` 照样打不开网页。立刻把扩展切回“系统代理”模式或直接卸载。
  2. **绕过列表（Bypass）**：点开“系统代理”旁边的设置图标，可以看到默认绕过的本地网段（`localhost;127.*;10.*;192.168.*`）。如果你有公司内部固定域名（例如 `*.corp.local`），可以直接追加在这里，让浏览器直连内网不经代理转发。

### 2. 方式二：安装服务模式 + 开启 TUN 模式——开发者与全应用终极接管
只要你的需求超出了浏览器——比如要让 **PowerShell、CMD、Git、Python pip、npm、Docker Desktop、WSL2、微软商店（UWP）、Discord 语音、Steam 或各种不认系统代理的桌面软件** 统统吃上精准规则分流，就必须启用 **TUN 模式**。

按下面四步一次配稳：
1. **安装系统服务模式（Service Mode）**：在 **设置 -> 系统设置** 里找到 **服务模式**，点击右侧的设置图标，在弹出的窗口中点击 **安装（Install）**。系统弹出 Windows UAC 确认框（或 macOS 管理员密码框）时点击允许。等待几秒钟，看到服务模式旁边的小盾牌图标变成**绿色**，说明后台高权限服务已经注册成功。
2. **开启 TUN 模式开关**：回到系统设置，直接拨开 **TUN 模式（Tun Mode）** 开关。此时核心会自动创建虚拟网卡并接管整机三层 TCP/UDP 流量。
3. **调好 TUN 内部关键参数**：点击“TUN 模式”旁边的齿轮设置图标，核对以下四项推荐配置：
   - **堆栈（Stack）**：Windows 强烈推荐 **`gVisor`** 或 **`Mixed`**（在 Windows 防火墙与各类安全软件环境下兼容性最稳）；macOS 与 Linux 推荐 **`System`** 或 **`Mixed`**（吞吐性能最高）。
   - **严格路由（Strict Route）**：**务必保持开启**。在 Windows 10/11 上，它能有效压制系统自带的多网卡并发 DNS 抢跑（SMHNR），防止海外域名偷偷泄露给物理网卡的本地运营商 DNS。
   - **自动设置全局 DNS / DNS 劫持**：保持默认开启（`any:53`），让内核完整接管 DNS 分流。
   - **排除网段（Route Exclude Address）**：如果你连公司内网或者本地有特殊虚拟机网段不想进虚拟网卡，可以直接把对应 CIDR 填进排除列表。
4. **顺手关掉“系统代理”开关**：开启 TUN 模式后，虚拟网卡已经兜住了包括浏览器在内的整机流量。**建议把上面的“系统代理”关掉**，避免浏览器流量先走一遍本机 7897 HTTP 代理再进内核，平白多一层转发开销。

### 3. 不开 TUN 时，怎么单独解决微软商店（UWP）和终端命令行？
有些办公电脑装了严格的企业 VPN（如 Cisco AnyConnect / EasyConnect）或游戏加速器，不能同时开 Clash Verge Rev 的 TUN 虚拟网卡（两张全流量虚拟网卡会抢默认路由导致断网）。这种情况下，保持“只开系统代理”，配合两招就能搞定绝大多数边缘需求：
- **微软商店 / Xbox 等 UWP 应用**：在 Clash Verge Rev 左侧 **设置 -> 系统设置** 最下方找到 **UWP 解除回环代理（Open UWP Tool）**，勾选需要联网的商店应用点击保存，即可解除 Windows 对 `127.0.0.1` 的回环封锁。
- **PowerShell 临时终端代理**：在当前 PowerShell 窗口敲两行命令，只让当前终端吃代理，关掉窗口自动恢复干净：
  ```powershell
  $env:HTTP_PROXY="http://127.0.0.1:7897"
  $env:HTTPS_PROXY="http://127.0.0.1:7897"
  ```

### 4. macOS 与 Linux 平台配置 TUN 与系统代理的专属细节
Clash Verge Rev 是真正的全平台客户端，但在 macOS 和 Linux 上开启代理时，有几处和 Windows 截然不同的系统细节值得提前打好预防针：
- **macOS 避开 iCloud 专用代理冲突**：如果你订阅了 Apple iCloud+ 并在系统设置里开启了 **iCloud 专用代理（Private Relay）**，Safari 浏览器的流量会被苹果自己的中继加密接管，导致 Clash Verge Rev 的分流规则对 Safari 部分失效甚至网页打不开。日常使用 Clash Verge Rev 时，建议在 macOS“系统设置 -> Apple 账户 -> iCloud -> 专用代理”中将其关闭，或者在 Wi-Fi 详情里关闭“限制 IP 地址跟踪”。另外，macOS 上安装服务模式开启 TUN 后，堆栈优先选 **`System`** 或 **`Mixed`**，性能与续航表现最均衡（更多苹果桌面技巧见 [Mac机场客户端指南](/articles/mac-airport-clients-guide/)）。
- **Linux 桌面开启 TUN 的权限与托盘提示**：在 Ubuntu、Fedora 或 Arch Linux 上，若直接运行 `.AppImage` 开启 TUN，系统往往会因为普通用户无权创建 `tun` 设备而弹回开关。最稳妥的姿势是优先安装官方 `.deb` 或 `.rpm` 包，按客户端提示安装 systemd 后台服务模式；若偏好纯绿色方式，也可以用 `sudo setcap cap_net_admin,cap_net_bind_service=+ep` 给内核二进制文件单独授予网络管理能力，从而在不提权运行 GUI 界面的前提下丝滑开 TUN（详见 [Linux机场客户端指南](/articles/linux-airport-clients-guide/)）。

---

## 五、进阶核心：用“扩展覆写（Merge）”无损定制规则、DNS 与 Sniffer

用熟 Clash Verge Rev 后，你很快会产生个性化需求：想把公司内网域名设为直连、想把某个冷门海外科研站点指定走美国节点、想修补 Windows 任务栏右下角老冒出来的“无 Internet”小地球图标、或者想关掉 IPv6 解析解决双栈宽带网页首屏卡顿。

**千万记住一条铁律：绝不要直接右键订阅卡片点“编辑文件”去手改原始 YAML！** 只要下次定时自动更新订阅触发，机场新拉下来的文件会把你手改的内容一字不剩地全部覆盖清空。

Clash Verge Rev 提供了极其优雅的解决方案：**扩展覆写配置（Merge）**。它分为两个层级：
- **全局扩展覆写配置（Global Merge）**：位于“订阅”页最底部（或右键菜单），对**所有**导入的机场订阅统统生效，最适合放通用的内网直连规则、DNS 避坑项和域名嗅探（Sniffer）；
- **单订阅扩展覆写**：右键某一张特定订阅卡片选择“编辑扩展覆写”，只针对该机场生效，最适合引用该机场特有的策略组名称（比如给某家机场的特定分组加分流规则）。

### 一份可直接抄作业的全局扩展覆写（Merge）实战模板

点击左侧 **订阅** -> 找到 **全局扩展覆写配置（Merge）** -> 右键点击 **编辑文件**，将下面这份经过长期实战打磨的 YAML 模板按需修改后粘贴保存（注意 YAML 缩进严格使用**两个空格**，严禁按 `Tab` 键）：

```yaml
# 1. 置顶自定义分流规则（优先级最高，绝不被订阅更新覆盖）
prepend-rules:
  # 公司内网域名与常见私有局域网网段强制直连（务必带 no-resolve 防止拖慢海外域名解析）
  - DOMAIN-SUFFIX,internal.company.com,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 拦截 Chrome/Edge 的 QUIC (UDP 443) 强制降级为极稳的 TCP HTTP/2（仅在遇到 YouTube 频繁转圈卡顿时取消下方注释）
  # - AND,((NETWORK,UDP),(DST-PORT,443)),REJECT

# 2. DNS 避坑调优：关闭易卡顿的 IPv6 解析，补齐 Fake-IP 跳过列表
dns:
  ipv6: false
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    # 解决 Windows 开启 Fake-IP 后任务栏右下角显示“无 Internet”小地球图标
    - "dns.msftncsi.com"
    - "www.msftconnecttest.com"
    - "msftconnecttest.com"
    - "msftncsi.com"
    # 放行系统对时与常见联机 STUN 服务
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"
    - "+.stun.*.*.*"

# 3. 开启 Mihomo 域名嗅探（Sniffer），防止直连 IP 绕过域名分流规则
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
```

保存后，点击订阅页右上角的刷新或重载内核即可生效。如果你想给某个高风控 AI 账号或海外金融服务套一层自己独享的干净住宅落地 IP，还可以在单订阅覆写里把落地节点通过 `dialer-proxy: "你的前置策略组名"` 串起来实现链式代理（更深入的 Mihomo 规则集与链式玩法详见 [Clash Meta使用教程](/articles/clash-meta-tutorial/)）。

### 规则优先级铁律与 `PROCESS-NAME` 按软件精准分流
写扩展覆写时，新手最常犯的两个逻辑错都跟“规则顺序”和“进程名”有关：
1. **牢记自上而下匹配，始终优先用 `prepend-rules` 而不是 `append-rules`**：Mihomo 执行分流规则是严格从第一行往下逐条核对的，**一旦命中第一条匹配的规则就立刻执行并停止往下看**。机场自带的规则列表末尾通常有一条兜底的 `MATCH,节点选择`（所有前面没命中的流量全归这里管）。如果你把自定义规则错写进了 `append-rules`（追加到文件末尾），那它就排在了 `MATCH` 后面，永远不可能被执行到！所以个人定制规则几乎一律用 **`prepend-rules`** 置顶。
2. **用 `PROCESS-NAME` 让指定桌面软件直连或走固定节点**：比如你想让某款国产网盘客户端或游戏下载器强制直连不烧机场流量，或者想让某个海外开发客户端单独走美国组，可以直接在 `prepend-rules` 里写：
   ```yaml
   prepend-rules:
     - PROCESS-NAME,BaiduNetdisk.exe,DIRECT
     - PROCESS-NAME,git-remote-https.exe,节点选择
   ```
   **实战小技巧**：Windows 下很多软件真正联网的是后台子进程而不是主程序名（比如 Git 推送 HTTPS 走的是 `git-remote-https.exe` 而不是 `git.exe`）。写规则前，先让该软件发起一次联网请求，再去 Clash Verge Rev 左侧的 **连接（Connections）** 面板点开对应记录，直接复制里面显示的真实 `Process` 名称（含 `.exe` 后缀），百分百一次命中。需要注意的是，`PROCESS-NAME` 仅对本机程序有效，局域网其他设备通过 `Allow LAN` 过来的流量看不到远端进程名。

### 进阶实战：用 `dialer-proxy` 给高风控业务挂接独享落地 + 运行配置体检
很多重度使用 ChatGPT、Claude 或跨境电商店铺后台的用户，手里除了主力机场订阅，还会单独租一个便宜干净的海外静态住宅 SOCKS5 或独享家宽节点。在 Clash Verge Rev 里，你完全不用另装软件，直接在**单个订阅的右键“编辑扩展覆写”**里，用 Mihomo 原生的 `dialer-proxy` 字段就能把“机场高速过境 + 独享干净落地”优雅串成一条链式代理：

```yaml
# 单订阅扩展覆写：在机场订阅之上追加独享落地节点（请将前置名称改为你订阅里真实的策略组名）
prepend-proxies:
  - name: "US-Clean-Landing"
    type: socks5
    server: 192.0.2.88
    port: 1080
    username: "your-user"
    password: "your-password"
    udp: true
    dialer-proxy: "节点选择"

prepend-rules:
  - DOMAIN-SUFFIX,openai.com,US-Clean-Landing
  - DOMAIN-SUFFIX,claude.ai,US-Clean-Landing
```

改完复杂覆写后，怎么确认 Mihomo 最终合并出来的配置到底长什么样、有没有写漏缩进？**善用 Clash Verge Rev 内置的“运行配置（Runtime Config）”预览功能**：在“订阅”页右键当前激活的订阅卡片 -> 选择 **查看运行配置**（或页面右上角预览图标）。那里展示的是“机场原始订阅 + 全局扩展覆写 + 单订阅覆写”全部合并后的最终真实 YAML。每次写完规则不生效，先点开运行配置搜一下你加的那条域名，一眼就能看出它是不是被排在了 `MATCH` 后面、或者字段名拼写错了。

### 公司内网精准 DNS 分流（`nameserver-policy`）与 `rule-providers` 空规则排坑
很多工程师在公司电脑上装完 Clash Verge Rev、开了服务模式和 TUN 之后，外网 GitHub 和文档飞快，结果公司内部的 GitLab（如 `git.corp.local`）、内网 OA 或者局域网 NAS 域名却全部提示“找不到服务器 IP”。这并不是直连规则写错了，而是**内网域名只能由公司内网 DNS 服务器解析**——开启 TUN 接管 DNS 后，这些查询被送去了公网的 `223.5.5.5` 或 `1.1.1.1`，公网自然查不到你公司的私有记录。

解决办法就是在全局扩展覆写的 `dns` 块里补上两行 `nameserver-policy`，同时把公司内网后缀放进 `fake-ip-filter`：

```yaml
dns:
  nameserver-policy:
    "+.corp.local": "system"
    "+.yourcompany.internal": "10.0.0.53"
  fake-ip-filter:
    - "*.corp.local"
    - "*.yourcompany.internal"
```

此外，如果你发现某天在“规则（Rule）”模式下访问国内网站突然全部绕去了海外节点，除了检查有没有误切“全局”，一定要点开左侧的 **规则（Rules）** -> **规则提供者（Rule Providers）** 页面看一眼：如果里面那些国内直连规则集（如 `cn.mrs`、`direct.yaml`）后面的规则条数显示为 `0`，或者更新时间一直停留在失败状态，就说明机场配置里写的远程规则集下载地址（通常是 GitHub Raw 链接）在首次拉取时超时了！点一下旁边的单个“更新”按钮（此时借由当前已连通的代理拉下来），规则条数恢复正常后，国内直连就会瞬间提速。

> **安全边界提醒**：Clash Verge Rev 同时也支持更强大的 `JavaScript 扩展脚本（Script）`。除非你自己看得懂每一行 JS 代码，否则**绝不要直接复制网上论坛或聊天群里来路不明的陌生 JS 覆写脚本**——恶意 JS 脚本拥有修改全部节点和路由的权限，轻则劫持流量、重则窃取隐私。普通用户用上面这种纯静态 YAML Merge 覆写已经完全够用且安全可控。

---

## 六、多订阅容灾、WebDAV 跨设备同步与安全升级习惯

把单台电脑配顺之后，再养成下面三个工程化小习惯，换电脑、重装系统或者碰到上游线路波动时都能从容应对：

1. **双订阅一键热备容灾**：不要把工作和学习全部押宝在单一订阅上。你可以在“订阅”页同时导入一家主力中转/专线机场和一家按量不限时流量包的备用机场。平时激活主力卡片，哪天主力入口临时维护或抽风，点一下备用卡片一秒无缝切换，视频会议和代码提交不断线。
2. **用 WebDAV 同步个人覆写与配置（守住隐私红线）**：在 **设置 -> 备份设置（WebDAV）** 中，你可以填入坚果云或自家 NAS（Nextcloud/Alist）的 WebDAV 地址和**独立应用专用密码**，把你辛辛苦苦调好的全局覆写和配置一键备份到云端，办公室电脑和家里电脑几秒钟就能同步一致。**严禁把本地配置目录直接推到公开 GitHub 仓库或公共网盘**，里面存着你明文的订阅链接和节点密钥，暴露即被盗刷。
3. **平滑升级客户端的标准动作**：看到 Clash Verge Rev 发布新版安全更新时，按“**关闭系统代理与 TUN 模式 → 托盘右键彻底退出软件 → 下载官方新版并核对 SHA256 → 直接覆盖安装**”四步操作，所有订阅和覆写都会原封不动保留下来。若大版本更新了服务模式组件，按界面提示重新点一次“重新安装服务模式”即可。
4. **善用全局快捷键提效**：在 **设置 -> Verge 设置 -> 快捷键设置** 里，可以给“切换系统代理”“切换 TUN 模式”“切换规则/全局模式”绑定顺手的组合键（例如 `Ctrl+Alt+P`）。平时连公司内网或者临时测试直连网页，敲一下快捷键一秒切换，不用每次都去托盘里翻菜单。
5. **找准配置目录与“改坏了怎么救”**：万一某天不小心把全局扩展覆写写坏了导致客户端启动即崩溃、连界面都进不去，千万别慌着重装系统！Clash Verge Rev 的本地数据全存在固定目录里：
   - **Windows**：`%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`
   - **macOS**：`~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`
   - **Linux**：`~/.local/share/io.github.clash-verge-rev.clash-verge-rev`
   先彻底退出进程，直接打开对应目录里的 `profiles` 文件夹，把刚改坏的 `Merge.yaml` 临时重命名或移到桌面，重新启动 Clash Verge Rev 立刻就能恢复进入界面，所有原有机场订阅链接毫发无损。
6. **关于 GeoData（GeoIP / GeoSite）更新的务实建议**：在 Clash Verge Rev 的设置里能看到更新 GeoData 的按钮。如果你的机场订阅已经采用了现代 Mihomo 的远程 `rule-providers`（特别是 `.mrs` 二进制规则集），日常分流其实几乎不再依赖笨重的本地全量 Geo 数据库，不需要动不动手动点更新；只有当你的老订阅里依然大量使用了 `GEOIP,CN,DIRECT` 或 `GEOSITE,cn,DIRECT` 规则时，才建议隔一两个月在连着代理的状态下点一次“更新 GeoData”，防止旧 IP 段过期把新分配的国内宽带 IP 误判为海外地址。如果更新 GeoData 时老提示下载超时，检查一下当前是不是还没打开代理，或者把 GeoData 更新源换成国内镜像加速地址。

---

## 七、Clash Verge Rev 高频翻车排障决策树

真遇到软件闹脾气时，别盲目重装系统或来回乱点按钮。打开左侧的 **日志（Logs）** 和 **连接（Connections）** 两个排查神器，顺着下面这棵决策树往下摸，绝大多数故障三分钟就能水落石出：

```text
[症状：Clash Verge Rev 异常 / 连不上网 / 规则错乱]
   │
   ├── 1. 打开软件直接白屏、闪退或 macOS 提示文件已损坏
   │      ├─ Windows 白屏 → 系统缺少 WebView2 Runtime，去微软官网补装常青版 WebView2。
   │      ├─ macOS 报“已损坏” → 终端执行 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"`。
   │      └─ 启动即崩溃 → 检查是否刚改坏了全局扩展覆写；打开配置目录临时移走 Merge 文件再重启定位。
   │
   ├── 2. 订阅导入失败 / 报 `invalid yaml` / 代理页空白
   │      ├─ 订阅卡片导入后未激活 → 左键单击卡片使其高亮带边框。
   │      ├─ 导入超时或报 403/404 → 在浏览器测试订阅链接；域名被拦截就去机场换备用域名，Token 失效就重新复制。
   │      ├─ 报 `yaml: line xxx` 语法错 → 临时禁用“全局扩展覆写”交叉验证（检查是否混用了 Tab 缩进或引用了不存在的策略组名）。
   │      └─ 找不到 VLESS Reality / Hysteria2 节点 → 确认“设置 -> Clash 内核”已选 Mihomo，且未经过老旧第三方在线转换器。
   │
   ├── 3. 服务模式装不上，或 TUN 模式开关一点就自动弹回关闭
   │      ├─ 检查安装路径 → Windows 路径含中文或特殊字符会导致服务注册失败，换纯英文路径重装。
   │      ├─ 检查杀毒软件拦截 → 确认 Windows Defender 或第三方安全软件未隔离 `clash-verge-service.exe` 或 `wintun.dll`。
   │      ├─ 检查旧版残留 → 管理员 PowerShell 运行 `Get-Service | Select-String clash`，卸载清理旧版 CFW 残留服务后重启。
   │      └─ 核心启动报端口权限拒绝 → 疑似 Hyper-V 保留了 7897 端口，去“端口设置”改为 `17897` 或 `27897`。
   │
   ├── 4. 节点测速全绿，但浏览器打不开海外网页，或国内网站卡成幻灯片
   │      ├─ 打开“连接”页看有没有流量进来：
   │      │    ├─ 毫无连接记录 → 忘了开“系统代理”或“TUN 模式”；或者 Chrome/Edge 里的 SwitchyOmega 锁死了旧端口 7890。
   │      │    └─ 有连接记录，但国内网站全走代理 → 顶部误切成了“全局（Global）”，切回“规则（Rule）”；
   │      │         → 若已在规则模式，查看日志是否提示 `rule-providers` 下载超时导致国内规则集为空。
   │      ├─ Chrome/Edge 开了内置“使用安全 DNS（DoH）” → 进浏览器安全设置关闭它，交由 Mihomo 统一分流解析。
   │      └─ 仅系统时间错乱（双系统 Windows 常见差 8 小时） → 在系统日期时间里点击“立即同步”。
   │
   └── 5. 退出客户端后整机断网 / 开 TUN 后企业 VPN 失联 / 任务栏小地球
          ├─ 退出后整机断网 → 客户端非正常崩溃遗留了系统代理，进“Windows 设置 -> 网络和 Internet -> 代理”手动关闭。
          ├─ 开 TUN 后公司 VPN 或加速器断流 → 两条虚拟网卡抢默认路由！连企业 VPN 时关掉 TUN，改用浏览器扩展走本地混合端口。
          └─ 任务栏右下角显示“无 Internet”小地球 → 按第五节 Merge 模板把 `dns.msftncsi.com` 等域名加入 `fake-ip-filter`。
```

如果经过以上排查依然遇到大面积节点全红超时，可以继续查阅站内的 [机场连接失败排查指南](/articles/airport-connection-failed-troubleshooting/)，配合 PowerShell 的 `curl.exe -I -x http://127.0.0.1:7897 https://www.google.com` 快速切分是本地浏览器问题还是上游节点链路问题。需要向机场客服提交工单时，先把左侧 **日志（Logs）** 级别临时调成 `Info` 或 `Debug`，复现一次打不开网页的动作，截取带有 `error` 或 `timeout` 关键词的那几行发过去，比只说一句“连不上了”排查效率高十倍；截图前记得把订阅链接、个人邮箱或真实节点密码打码遮挡。

### 五个高频“玄学现象”一分钟速解
在实际使用 Clash Verge Rev 的过程中，还有五个特别容易让新手怀疑软件出 Bug 的常见现象，对照下面几句话基本能秒解：

1. **没装任何代理插件，但 Chrome/Edge 访问某些网站还是不走分流**：检查浏览器“设置 -> 隐私和安全 -> 安全”里是不是默认开启了 **使用安全 DNS（DoH）**。开启后浏览器会绕过本地 DNS 拦截直接加密查公网，导致分流规则错乱，关掉它把 DNS 解析权统一交还给 Mihomo 即可。
2. **开了 Clash Verge Rev，但 WSL2 和 Docker Desktop 依然拉不动海外镜像**：Windows 11 用户只需在 `C:\Users\你的用户名\.wslconfig` 里加入 `networkingMode=mirrored` 与 `autoProxy=true` 并运行 `wsl --shutdown` 重启，WSL2 就能无缝共享宿主机的系统代理和 TUN；Docker Desktop 如果不想开整机 TUN，可以直接在 Docker 设置的 `Resources -> Proxies` 里填上 `http://127.0.0.1:7897`。
3. **打开了“允许局域网连接（Allow LAN）”，手机和 Switch 还是连不上电脑**：十有八九是被 Windows 防火墙拦住了入站连接。打开 Windows 防火墙允许应用列表，找到 `verge-mihomo.exe`，**仅勾选“专用网络（Private）”放行**（公用 Wi-Fi 千万别勾），再核对手机上填的电脑内网 IP 和混合端口 `7897` 是否一致。
4. **笔记本合盖休眠再打开，明明开着代理却网页全打不开**：这是 Windows/macOS 现代待机唤醒后底层网卡重新获取路由，而 Mihomo 里的旧 TCP 连接池还没刷新所致。不需要卸载重装，直接在 Clash Verge Rev 界面里点一次 **重载配置（Reload）** 或快速开关一次 TUN 即可瞬间恢复。
5. **开了 TUN 模式打外服联机游戏，延迟正常却死活匹配不到人或语音卡顿**：联机匹配和 Discord 语音强依赖 UDP 转发。先去机场订阅里确认当前选中的节点支持 `udp: true`，再核对有没有同时开着网易 UU、雷神等第三方游戏加速器——两者同时抢占虚拟网卡路由一定会导致丢包掉线，玩游戏开加速器时记得把 Clash Verge Rev 的 TUN 先关掉。

---

## 八、Clash Verge Rev 上线收尾核对清单

配置全部完成后，花三十秒把这六条逐一打勾，你的桌面代理环境就已经达到高稳免折腾水准了：

- [ ] **官方下载且通过 SHA256 校验**：彻底远离搜索引擎仿冒“中文官网”，Windows 安装在纯英文目录。
- [ ] **Mihomo 稳定版内核 + 避开冲突端口**：开发机避开 Hyper-V 易占用段，关闭不必要的 `Allow LAN`。
- [ ] **订阅卡片已激活且开启 12–24 小时定时更新**：优先使用机场原生 Mihomo 订阅，不把 Token 交给陌生在线转换站。
- [ ] **规则模式运行 + 风控业务组手动钉死节点**：日常走 `Rule`，AI 与流媒体组不挂频繁跨区自动测速，注意剔除高倍率节点陷阱。
- [ ] **系统代理与 TUN 按需二选一**：开绿色盾牌服务模式 + TUN 后关掉系统代理；连公司企业 VPN 时主动暂停 TUN。
- [ ] **个人内网规则与 DNS 避坑全部写进无损 Merge 覆写**：不直接改订阅源文件，不运行陌生 JS 脚本，定期加密备份。

想进一步把 Mihomo 的 `.mrs` 二进制规则集、进程分流和链式落地玩透，推荐紧接着阅读 [Clash Meta使用教程](/articles/clash-meta-tutorial/)；如果你还想对比 V2RayN 或新一代 sing-box 核心客户端，欢迎继续探索 [V2RayN使用教程](/articles/v2rayn-tutorial/)、[sing-box完整指南](/articles/sing-box-complete-guide/)、[新手使用指南](/guides/) 以及 [常见问题 FAQ](/faq/)。
