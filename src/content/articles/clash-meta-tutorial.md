---
title: "Clash Meta使用教程：Mihomo规则集、新协议支持与策略组调优"
seoTitle: "Clash Meta（Mihomo）使用教程（2026）：MRS规则集、VLESS/Hysteria2与策略组调优"
description: "系统讲解Clash Meta（现已更名为Mihomo）内核的核心特性与进阶配置，包含新协议兼容清单、MRS二进制规则集迁移、DNS防泄漏与Sniffer域名嗅探、策略组自动调优技巧与链式代理实战。"
category: "clients"
categoryLabel: "客户端指南"
cluster: "客户端中心"
primaryKeyword: "Clash Meta机场"
keywords:
  - "Clash Meta机场"
  - "Clash Meta使用教程"
  - "Mihomo规则集"
  - "MRS规则集"
  - "Mihomo策略组调优"
  - "Clash Meta新协议"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 28
faq:
  - q: "Clash Meta 和 Mihomo 是同一个东西吗？"
    a: "是的。原 Clash Meta 内核项目在 2023 年底正式更名为 Mihomo，继续由 MetaCubeX 开源社区维护。目前市面上标注支持“Clash Meta”的机场订阅与客户端，底层指的都是 Mihomo 内核生态，两者在配置语法和订阅格式上完全一致。"
  - q: "MRS 二进制规则集相比传统 YAML 规则集有什么优势？"
    a: "传统 YAML 或文本规则集在客户端启动时必须逐行解析文本并重新构建匹配树，规则条数上万时很容易导致内存占用飙升和启动卡顿；MRS（Mihomo Rule Set）是预编译的二进制格式，加载几乎瞬间完成、内存开销大幅下降，特别适合包含海量域名与 IP 段的精细分流配置。"
  - q: "为什么开启 Mihomo 的 Sniffer（域名嗅探）能解决很多分流失效问题？"
    a: "当某些应用绕过系统 DNS、直接拿 IP 建立 TLS 或 HTTP 连接时，内核只看得到目标 IP 而看不到域名，域名规则自然无法命中。开启 Sniffer 后，Mihomo 会从 TLS 握手的 SNI 或 HTTP Host 字段里还原真实域名并重新走一遍分流匹配，大幅减少误判和绕路。"
  - q: "策略组里 url-test、fallback 和 load-balance 分别适合什么场景？"
    a: "url-test（自动测速）适合日常浏览与视频，自动挑选低延迟节点；fallback（故障转移）适合对出口 IP 稳定性敏感的业务（如 AI 对话、金融、跨境店铺后台），只要主节点不断就不乱切；load-balance（负载均衡）仅适合纯下载或对会话 IP 变动无感的场景，不建议用在强风控网站上。"
  - q: "配置了 Fake-IP 模式后，为什么局域网打印机、NAS 或部分联机游戏连不上了？"
    a: "Fake-IP 会给匹配的域名返回 198.18.0.1/16 网段的虚拟地址，而局域网设备发现（mDNS）、NTP 校时以及部分依赖真实公网 IP 进行 P2P 穿洞的游戏客户端无法正确处理假地址。把 *.lan、*.local、时间服务器以及对应游戏域名加入 dns.fake-ip-filter 即可解决。"
howToSteps:
  - name: "核对客户端与 Mihomo 内核版本"
    text: "在 Clash Verge Rev、FlClash、Clash Nyanpasu 或无头命令行环境中检查内核版本，确认其来自 MetaCubeX 官方渠道并支持现代协议与 MRS 规则集。"
  - name: "导入支持现代协议的 Mihomo 订阅源"
    text: "从机场后台复制专用的 Clash Meta / Mihomo 订阅链接，核实 VLESS Reality、Hysteria2、TUIC、SS2022 等节点能否正常解析并测通延迟。"
  - name: "用 MRS 二进制规则集替换臃肿静态规则"
    text: "通过 rule-providers 声明预编译 MRS 规则集，按“精准域名规则 -> 国内域名 -> 国内 IP（加 no-resolve）-> 兜底规则”的顺序编排 rules。"
  - name: "配置分流 DNS、Fake-IP 过滤与 Sniffer 域名嗅探"
    text: "为国内与海外域名分离上游加密 DNS，补全 fake-ip-filter 避免局域网和游戏异常，并开启 TLS/HTTP/QUIC 嗅探防止直连 IP 绕过域名分流。"
  - name: "调优策略组容差与高级顶层开关"
    text: "为 url-test 设定合理的 tolerance 容差与 lazy 懒惰测速，为 AI 与固定会话业务配置 fallback，按需开启 unified-delay 与 tcp-concurrent。"
  - name: "以扩展覆写保存配置并完成上线验收"
    text: "通过客户端全局扩展覆写（Merge）或脚本注入个人调优参数，确保机场订阅更新时不覆盖配置，并用连接日志验证国内外分流与 DNS 路径。"
relatedSlugs:
  - "clash-verge-tutorial"
  - "clash-airport-recommendation-guide"
  - "clash-for-windows-legacy-compatibility"
  - "linux-airport-clients-guide"
  - "airport-subscription-import-tutorial"
---

很多人在机场后台复制订阅链接时，都会看到两三个名字很像的按钮：“Clash 订阅”“Clash Meta 订阅”“Mihomo 订阅”。新手往往随手点一个，能连上就不管了；结果用了一阵子才发现，要么机场新上的高速节点根本不显示，要么国内网站越开越慢，要么写代码、用 AI 工具的时候动不动就被风控弹验证。

说穿了，这里面绝大多数问题都不是线路本身不行，而是**内核没选对，或者 Mihomo 的几项核心能力根本没用起来**。

先把概念捋清：**Mihomo 就是原来的 Clash Meta**。2023 年底原版 Clash 生态归档后，社区活跃分支 Clash Meta 正式更名为 Mihomo，由 MetaCubeX 团队持续维护至今。你现在用的 Clash Verge Rev、FlClash、Clash Nyanpasu，包括 Linux 软路由上的 OpenClash / Nikki / ShellCrash，底层真正干活的引擎几乎清一色都是 Mihomo。只是很多机场面板为了照顾老用户搜索习惯，依然把适配它的订阅习惯性称作 **Clash Meta机场** 订阅。

这篇文章不重复最基础的“下载安装包 -> 点下一步”流程（桌面端入门安装可以直接看[Clash Verge使用教程](/articles/clash-verge-tutorial/)和[客户端中心](/clients/)），而是从一名长期折腾桌面与 Linux 网络环境的工程师视角，把 Mihomo 的**新协议支持、MRS 二进制规则集、DNS 防泄漏与 Fake-IP、Sniffer 域名嗅探、策略组防抖调优、`dialer-proxy` 链式代理以及 YAML 排错经验**一次讲透。读完之后，你手里任何一份机场订阅都能调教得又快、又稳、还不吃内存。

---

## 一、Mihomo 新协议支持全景：为什么机场都在转向 Meta

如果你还在用早年的原版 Clash 内核（比如早已停更的 Clash for Windows 默认内核或 ClashX），最直观的感受就是“订阅导入报错”或者“节点列表少了一大半”。原因很简单：最近几年跨境网络环境对传统加密流量的特征识别越来越严，机场侧为了保住晚高峰可用率，已经把主力协议栈全面升级到了新一代传输协议。

原版内核早已停止迭代，根本不认识这些新协议的字段；而 Mihomo 把主流现代协议几乎全部原生收入囊中。下面这张表是我在不同宽带与移动网络下长期使用后的协议特性对照：

| 协议类型 | Mihomo 支持情况 | 底层传输与特征 | 典型适用场景与实操体感 |
| :--- | :--- | :--- | :--- |
| **VLESS + Reality** | 原生完整支持 | 基于 TCP/XTLS，借用真实目标站点的 TLS 证书与指纹，无额外重复加密 | 抗干扰能力突出，适合直连线路或对抗强干扰宽带；配合 `flow: xtls-rprx-vision` 握手中规中矩且 CPU 开销低 |
| **Hysteria2** | 原生完整支持 | 基于 QUIC（UDP），带自适应拥塞控制与丢包重传优化 | 跨境直连高丢包环境、晚高峰大文件拉取、4K 流媒体缓冲提速非常明显；但部分运营商会对 UDP 限速（QoS），需实测当地宽带 |
| **TUIC v5** | 原生完整支持 | 基于 QUIC（UDP）的多路复用协议，支持 0-RTT 快速握手 | 网页并发请求多、移动端 4G/5G 与 Wi-Fi 频繁切换时体验顺滑，延迟抖动控制较好 |
| **Trojan / SS2022** | 原生完整支持 | 经典 TCP 隧道或新一代 AEAD-2022 对称加密，客户端开销极低 | IEPL / IPLC 专线中转机场的绝对主力；专线本身丢包极低，用轻量协议反而吞吐稳、发热小 |
| **AnyTLS / Mieru** | 较新版本原生支持 | 针对特定链路特征与流量整形做优化的现代协议 | 面向特殊受限网络环境的补充协议，要求客户端及时升级到较新 Mihomo 内核 |
| **WireGuard / SSH** | 原生完整支持 | 三层 VPN 隧道或标准 SSH 隧道，可无缝融入 Mihomo 策略组 | 非常适合做 `dialer-proxy` 链式代理的落地端（例如连自家干净的家宽节点或云服务器） |

### 工程选型的一点实话：不是协议越新就一定越快

很多用户有个误区，觉得看见 Hysteria2 或 Reality 就必须无脑切过去，把 Trojan 和 SS2022 当成“落后技术”。实际用下来并不是这样：

1. **专线中转看入口质量，不盲目迷信 UDP 协议**：如果你的机场走的是国内 BGP 入口接 IEPL / IPLC 跨境专线，链路本身几乎不丢包，用 Trojan 或 SS2022 走 TCP 反而最稳，不会被某些地区晚高峰的 UDP QoS 误伤。
2. **直连线路与高丢包宽带，Hysteria2 和 Reality 优势立竿见影**：如果你在校园网、海外直连线路或者晚高峰跨网丢包严重的宽带环境下，Hysteria2 的拥塞控制能把原本几百 KB/s 的断流拉回到流畅可用；而 VLESS Reality 在对抗特征阻断方面明显比老协议从容。
3. **挑机场时先看“协议栈是否双保险”**：比较省心的做法是挑选同时提供稳定专线协议与现代抗干扰协议、且原生下发 Mihomo 订阅的服务商。比如站内评测口碑靠前的[光年梯](/articles/guangnianti-review/)（优惠码 `GNT80`）、[极连云](/articles/jilianyun-review/)（优惠码 `JLY888`）、[快狸](/articles/kuaili-review/)（优惠码 `kl888`），以及[速界](/articles/sujie-review/)（优惠码 `sujie888`）、[边缘节点](/articles/bianyuan-review/)（优惠码 `xk808`）、[可信云](/articles/kexinyun-review/)（优惠码 `kxy80`）等，不同品牌在线路结构与协议侧重上各有特点，选型前建议结合[协议科普专栏](/protocols/)和[机场推荐专区](/airports/)先看清自己的宽带环境。

---

## 二、告别臃肿配置：MRS 二进制规则集实战

打开一份老式 Clash 配置文件，往下翻经常能看到五六千行甚至上万行的 `rules:` 列表，或者引用了一堆几兆大小的 `.yaml` / `.txt` 文本规则集。每次重启客户端，内核都得把这些纯文本逐行词法分析、再在内存里重新拼成前缀树（Trie）或 CIDR 查找树。在 32GB 内存的台式机上你可能只是觉得“启动慢了两秒”，但在轻薄本、树莓派或者内存紧张的 Linux 小主机上，光规则集就能吃掉上百 MB 内存。

Mihomo 引入的 **MRS（Mihomo Rule Set）** 就是为了彻底解决这个问题。它把域名列表和 IP 段列表提前编译成紧凑的二进制结构，内核启动时直接按二进制格式映射到内存里，**解析速度提升一个数量级，常驻内存占用能直接砍掉大半**。

### 1. 先搞懂 `behavior` 的三种行为模式

配置 `rule-providers` 时，新手最容易填错的就是 `behavior` 字段。MRS 格式目前只支持 `domain` 和 `ipcidr` 两种高性能行为模式，不支持混杂进程名/端口号的 `classical`：

| `behavior` 值 | 支持的格式 | 里面能装什么规则 | 匹配效率与适用场景 |
| :--- | :--- | :--- | :--- |
| **`domain`** | `mrs` / `yaml` / `text` | 纯域名规则（精确匹配、`+.example.com` 子域名匹配） | 极高，适合国内域名库、AI 域名库、流媒体域名库、广告域名库 |
| **`ipcidr`** | `mrs` / `yaml` / `text` | 纯 IPv4 / IPv6 网段（如 `114.114.114.114/32`、`223.5.5.0/24`） | 极高，适合国内 IP 段（CN IP）、局域网保留段、Telegram IP 段 |
| **`classical`** | 仅 `yaml` / `text` | 混合规则（`DOMAIN-KEYWORD`、`PROCESS-NAME`、`DST-PORT` 等） | 灵活但无法编译为 MRS，仅在必须按关键词或端口组合分流时少量使用 |

### 2. 一套干净的 MRS `rule-providers` 实战模板

在你的自定义配置文件，或者 Clash Verge Rev 的“全局扩展覆写配置（Merge）”里，可以这样声明远程 MRS 规则集（下面以 MetaCubeX 官方规则仓库结构为示意，实际使用时请确保引用的仓库地址真实可靠且可访问）：

```yaml
rule-providers:
  private_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs"
    path: ./ruleset/private_domain.mrs
    interval: 86400

  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs"
    path: ./ruleset/cn_domain.mrs
    interval: 86400

  ai_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.mrs"
    path: ./ruleset/ai_domain.mrs
    interval: 86400

  telegram_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/telegram.mrs"
    path: ./ruleset/telegram_ip.mrs
    interval: 86400

  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs"
    path: ./ruleset/cn_ip.mrs
    interval: 86400
```

随后在 `rules:` 中按精确优先级引用它们：

```yaml
rules:
  # 1. 局域网与私有地址最优先，防止内网设备走代理
  - RULE-SET,private_domain,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve

  # 2. 强风控/特定业务域名优先命中专属策略组
  - RULE-SET,ai_domain,AI服务

  # 3. 国内域名直接放行，避免触发后续 IP 解析
  - RULE-SET,cn_domain,DIRECT

  # 4. 明确需要走代理的纯 IP 服务（如 Telegram）
  - RULE-SET,telegram_ip,节点选择,no-resolve

  # 5. 国内 IP 兜底直连（务必带上 no-resolve）
  - RULE-SET,cn_ip,DIRECT,no-resolve

  # 6. 最终兜底：未命中的海外流量走代理
  - MATCH,漏网之鱼
```

### 3. 规则编排里最容易踩的三个坑

写规则不是把所有规则堆进去就行，顺序和参数差一个字，体感可能天差地别：

- **坑一：IP 规则漏写 `no-resolve`**。这是最隐蔽的性能杀手。假设你访问一个海外新域名 `example-overseas.com`，它没有命中上面的 `ai_domain` 和 `cn_domain`，接着走到了 `RULE-SET,cn_ip,DIRECT`。如果你没写 `no-resolve`，Mihomo 为了判断这个域名解析出来的 IP 到底在不在这个 `cn_ip` 集合里，就**被迫在本地先发起一次 DNS 查询**！这不仅平白多出一次本地 DNS 往返延迟，一旦本地 DNS 被污染或解析缓慢，就会卡顿甚至暴露你想访问的海外域名。加上 `no-resolve` 后，只有本来就是纯 IP 的连接才会去匹配 `cn_ip`，域名连接会直接跳过这条规则落到 `MATCH`，把域名原封不动交给远端代理节点去解析，又快又干净。
- **坑二：把宽泛的 `DOMAIN-KEYWORD` 放在最顶层**。以前很多人喜欢写 `DOMAIN-KEYWORD,google,代理`，结果某些国内软件的统计接口或内网测试域名里恰好带了 `google` 三个字母就被误杀。能用 `DOMAIN-SUFFIX` 或 `MRS` 精确匹配的，尽量别用关键词模糊匹配；实在要用，放到精准规则后面。
- **坑三：规则集拉取走直连导致首次启动卡死**。如果你的 `rule-providers` 指向 GitHub Raw 地址，而本地直连 GitHub 本身就不稳，首次启动可能会卡在下载 `.mrs` 文件这一步。Mihomo 支持在 provider 里写 `proxy: 节点选择` 指定通过代理组更新规则集，或者选用稳定的开源镜像/国内可直连的 CDN 源，同时务必核实规则源来自可信开源仓库，切忌随便复制陌生论坛里的未知规则链接。

### 4. 顺手一提：把自己的本地文本规则编译成 MRS

如果你自己维护了一份几千行的公司屏蔽列表或私人分流表，Mihomo 二进制自带编译命令，一行就能把文本转成 `.mrs`：

```bash
# 把纯域名文本列表（每行一个域名或 +.domain.com）编译为 mrs
mihomo convert-ruleset domain text ./my_domains.txt ./my_domains.mrs

# 把 IP CIDR 列表编译为 mrs
mihomo convert-ruleset ipcidr text ./my_ips.txt ./my_ips.mrs
```

编译完之后把 `type` 设为 `file`，直接本地加载，连网络拉取都省了。

### 5. 实战拆解：混合规则怎么写才不拖垮内存？

很多工程环境里没法做到“100% 纯 MRS”，比如你要把公司的某些本地进程（`WeChat.exe`、`qbittorrent.exe`、`Docker Desktop`）强制直连，或者要把某些非标端口的内部服务排除在代理之外。这时候最容易犯的错，就是为了加几十条进程规则，顺手把整套上万行的 `classical` 规则集又引了回来，结果内存立刻涨回两百多兆。

正确的分层写法是**“极简手写行 + 巨量 MRS 兜底”**：
- **顶部放 20 行以内的精准手写规则**：进程规则（`PROCESS-NAME`）、局域网保留段（`IP-CIDR`）、公司内部域名（`DOMAIN-SUFFIX`）直接写在 `rules:` 最前面。这几十行纯文本在内存里几乎不占空间，却能 100% 精准拦截特殊流量。
- **中段全部交给 MRS 规则集**：AI 服务域名、流媒体域名、国内域名库、Telegram IP 段、国内 IP 段，这些动辄几千上万条的集合全部用 `format: mrs` 挂载。
- **拒绝把 `GEOSITE` 和大体积 `MRS` 重复叠加**：有人在同一个配置里既写了 `GEOSITE,cn,DIRECT`，下面又挂了 `RULE-SET,cn_domain,DIRECT`，等于把同一套国内域名库在内存里维护了两份，还让每条未命中的流量多跑一遍重复匹配。选定 MRS 路线后，就把冗余的 `GEOSITE` / `GEOIP` 条目清理干净，整份配置会清爽得多。

如果你手头有两条或多条不同业务的规则链路（比如既要走日常节点，又想给某台内网测试机单独跑一套精简分流表），Mihomo 还提供了 `sub-rules` 子规则机制，能把命中特定入口或进程组的流量导入独立子表里再匹配，避免主 `rules:` 列表无限膨胀。不过对 95% 的个人桌面用户来说，上面这套“顶部手写 + 中段 MRS + 底部 MATCH”的三层架构已经是最稳妥、最好维护的形态。

---

## 三、DNS 分流架构、Fake-IP 原理与防泄漏调优

在桌面和 Linux 排查代理问题时，我遇到的故障里有超过一半表面上看是“节点慢”“图片加载不出”“ChatGPT 提示地区不可用”，抓包一看全是 **DNS 配乱了**。

要彻底调好 Mihomo 的 DNS，你得先明白两个模式和五个核心字段分别在干什么。

### 1. `redir-host` vs `fake-ip`：为什么 Mihomo 推荐 Fake-IP？

- **传统 `redir-host` 模式**：应用请求 `www.google.com` 时，Mihomo 必须先去上游查到真实 IP 返回给应用，应用再拿这个 IP 发起连接，内核再去反查这个 IP 对应哪个域名。缺点很明显：本地必须等 DNS 返回才能建立 TCP 连接，延迟多一跳；而且如果上游返回了污染 IP，后续全盘皆输。
- **现代 `fake-ip` 模式**：应用一问 `www.google.com` 的 IP，Mihomo 根本不等远程 DNS，**毫秒级直接从 `198.18.0.1/16` 保留地址池里随手分配一个假 IP（比如 `198.18.0.23`）塞给应用**，同时在内存里记下 `198.18.0.23 <-> www.google.com` 的映射表。应用拿到假 IP 立刻发包，Mihomo 拦截后一眼认出这是 `www.google.com`，直接按规则分流：走代理就把域名直接甩给远端节点解析（完全免去本地解析与污染风险）；走直连再由国内加密 DNS 解析出离你最近的本地 CDN IP。

一句话总结：**Fake-IP 的核心价值是“零等待响应 + 彻底杜绝海外域名本地 DNS 污染”**。

### 2. 理清 Mihomo DNS 的五个核心字段

很多人的配置文件里 DNS 写得像一锅粥，其实把这五个字段的分工记住，你就不会再写错：

1. **`default-nameserver`**：只干一件事——用来解析下面其他加密 DNS 服务器的域名（比如解析 `dns.alidns.com` 或 `dns.cloudflare.com` 本身的 IP）。所以这里**必须填纯 IP**（例如 `223.5.5.5`、`119.29.29.29`），千万别填域名，否则鸡生蛋蛋生鸡直接死循环。
2. **`proxy-server-nameserver`**：专门用来解析**机场代理节点服务器本身**的域名。国内用户的机场节点域名（尤其是中转入口域名）必须由国内 DNS 解析，才能拿到离你最近的运营商 BGP 入口 IP；如果误用海外 DNS 解析中转入口，可能会把你分到绕路入口，延迟直接翻倍。
3. **`direct-nameserver`**：专门给命中 `DIRECT` 规则的直连流量做解析，建议填国内 DoH（如阿里 DoH、腾讯 DNSPod DoH），确保 B 站、网易云、网盘和系统更新拿到最快本地 CDN。
4. **`nameserver`**：默认上游 DNS。当开启 `respect-rules: true` 后，如果某个未命中的请求需要解析，会遵循代理规则通过指定链路去查，避免泄露给运营商。
5. **`nameserver-policy`**：按域名精确指定上游 DNS。最实用的场景是给公司内网域名（`+.corp.internal`）指定公司内网 DNS（如 `10.0.0.53`），以及给国内域名组强制指定国内 DoH。

### 3. 一套经过长期验证的 Mihomo DNS 配置范本

```yaml
dns:
  enable: true
  ipv6: false # 若本地宽带无稳定 IPv6 或机场不支持 IPv6 落地，关闭可避免双栈超时等待
  listen: 127.0.0.1:1053 # 避免在 Linux/macOS 上直接抢占系统 53 端口
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  respect-rules: true
  use-hosts: true
  use-system-hosts: true

  # 1. 仅用于解析下方 DoH 域名，必须为纯 IP
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29

  # 2. 专门解析机场节点域名，确保中转入口就近接入
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 3. 命中 DIRECT 的直连域名走国内加密 DNS
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 4. 海外解析上游（配合 respect-rules 走代理，防本地泄漏）
  nameserver:
    - https://dns.cloudflare.com/dns-query
    - https://dns.google/dns-query

  # 5. 特殊域名策略分流
  nameserver-policy:
    "rule-set:cn_domain,private_domain":
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query
    # 示例：公司内网域名走内网 DNS
    # "+.corp.example.local": 10.10.0.53

  # 6. Fake-IP 豁免清单（极其重要）
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.arpa"
    - "time.*.com"
    - "ntp.*.com"
    - "+.pool.ntp.org"
    - "localhost.ptlogin2.qq.com"
    - "localhost.sec.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "lens.l.google.com"
    - "+.srv.nintendo.net"
    - "+.stun.playstation.net"
    - "xbox.*.microsoft.com"
    - "+.battlenet.com.cn"
    - "+.wotgame.cn"
    - "Mijia Cloud"
```

### 4. DNS 泄漏怎么自检？

配完以后别凭感觉，花 30 秒验证两件事：
1. **看连接日志**：打开客户端的“连接（Connections）”面板，访问一个国内视频站和一个海外网站。确认国内网站走 `DIRECT`，且解析出来的目标 IP 是你本地运营商的国内 IP；海外网站走预期策略组，且日志里显示的是**域名**而非被提前解析出来的奇怪 IP。
2. **测 DNS 出口**：浏览器打开常见的 DNS Leak Test 页面执行 Extended Test。在规则模式下，海外测试域名所呈现的 DNS 解析服务器应当位于你当前代理节点所在国家/地区，或者 Cloudflare / Google 等加密上游，而**不应出现你本地宽带运营商的国内 DNS IP**。如果出现了本地运营商 DNS，优先检查是不是浏览器自己开了无关的内置安全 DNS，或者漏配了 `respect-rules` 和 `no-resolve`。

---

## 四、Sniffer 域名嗅探原理与精细化配置

即使你的规则集和 DNS 都配得天衣无缝，日常使用中还是会遇到一种让人抓狂的情况：**明明把某个域名加进了代理规则，但某个桌面 App、游戏启动器或者命令行工具就是死活不走代理，或者明明该直连的流量莫名其妙全进了兜底代理组**。

打开客户端“连接”日志一看，你会发现这些连接的“主机（Host）”那一栏显示的不是域名，而是一串光秃秃的 IP 地址（比如 `104.18.xx.xx:443`）。原因通常有三种：
1. 应用自己硬编码了 DoH（DNS over HTTPS）或内置了 HTTP-DNS，根本不走系统 DNS，拿到真实 IP 后直接发起连接；
2. 应用读取了旧的本地 DNS 缓存，绕过了 Fake-IP 分配；
3. 某些客户端（尤其是手机 App、Electron 桌面软件和现代浏览器）直接使用 QUIC（UDP 443）直连 IP。

内核只拿到一个目标 IP，域名规则自然全部失效。这时候 **Mihomo 的 `sniffer`（域名嗅探）** 就是救场主力。它的工作原理很直接：在连接建立的最初几个数据包里，窥探 TLS ClientHello 里的 **SNI（Server Name Indication）**、HTTP 请求头里的 **Host**，或者 QUIC 初始包里的域名信息，把真实域名还原出来，再拿这个域名重新跑一遍 `rules` 匹配！

### 1. 推荐的 `sniffer` 生产配置

```yaml
sniffer:
  enable: true
  force-dns-mapping: true
  parse-pure-ip: true
  override-destination: false # 全局默认关闭，仅在具体协议按需开启，减少对特殊协议的干扰
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  force-domain:
    - "+.v2ex.com"
    - "+.netflix.com"
    - "+.nflxvideo.net"
  skip-domain:
    - "Mijia Cloud"
    - "+.push.apple.com"
    - "+.apple.com"
    - "dlg.io.mi.com"
    - "+.oray.com"
    - "+.sunlogin.net"
```

### 2. 几个容易混淆的布尔值解释

- **`parse-pure-ip: true`**：必须开。它告诉内核“遇到没有域名信息的纯 IP 流量时，主动尝试嗅探”。
- **`force-dns-mapping: true`**：如果流量是通过 Fake-IP 或 Redir-Host 进来的，允许对已映射的域名再次核验嗅探结果，对付部分自带缓存的客户端很有效。
- **`override-destination`**：设为 `true` 时，Mihomo 会把数据包原本的目标 IP 替换成嗅探到的域名再发往代理节点（由远端节点重新解析）；如果设为 `false`，只用嗅探到的域名参与规则分流，目标地址仍保留原 IP。对 HTTP（80 端口）开启 `override-destination: true` 通常最安全，而对 TLS/QUIC 保持默认即可，避免某些需要严格核对目标 IP 与证书绑定的金融或远控软件报错。
- **`skip-domain` 的必要性**：苹果推送（`push.apple.com`）、米家智能家居（`Mijia Cloud`）、向日葵/花生壳等远程桌面工具，对连接握手特征非常敏感，放进 `skip-domain` 跳过嗅探，可以省去很多莫名其妙的断连麻烦。

---

## 五、策略组深度调优：告别“频繁跳 IP”与“假活节点”

拿到机场订阅后，很多人直接用默认策略组，结果用着用着就遇到两件烦心事：
- **烦心事一：IP 像抽风一样乱跳**。比如正在和 ChatGPT、Claude 聊到一半，或者在海外后台填表单，突然页面报错要求重新登录，甚至直接触发风控锁号。查日志一看，自动测速组每 2 分钟把节点从香港切到新加坡、又切到日本，会话 IP 一直在变。
- **烦心事二：明明显示绿色低延迟，实际网页打不开（假活节点）**。这是因为测速 URL 配得不合理，或者测速机制没扣除协议握手差异。

把策略组的核心参数调明白，这两个问题都能根治。

### 1. 四类常用策略组的工程定位与参数调优

| 策略组类型 | 适用场景 | 关键调优参数 | 推荐值与原因 |
| :--- | :--- | :--- | :--- |
| **`url-test`（自动测速）** | 日常网页浏览、GitHub、YouTube、查资料 | `tolerance`（容差） | **`50`–`100` ms**。默认容差往往太小，网络抖动 10ms 就触发切换；设成 80ms 后，只有新节点比当前节点快出 80ms 以上才会切，稳定性直线上升 |
| **`fallback`（故障转移）** | AI 工具（OpenAI/Claude/Gemini）、网银、跨境电商、SSH 长连接 | 节点顺序 + `interval` | 把最稳的 2–3 个节点排在最前面，`interval: 300`。只要首位节点健康连通，**哪怕第二个节点延迟更低也坚决不切**，彻底保住固定出口 IP |
| **`select`（手动选择）** | 需要精准控制地区出口的场景（如流媒体解锁、特定区域限购） | 嵌套地区自动组 | 顶层放 `select`，下面挂载“香港自动”“日本自动”“美国稳态”等子组，想手动锁节点或交由自动组管理都一键切换 |
| **`load-balance`（负载均衡）** | 多线程下载、爬虫并发抓取 | `strategy: consistent-hashing` | **日常上网千万别开**；如确需使用，必须指定 `consistent-hashing`（一致性哈希），让同一个目标域名尽量落到同一个节点上，切忌用 `round-robin` 轮询 |

### 2. 这三个细节参数最容易被忽略

- **`lazy: true`（懒惰测速）**：强烈建议所有 `url-test` 和 `fallback` 组全部开启 `lazy: true`。不开的话，哪怕你半夜电脑合盖或只用了一个分组，内核也会按 `interval` 定时向全机场几十上百个节点同时发起探测——既浪费笔记本电量，又容易触发机场的并发连接数保护。开了 `lazy: true` 后，只有当前正在被流量命中的策略组才会按周期测速。
- **`url` 与 `expected-status`**：推荐把测速地址设为 `https://www.gstatic.com/generate_204` 或 `https://cp.cloudflare.com/generate_204`，并配合 `expected-status: 204`。这样不仅能测通连接，还能过滤掉那些劫持重定向返回 `200`/`302` 报错页的“假活节点”。
- **`interval` 别设太短**：设为 `300` 到 `600` 秒（5–10 分钟）完全足够，不要设成 `30` 秒给自己制造高频抖动。

### 3. 用 `include-all` + `filter` 写出“订阅自动适配”的地区分组

以前写自定义策略组最痛苦的是：机场一改节点名字或新增节点，手写的节点列表就全失效了。Mihomo 原生支持用正则动态过滤节点，写一次就能适配绝大多数机场订阅：

```yaml
proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "香港自动"
      - "日本自动"
      - "新加坡自动"
      - "美国稳态"
      - "手动全选"
      - DIRECT

  - name: "AI服务"
    type: fallback
    include-all: true
    filter: "(?i)(美国|US|日本|JP|新加坡|SG|台湾|TW)"
    exclude-filter: "(?i)(香港|HK|倍率|过期|剩余|官网|直连)"
    url: "https://cp.cloudflare.com/generate_204"
    interval: 300
    lazy: true

  - name: "香港自动"
    type: url-test
    include-all: true
    filter: "(?i)(香港|HK|Hong Kong)"
    exclude-filter: "(?i)(剩余|到期|官网)"
    url: "https://www.gstatic.com/generate_204"
    interval: 300
    tolerance: 80
    lazy: true

  - name: "美国稳态"
    type: fallback
    include-all: true
    filter: "(?i)(美国|US|United States)"
    exclude-filter: "(?i)(剩余|到期|官网)"
    url: "https://www.gstatic.com/generate_204"
    interval: 300
    lazy: true

  - name: "手动全选"
    type: select
    include-all: true
    exclude-filter: "(?i)(剩余|到期|套餐|官网|重置)"
```

注意看 `exclude-filter` 那一行：很多机场会把“剩余流量：xxx GB”“到期时间：2026-xx-xx”做成假节点插在列表开头。不把它过滤掉，自动分组每次都会拿这些假节点去测速报错。加上正则过滤后，整个界面清清爽爽。

### 4. 多机场聚合实战：用 `proxy-providers` 把主力与备用机场合二为一

不少重度开发者和远程办公用户手里不止一家机场——比如主用一家专线稳态机场日常办公，再备一家按量计费的直连或家宽机场应急（像[光年梯](/articles/guangnianti-review/)、[极连云](/articles/jilianyun-review/)、[快狸](/articles/kuaili-review/)等各自侧重不同线路类型）。以前切换机场只能去订阅列表里来回切配置，一换配置所有连接全断。

在 Mihomo 里，用 `proxy-providers` 就能把多家机场直接聚合进同一份配置，同时给每个订阅打上前缀防重名、并分别设置健康检查：

```yaml
proxy-providers:
  airport_main:
    type: http
    url: "你的主力机场Mihomo订阅链接"
    path: ./proxies/airport_main.yaml
    interval: 43200
    override:
      additional-prefix: "[主力] "
      udp: true
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300
      lazy: true

  airport_backup:
    type: http
    url: "你的备用机场Mihomo订阅链接"
    path: ./proxies/airport_backup.yaml
    interval: 86400
    override:
      additional-prefix: "[备用] "
      udp: true
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 600
      lazy: true
```

这样配置完之后，你在 `proxy-groups` 里只需要用 `use: [airport_main, airport_backup]`，或者继续配合 `include-all: true` 与 `filter`，就能把两家机场的日本节点自动合并到一个 `fallback` 组里：平时稳稳走主力专线，万一主力入口临时波动，无缝切换到备用机场，整个过程终端 SSH 和网页几乎无感。而且 `additional-prefix` 给所有节点自动加上了 `[主力] ` 和 `[备用] ` 标签，哪怕两家机场都把节点起名叫“香港 01”，也不会因为节点名冲突导致整个配置文件加载失败。如果你只想让某家按量机场专门承接 AI 流量、平时不耗流量，只要把 `AI服务` 组的 `use` 单独指向 `airport_backup`，日常组只指向 `airport_main`，两套线路的账单和风控边界立刻分得清清楚楚。

---

## 六、进阶玩法：`dialer-proxy` 链式代理与顶层核心开关

当你把基础规则、DNS 和策略组都捋顺了，还有两类高杠杆特性非常值得掌握：**链式代理**和**顶层性能开关**。

### 1. 用 `dialer-proxy` 实现“机场中转 + 纯净落地”双跳

很多做跨境运营、科研开发或者重度使用 AI 工具的用户，都会买一台纯净 IP（例如家宽/住宅 IP 或静态原生 VPS）当落地机，但国内宽带直连这台落地机要么延迟 250ms 以上，要么晚高峰丢包到没法用。

老版 Clash 里要配 `relay` 代理组才能实现链式转发，不仅不支持 UDP，现在也已经废弃。Mihomo 原生提供了极其优雅的 **`dialer-proxy`** 字段——只需要在你的落地节点配置里加一行，就能让机场的高速香港/新加坡中转节点充当“前置跳板”，再连向你的纯净落地机：

```yaml
proxies:
  - name: "纯净家宽落地-US"
    type: vless
    server: your-clean-vps.example.com
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.microsoft.com
    reality-opts:
      public-key: "你的Reality公钥"
      short-id: "你的ShortID"
    client-fingerprint: chrome
    # 核心：指定通过机场的“香港自动”策略组作为前置跳板连接本节点
    dialer-proxy: "香港自动"
```

这样一来，访问 AI 或高风控网站时，流量路径是：`本地 -> 机场高速专线中转 -> 你的纯净落地机 -> 目标网站`。既享受了机场专线的低延迟和零丢包，目标网站看到的又完全是你独享的干净 IP，而且全程支持 TCP + UDP。如果你的机场本身提供优质原生或家宽落地，也可以先看看[原生IP与家宽IP机场区别](/articles/native-vs-residential-ip/)评估是否真的需要自建落地。

### 2. 五个值得开启的顶层性能与精度开关

在配置文件顶部（或全局扩展覆写中），以下五个开关直接决定 Mihomo 的综合体感：

```yaml
# 1. 统一延迟计算：扣除不同协议握手差异，避免自动测速偏心
unified-delay: true

# 2. TCP 并发连接：目标域名返回多个 IP 时并发探测，取最快响应链路
tcp-concurrent: true

# 3. 启用新版 geodata 加载器，配合 MRS 进一步降低内存占用
geodata-mode: true
geo-auto-update: true
geo-update-interval: 24

# 4. 桌面端精准进程匹配（Windows/macOS/Linux 桌面推荐 strict；软路由务必改为 off）
find-process-mode: strict

# 5. 全局 TLS 指纹模拟（仅对未单独指定 client-fingerprint 的节点生效）
global-client-fingerprint: chrome
```

逐个解释一下为什么值得开：
- **`unified-delay: true`**：不开启时，某些协议的测速只算一次 RTT，另一些算两次握手，导致 `url-test` 里看起来“延迟更低”的节点其实并不快。开启后统一按真实请求往返计分，调度公平得多。
- **`tcp-concurrent: true`**：跨国站点和大型 CDN（如 GitHub、Cloudflare、AWS）往往会解析出好几个 IP。开启并发连接后，内核同时尝试多个地址并锁定最快建立握手的那一条，首屏打开速度体感提升很直观。
- **`find-process-mode: strict`**：在桌面端开了它，你就可以在规则里精准写 `PROCESS-NAME,qbittorrent.exe,DIRECT` 或 `PROCESS-NAME,git.exe,节点选择`，把 BT 下载和开发工具分得明明白白。但如果在无头软路由或透明网关上运行，因为流量不是本机进程发起的，记得改成 `off` 省 CPU。
- **别忘了加上 `profile` 持久化块**：很多人在 Linux 无头部署或者手写精简配置时，每次重启服务后发现手动选好的策略组又重置回第一个节点，而且已经打开的浏览器标签页全部报连接重置。只要在顶层加上下面这三行，Mihomo 就会把你上次选中的节点和 Fake-IP 映射表持久化到本地缓存文件里：
  ```yaml
  profile:
    store-selected: true
    store-fake-ip: true
  ```
  其中 `store-fake-ip: true` 在重启内核或电脑从休眠唤醒时特别有用——旧的浏览器进程手里还攥着重启前拿到的 `198.18.x.x` 虚拟地址，如果内核重启后映射表清空，这些标签页就会全部超时；持久化之后，内核启动瞬间就能认出之前的假地址对应哪个域名，无缝续上连接。

### 3. TUN 虚拟网卡核心参数精调：`system`、`gvisor` 与 `mixed` 怎么选？

很多用户开了 TUN 模式后，反馈“网页变慢了”“CPU 占用莫名飙升”或者“开着 Docker / WSL2 的时候容器全断网了”。其实 TUN 并不是只有一个开关，Mihomo 暴露出来的 `tun:` 配置块里，有四个参数直接决定它的吞吐表现和系统兼容性：

```yaml
tun:
  enable: true
  stack: mixed # 可选 system / gvisor / mixed
  auto-route: true
  auto-detect-interface: true
  strict-route: false # 桌面开发机建议 false，避免与公司 VPN 或容器网桥硬碰硬
  dns-hijack:
    - any:53
    - tcp://any:53
  route-exclude-address:
    - 192.168.0.0/16
    - 172.16.0.0/12
    - 10.0.0.0/8
```

这里面最常被问到的是 `stack`（协议栈）怎么选：
- **`system` 栈**：直接借用操作系统的原生 TCP/IP 协议栈处理转发，吞吐上限高、内存开销低，但对部分老旧系统内核或复杂防火墙规则比较敏感，偶尔会出现特定软件握手超时。
- **`gvisor` 栈**：完全在用户态跑一套独立的 TCP/IP 协议栈，隔离性极好、兼容性最稳，缺点是在千兆宽带跑满下载时，用户态拷贝带来的 CPU 占用会比 `system` 明显高出一截。
- **`mixed` 栈（桌面端主力推荐）**：折中而高效的工程设计——TCP 走系统栈保吞吐，UDP 走 `gvisor` 栈保稳定。在 Windows 11、macOS Apple Silicon 以及主流 Linux 桌面上跑下来，`mixed` 是综合兼顾速度、发热和兼容性最省心的选项。

另一个容易踩坑的字段是 `strict-route`。很多网上的“终极模板”会把它设为 `true`，号称“彻底防泄漏”。但在实际办公和开发机上，一旦开启 `strict-route: true`，Mihomo 会对路由表施加更严格的接管策略，极易导致局域网 SSH、Tailscale/ZeroTier 组网、本地 Docker 桥接网络甚至公司内网 VPN 一起罢工。普通桌面机保持 `strict-route: false`，再把内网网段写进 `route-exclude-address`，既不耽误分流，也不会把本机开发环境搞瘫。

### 4. 正确使用“覆写（Merge）”与“扩展脚本”而不是直接改订阅文件

新手最常犯的错误是直接编辑机场拉下来的 YAML 文件，结果第二天订阅自动更新，辛辛苦苦调了一晚上的 DNS、Sniffer 和规则全被清空了。

正确的工程做法是**订阅与调优彻底解耦**：
- 机场订阅只负责提供最新的 `proxies` 节点列表和基础骨架；
- 你的自定义规则、DNS 调优、Sniffer、`prepend-rules` 和 `dialer-proxy` 全部放进客户端的 **全局扩展覆写配置（Merge YAML）** 或 **全局扩展脚本（JavaScript）** 中。具体在图形客户端里如何操作，可以结合[机场订阅导入通用教程](/articles/airport-subscription-import-tutorial/)和[Clash Verge使用教程](/articles/clash-verge-tutorial/)对照配置。

这里顺便对比一下 **Merge YAML** 和 **JavaScript 扩展脚本** 两种覆写方式怎么分工：
- **90% 的改参数需求用 Merge YAML 就够了**：比如改 `unified-delay`、`sniffer`、`dns`，或者往顶部插几条 `prepend-rules`、往底部追加几条 `append-rules`。YAML 写法直观、不易写崩，而且出错时客户端能直接告诉你哪一行缩进有问题。
- **需要按条件批量改节点属性时再用 JavaScript 扩展脚本**：例如你想遍历机场下发的所有节点，自动给每个节点补上 `udp: true`，或者把所有名字里带“高倍率”的节点从自动测速组里批量剔除，再或者根据节点名称动态生成地区 `fallback` 分组。写 JS 脚本时切记做好空值判断（比如 `config.proxies || []`），并在函数末尾 `return config`，千万别盲目复制网上来路不明的混淆脚本——扩展脚本拥有完整的配置读写权限，读不懂每一行在干什么就别往客户端里贴。

---

## 七、从旧版配置迁移到 Mihomo 的高频报错与避坑清单

如果你是从旧版 Clash for Windows、ClashX 或者几年前收藏的模板迁到 Mihomo，启动日志里多半会遇到几个经典报错。我把平时帮同事排障最常碰到的 6 个坑整理在这里：

1. **报错：`fallback-filter` 或旧版 `geoip` 相关字段不生效/警告**
   - **原因**：老模板大量依赖已过时的 `fallback-filter` 和老旧 `Country.mmdb` 粗粒度库来防 DNS 污染。
   - **解决**：彻底改用 Mihomo 的 `respect-rules: true` + `direct-nameserver` + `nameserver-policy` 搭配 MRS 规则集，结构更清晰，排障也一目了然。

2. **报错：`proxy-group xxx references non-existent proxy`**
   - **原因**：机场更新订阅时下线了某个节点名称，而你的手动策略组里还硬编码写着那个旧名字。
   - **解决**：不要在自定义策略组里写死机场节点名，改用上一节介绍的 `include-all: true` + `filter` 正则匹配。

3. **切忌把原生 Mihomo 订阅丢进陌生公共 Subconverter 转换站**
   - **原因**：现在绝大多数正规机场已经直接提供 Mihomo / Clash Meta 订阅链接。把原生订阅再丢给网上随便搜出来的“免费订阅转换”，一是有可能破坏机场自带的流媒体/AI 分流和 `reality-opts` 新字段，二是**你的订阅 URL（包含账户鉴权 Token）会明文落入第三方站长的访问日志**，存在极高的流量被盗刷风险。如果确实需要定制规则，优先用客户端本地的覆写功能，或者只在自己搭建的私有转换服务上操作。

4. **YAML 缩进与中文标点导致整份配置加载失败**
   - **原因**：YAML 对空格缩进极其敏感，混用 `Tab` 键、冒号后面漏打空格、或者不小心用了中文全角逗号 `，` 和引号 `“”`，都会导致内核拒绝启动。
   - **解决**：编辑覆写文件时尽量使用 VS Code 等带 YAML 语法高亮的编辑器；命令行用户在重启服务前务必先跑一遍 `mihomo -t -f config.yaml` 做静态语法校验，确认 `test is successful` 再上线。

5. **TUN 模式开启后局域网失联或 SSH 掉线**
   - **原因**：TUN 虚拟网卡接管了全局默认路由，但 `private_domain` 与私网 IP 段没放进直连规则，或者 `tun.auto-route` 与本地 Docker 网桥（`172.17.0.0/16`）、公司 VPN 路由表发生冲突。
   - **解决**：在 `tun:` 配置中把 `auto-detect-interface: true` 保持开启，并通过 `route-exclude-address` 排除公司内网网段或 Docker 网段；同时确保 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12` 位于规则最顶部。

6. **从旧客户端（如 CFW）迁移后忘记清理旧服务与旧端口**
   - **原因**：Clash for Windows 默认混合端口是 `7890`，Clash Verge Rev 默认是 `7897`，且旧版 Service Mode 驱动如果不先卸载，会导致新客户端无法拉起 TUN。完整清理步骤请参考[Clash for Windows历史版本与兼容指南](/articles/clash-for-windows-legacy-compatibility/)。

### 工程师实战排障三板斧：5 分钟定位任何规则与分流异常

当某个网站打不开、某个 App 莫名走错线路时，别急着反复重启软件或者盲目换机场，按下面三步自下而上排查，基本五分钟内就能锁死根因：

1. **第一板斧：用 `mihomo -t` 做静态配置体检**
   - 只要改动过 YAML 覆写或手动拼接过配置，先让内核自己做一遍语法与结构校验。桌面端可以直接在客户端日志里看重载报错，Linux/macOS 终端用户直接跑：
     ```bash
     mihomo -t -d /etc/mihomo -f /etc/mihomo/config.yaml
     ```
   - 如果配置里有字段拼错（例如把 `fake-ip-filter` 写成了 `fakeip-filter`）、策略组引用了不存在的组名、或者 YAML 缩进错位，校验器会直接给出精准行号和错误原因，比盯着几千行文本肉眼找快十倍。
2. **第二板斧：在“连接（Connections）”面板里看四列关键数据**
   - 打开 Clash Verge Rev 的“连接”页或 Metacubexd 面板，在搜索框里输入目标域名（比如 `github.com` 或 `openai.com`），重点盯住四列：**主机（Host）、命中规则（Rule）、代理链（Chains）、进程名（Process）**。
   - 如果“主机”列显示纯 IP 而不是域名，说明 DNS 被应用绕过且 Sniffer 未命中；如果“命中规则”落到了 `MATCH` 而不是你写的 `AI服务`，说明你的规则顺序被上面的某条宽泛规则提前截胡，或者规则集根本没下载成功；如果“代理链”显示你选了香港节点却连着一个早就超时的旧连接，点击面板里的“断开所有连接（Close All）”强制重建会话即可。
3. **第三板斧：临时开启 `log-level: debug` 抓取 DNS 与嗅探轨迹**
   - 平时把 `log-level` 设为 `warning` 或 `info` 省磁盘空间；遇到疑难杂症时，临时切到 `debug` 并复现一次访问。你在日志里能清清楚楚看到：哪个上游 DNS 收到了查询、返回了什么 IP、Sniffer 从 TLS 握手包里嗅探出了什么 SNI、最终为什么匹配到了某条规则。问题定位完，记得把日志级别改回 `info`，避免日志体积持续膨胀。

---

## 八、内核安全卫生与上线前 8 项验收清单

代理内核直接承载你整台设备的明文 DNS 查询与加密网络流量，安全卫生绝对不能马虎。无论你是桌面 GUI 用户还是 Linux 命令行玩家，下面三条底线建议长期坚持：

1. **只用 MetaCubeX 官方源内核**：独立下载二进制或通过包管理器安装时，务必核对官方 Releases 的 `SHA256` 校验和。不要轻信网盘、群文件里流传的“魔改去限制版”“内置免费节点版”内核。对于日常主力机器，优先选择稳定的 `Release` 版本，不必盲目追每日构建的 `Alpha` 版。
2. **锁死外部控制器（`external-controller`）边界**：在 `config.yaml` 中，控制 API 应当默认只绑定本机回环地址 `127.0.0.1:9090`，并设置高强度随机 `secret` 密钥。**切忌为了图方便改成 `0.0.0.0:9090` 还不设密码**——在公司局域网、校园网或公网服务器上，无密码暴露控制端口等于把你的机场节点、代理规则甚至流量路由权白送给同一网段的任何人。真需要远程管理，用 SSH 端口转发（详见[Linux机场客户端指南](/articles/linux-airport-clients-guide/)）既安全又省事。
3. **养成定期备份与版本回滚习惯**：每次大改覆写规则或升级内核前，顺手备份一份当前可用的配置快照，万一新规则触发回环或某款软件异常，30 秒就能切回稳定状态。

### 调优完成后的 8 项快速验收清单

配置改完后，按下面 8 项逐一核对，全部打勾就说明你的 Mihomo 环境已经达到生产级稳态：

- [ ] 客户端内核显示为最新版 **Mihomo**，机场订阅中的所有 VLESS Reality / Hysteria2 / Trojan 节点均正常解析；
- [ ] `rule-providers` 中的 `.mrs` 规则集均已成功下载缓存，日志无下载超时报错；
- [ ] 访问国内高频网站（如搜索引擎、视频站、国内网盘）在“连接”日志中稳定命中 `DIRECT`；
- [ ] 访问海外目标站及 AI 服务命中预期策略组，且 AI 组采用 `fallback` 或固定节点，不会每分钟乱切 IP；
- [ ] 连接日志里纯 IP 流量经 `sniffer` 嗅探后能正确还原真实域名；
- [ ] DNS 泄漏测试中未出现本地宽带运营商 DNS 解析海外域名；
- [ ] 局域网设备（路由器管理页、NAS、AirDrop、打印机）以及公司内网访问均不受 Fake-IP 干扰；
- [ ] `external-controller` 仅监听 `127.0.0.1` 且设置了 `secret`，个人调优均保存在扩展覆写中而非直接手改订阅正文。

---

## 九、结语

把 **Clash Meta（Mihomo）** 用顺手，从来不是靠到处抄一份几千行的“神仙配置”，而是抓牢四个真正起决定性作用的工程支点：**切到活跃维护的现代内核与新协议栈、用 MRS 二进制规则集给内存和启动减负、用清晰的 DNS 分流加 Sniffer 消灭绕路与污染、用容差与故障转移稳住策略组调度**。

把这套配置跑通一次之后，不管你换哪台电脑、换哪家[Clash机场](/articles/clash-airport-recommendation-guide/)，底层的调试思路都是完全相通的。如果后续还遇到订阅拉取失败、节点全红等突发状况，可以继续查阅站内的[新手使用指南](/guides/)、[节点连不上排查指南](/articles/airport-connection-failed-troubleshooting/)以及[订阅更新失败排查](/articles/airport-subscription-failed-troubleshooting/)。
