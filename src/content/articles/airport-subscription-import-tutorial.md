---
title: "机场订阅导入教程：Clash、V2Ray与Shadowrocket通用导入与转换指南"
seoTitle: "机场订阅导入教程：Clash/Mihomo、V2RayN与Shadowrocket订阅导入及转换指南"
description: "手把手教你完成机场订阅导入与格式转换：解析通用订阅（Base64）、Clash YAML与sing-box JSON三种格式差异，覆盖Clash Verge Rev、v2rayN、Shadowrocket、v2rayNG实操步骤与安全订阅转换要点。"
category: "troubleshooting"
categoryLabel: "故障排查"
cluster: "故障排查"
primaryKeyword: "机场订阅导入"
keywords:
  - "机场订阅导入"
  - "机场订阅"
  - "节点配置"
  - "订阅转换"
  - "Clash订阅"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 10
faq:
  - q: "机场后台给的通用订阅链接，为什么在不同客户端里能自动识别出不同格式？"
    a: "现代机场面板（如V2Board、Xboard、SSPanel）通常会根据客户端请求时携带的HTTP User-Agent（UA）自动返回对应格式。例如检测到Clash/Mihomo的UA就返回YAML配置，检测到Shadowrocket或v2rayN就返回Base64节点列表。"
  - q: "导入机场订阅时提示“格式错误”或“节点列表为空”怎么办？"
    a: "常见原因有三个：一是把通用订阅直接粘贴到了不识别该格式的客户端且未做格式转换；二是客户端内核过旧（如停更的Clash for Windows无法识别VLESS/Hysteria2/SS2022）；三是当前网络下机场订阅域名被拦截或劫持。建议先升级现代客户端并检查UA或开启代理拉取。"
  - q: "使用在线订阅转换网站（Subconverter）安全吗？会不会泄露节点？"
    a: "在线订阅转换需要把你的原始订阅链接发送给第三方后端服务器处理，确实存在理论上的订阅链接泄露风险。最佳实践是优先使用机场官方原生提供的对应格式订阅，或在本地自建Subconverter，尽量避免使用来历不明的公共转换站。"
  - q: "订阅导入成功后，是不是以后都不用管了？需要定期更新吗？"
    a: "需要定期更新。机场会因线路维护、IP更换、中转入口调整或新增节点而变更配置。建议在客户端中开启“自动更新订阅”（如每12小时或24小时更新一次），或在遇到节点大面积超时时手动刷新订阅。"
howToSteps:
  - name: "获取机场官方订阅链接"
    text: "登录机场用户后台，进入仪表盘或订阅中心，根据你使用的客户端类型复制对应的订阅地址（优先复制通用订阅或专属Clash/sing-box/V2Ray订阅），切勿将链接公开分享。"
  - name: "核对客户端与核心版本"
    text: "确认已安装仍在维护的现代客户端（如Clash Verge Rev、v2rayN、v2rayNG、Shadowrocket或Stash），避免因旧内核不支持VLESS、SS2022、Hysteria2等新协议而导致导入报错。"
  - name: "在客户端新建远程订阅并拉取"
    text: "打开客户端的订阅/配置管理页面，点击新建远程配置，粘贴刚才复制的订阅链接并命名保存；如当前直连拉取超时，可检查是否需要更换机场备用订阅域名或切换手机热点尝试。"
  - name: "按需进行格式转换或规则覆写"
    text: "若机场仅提供单一格式（例如仅有Base64节点列表而你使用Clash），可优先使用支持本地解析的客户端或可信订阅转换后端，将节点转换为带分流规则的YAML或sing-box JSON配置。"
  - name: "测速选节点并开启代理与自动更新"
    text: "订阅加载成功后，对节点列表执行URL延迟测试，选择延迟低且稳定的可用节点，开启系统代理（或按需开启TUN模式），并在订阅设置中启用定时自动更新。"
relatedSlugs:
  - "airport-subscription-failed-troubleshooting"
  - "clash-verge-tutorial"
  - "v2rayn-tutorial"
  - "shadowrocket-tutorial"
---

买好机场套餐之后，绝大多数新手迈出的第一步就是**机场订阅导入**。看似只是“复制链接 → 粘贴导入”的简单操作，但在实际使用中，不少人会遇到导入报错、节点列表为空、分流规则失效、甚至把订阅链接粘贴到错误位置导致根本无法联网的尴尬情况。

之所以容易踩坑，是因为不同客户端底层采用的代理核心与配置规范各不相同。本文将从底层逻辑讲清目前主流的三种订阅格式，并提供覆盖 **Clash（Mihomo）、V2RayN/v2rayNG、Shadowrocket（小火箭）以及 sing-box** 的全平台通用导入与转换指南，让你一次搞懂所有设备的配置方法。

## 一、先懂原理：机场订阅的三种主流格式与 UA 自动识别

在动手导入之前，花两分钟了解机场订阅的工作机制，能帮你避开 90% 的报错问题。

所谓“机场订阅（Subscription）”，本质上是一个包含你个人身份令牌（Token）的 HTTPS 网址。当代理客户端访问这个网址时，机场服务器会动态下发你当前套餐可用的所有节点信息与分流规则。

目前行业内主要有三种标准订阅格式：

| 订阅格式 | 核心特征 | 典型适用客户端 | 优缺点简评 |
| :--- | :--- | :--- | :--- |
| **Clash / Mihomo (YAML)** | 包含节点列表 + 策略组 + 完整分流规则的 YAML 文件 | Clash Verge Rev、Stash、Clash Meta for Android、FlClash | **开箱即用体验最好**，规则与策略组一步到位；但要求内核支持对应协议语法 |
| **通用 Base64 / V2Ray 格式** | 纯节点链接列表（`ss://`、`vmess://`、`vless://`、`trojan://`）经 Base64 编码 | v2rayN、v2rayNG、Shadowrocket、Quantumult X | **兼容性最广、最轻量**；不含复杂策略组，分流规则需依靠客户端自身配置 |
| **sing-box (JSON)** | 包含 Inbound、Outbound、DNS 与二进制 Rule-Set 的结构化 JSON | sing-box 官方客户端（SFA/SFI/SFM）、GUI.for.SingBox、Hiddify | **新一代统一标准**，内存占用最低、支持 Hysteria2/TUIC 等全协议；对版本语法要求较严 |

### 为什么很多机场只给一个“通用订阅链接”？

如今绝大多数现代机场面板（如 Xboard、V2Board、SSPanel）都启用了 **User-Agent（UA）智能识别**。当你把同一个通用订阅链接粘贴到不同软件中时：
- Clash Verge Rev 请求时会带上 `clash-verge` / `mihomo` 标识，机场自动返回 **YAML 配置**；
- Shadowrocket 请求时会带上 `Shadowrocket` 标识，机场自动返回 **Base64 节点列表**；
- sing-box 请求时会带上 `sing-box` 标识，机场自动返回 **JSON 配置**。

> **注意**：千万不要直接用普通浏览器打开通用订阅链接然后“另存为网页”去导入，因为浏览器发送的是 `Mozilla/5.0` 的 UA，机场可能会直接拦截或返回空白提示页！

## 二、全平台主流客户端导入实操步骤

如果你还没有安装合适的客户端，请先前往 [客户端中心](/clients/) 选择仍在持续维护的官方开源或正版工具。下面按四大主流生态分别说明导入步骤。

### 1. Clash / Mihomo 系客户端（Clash Verge Rev / Stash / FlClash）

目前桌面端（Windows / macOS / Linux）最主流的方案是 **Clash Verge Rev**（基于 Mihomo 内核），具体操作如下：

1. **复制订阅链接**：登录机场后台，点击“一键导入 Clash”或手动复制“Clash 订阅 / 通用订阅”链接。
2. **新建远程配置**：打开 Clash Verge Rev，在左侧菜单点击 **订阅（Profiles）**。
3. **粘贴并导入**：在顶部输入框粘贴你的订阅链接，点击右侧的 **导入（Import）** 按钮。
4. **激活配置文件**：等待下方出现刚导入的卡片（通常会显示你的剩余流量与到期时间），**单击选中该卡片**使其处于激活状态。
5. **选择节点并开启代理**：切换到左侧 **代理（Proxies）** 页面，点击测速图标检查延迟，选中延迟较低的节点（如香港、日本、新加坡），再回到 **设置（Settings）** 打开 **系统代理（System Proxy）** 开关即可联网。

> **进阶提示**：如果你在 Windows 上需要使用终端命令行、Docker 或加速外服游戏，可按需开启 **TUN 模式**（需先安装服务模式）。详细进阶玩法可参考 [Clash Verge使用教程](/articles/clash-verge-tutorial/)。

### 2. V2Ray 系客户端（Windows v2rayN / Android v2rayNG）

v2rayN（Windows/Linux/macOS）与 v2rayNG（Android）以轻量、支持多内核（Xray-core + sing-box）著称，导入通用 Base64 订阅最为便捷：

1. **添加订阅分组**：
   - 在 **v2rayN** 中，点击顶部菜单栏的 **订阅分组 → 订阅分组设置 → 添加**，填写备注名称（如机场名），将订阅链接粘贴到 **可选地址（Url）** 栏中，点击确定。
   - 在 **v2rayNG** 中，点击左上角菜单 → **订阅分组设置** → 点击右上角 `+` 号，填入备注与订阅 URL 并保存。
2. **拉取最新节点**：
   - 在 v2rayN 主界面点击顶部 **订阅分组 → 更新当前订阅（不通过代理）**（如果此前已有可用代理且直连拉取失败，可选“通过代理更新”）。
   - 在 v2rayNG 主界面点击右上角三个点 → **更新订阅**。
3. **测速与启用**：全选节点执行“测试服务器真连接延迟”，双击延迟正常的节点将其设为活动服务器；在 v2rayN 底部状态栏将系统代理模式切换为 **自动配置系统代理**（路由模式选择 `绕过大陆`），v2rayNG 直接点击右下角启动按钮即可。

更多参数细节可查阅 [V2RayN使用教程](/articles/v2rayn-tutorial/) 与 [v2rayNG使用教程](/articles/v2rayng-tutorial/)。

### 3. iOS 端 Shadowrocket（小火箭）导入指南

Shadowrocket 是 iOS/iPadOS 上使用率最高的客户端，支持原生识别几乎所有主流协议（SS2022、VMess、Trojan、VLESS Reality、Hysteria2）：

1. **打开添加节点页面**：打开 Shadowrocket，点击首页右上角的 `+` 号。
2. **切换类型为 Subscribe**：将第一行的 **类型** 从默认的 Shadowsocks 改为 **Subscribe（订阅）**。
3. **粘贴链接与备注**：在 **URL** 栏粘贴机场通用订阅地址，在 **备注** 栏填写机场名称，点击右上角 **完成**，软件会自动拉取节点列表。
4. **配置全局路由与自动更新**：
   - 返回首页，将 **全局路由** 设置为 **配置（Config）**（这是国内直连、国外走代理的分流模式；切勿长期停留在“代理”全局模式，否则国内 App 会变慢且消耗大量机场流量）。
   - 进入底部 **设置 → 订阅**，建议开启 **打开时更新** 与 **自动后台更新**。
5. **连接测试**：点击 **连通性测试**，选择一个有绿色毫秒延迟数值的节点，打开顶部总开关（首次使用需同意添加 VPN 配置并验证面容/密码）。

完整规则配置与分流玩法可查看 [Shadowrocket小火箭完整教程](/articles/shadowrocket-tutorial/)。

### 4. sing-box 生态客户端导入要点

如果你使用的是官方 **sing-box（SFA / SFI / SFM）** 或 **Hiddify / GUI.for.SingBox**：
- 若机场面板提供 **sing-box 专属订阅**，在客户端选择 `Profiles → New Profile → Type: Remote`，粘贴链接并勾选 `Auto Update` 即可。
- 若机场仅提供普通 Base64 或 Clash 订阅，建议使用 **Hiddify** 或 **v2rayN（内核切为 sing-box）** 自动在本地完成格式转换，避免手写 JSON 出错。关于 sing-box 的架构细节可阅读 [sing-box完整指南](/articles/sing-box-complete-guide/)。

## 三、订阅转换（Subconverter）指南与安全红线

什么时候需要用到“订阅转换”？通常只有两种情况：
1. 机场只提供了纯节点列表（Base64），而你想在 Clash Verge Rev / Stash 中获得完整的自定义分流规则与策略组（如按国家自动测速、ChatGPT 专用分组、Netflix 流媒体分组）；
2. 机场默认下发的 Clash YAML 规则过于陈旧或简陋，你想套用社区维护的高质量规则集（如 ACL4SSR、 Loyalsoldier 或自定义 Rule-Set）。

### 订阅转换的三大安全与技术避坑原则

1. **严禁随意使用来历不明的公共转换站**：在线订阅转换的工作原理是“把你带个人 Token 的原始订阅链接发给转换服务器，由它拉取你的节点后再重新打包返回”。恶意转换站完全可以记录你的订阅链接并盗刷你的机场流量！
   - **安全优先级排序**：**机场官方自带的订阅格式 / 面板自带转换** > **本地客户端内置覆写（如 Clash Verge Rev 的全局扩展覆写脚本 / Stash 覆写）** > **自己部署的私有 Subconverter** > 知名开源社区口碑后端。
2. **确认后端支持现代协议**：老旧的 Subconverter 后端无法解析 `vless`（尤其是 Reality 参数 `pbk`/`sid`）、`hysteria2`、`tuic` 和 `ss2022`。如果转换后发现节点少了一大半，说明转换后端版本过旧，必须更换支持 Mihomo（Clash Meta）与 sing-box 的新版后端。
3. **优先使用客户端“规则覆写”替代外部转换**：如果你使用的是 Clash Verge Rev 或 Stash，完全不需要经过外部转换站——直接导入机场原生订阅，再通过客户端本地的 **Merge / Script 覆写功能** 替换分流规则或添加自定义直连/代理域名，既安全又不会丢失机场的节点更新与流量提示。

## 四、导入前后的快速自检清单

完成导入操作后，建议用下面这份清单快速核验，确保配置一次到位：

- [ ] **已关闭其他冲突代理软件**：电脑或手机上不要同时开启两款代理客户端（例如同时开 Clash 和 v2rayN，或同时开机场客户端与国内网游加速器/公司 VPN），避免端口与虚拟网卡冲突。
- [ ] **已确认分流模式正确**：日常使用务必选择 **规则模式（Rule / 配置 / 绕过大陆）**，而非全局代理（Global），避免国内视频/下载白白耗尽套餐流量。
- [ ] **已开启定时自动更新订阅**：建议将自动更新周期设为 `12` 或 `24` 小时，确保机场更换中转入口或扩容节点时能无感同步。
- [ ] **已测试主流业务连通性**：分别测试一个国内网站（确认未绕路）与一个海外网站（确认代理生效）。
- [ ] **若导入报错或节点全超时**：不要盲目重装系统，请直接对照 [机场订阅失效排查指南](/articles/airport-subscription-failed-troubleshooting/) 与 [机场连接失败排查指南](/articles/airport-connection-failed-troubleshooting/) 逐步定位根因。

## 五、结语

掌握了订阅格式差异、UA 自动识别逻辑以及安全转换原则后，无论你未来更换哪家 [机场品牌](/airports/)，或是购置了新电脑、新手机甚至软路由，都能在 3 分钟内从容完成全套配置。如果在实操中遇到特定客户端的细节疑问，欢迎继续查阅 [客户端中心](/clients/) 与 [常见问题 FAQ](/faq/)。
