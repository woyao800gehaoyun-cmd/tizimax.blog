---
title: "Linux机场客户端指南：桌面端、命令行代理与liunx常见搜索答疑"
seoTitle: "Linux机场客户端指南（2026）：Ubuntu/Arch桌面端、Mihomo无头部署与命令行代理配置"
description: "全面覆盖Linux桌面端与无头服务器机场客户端配置方案，对比Clash Verge Rev、FlClash与Mihomo CLI，详解systemd常驻、环境变量代理与Docker拉取镜像加速，并附liunx常见搜索词答疑。"
category: "clients"
categoryLabel: "客户端指南"
cluster: "客户端中心"
primaryKeyword: "Linux机场"
keywords:
  - "Linux机场"
  - "Linux机场客户端"
  - "Ubuntu代理客户端"
  - "Mihomo Linux配置"
  - "Linux命令行代理"
  - "liunx机场"
publishedAt: "2026-12-15"
updatedAt: "2026-12-15"
featured: false
pillar: false
readingMinutes: 30
faq:
  - q: "搜索“liunx机场”或“liunx客户端”时，和 Linux 有什么区别吗？"
    a: "没有任何区别。“liunx”只是用户在中文输入法或快速盲打时极常见的拼写笔误（把 `n` 和 `u` 敲反了），实际指的都是 Linux 操作系统。无论你是使用 Ubuntu、Debian、Fedora、Arch Linux 还是无头服务器，直接参照本文的 Linux 客户端与命令行配置步骤即可。"
  - q: "Linux 桌面端（Ubuntu / Arch / Fedora）推荐哪款图形界面客户端？"
    a: "首选 Clash Verge Rev（提供 `.deb`、`.rpm`、`.AppImage` 以及 Arch AUR 包）或 FlClash。两者都内置最新 Mihomo（Clash Meta）内核，支持导入主流机场 YAML 订阅、系统代理切换以及 TUN 虚拟网卡模式。"
  - q: "没有图形界面的 Linux 服务器（SSH 终端）怎么使用机场订阅？"
    a: "推荐使用纯命令行版 Mihomo（Clash Meta）或 sing-box 内核，配合 `systemd` 托管为后台守护进程，再通过 SSH 本地端口转发访问 Web UI（如 Metacubexd）切换节点，配合环境变量 `HTTP_PROXY` / `HTTPS_PROXY` 按需加速命令行工具。"
  - q: "为什么配置了 `~/.bashrc` 的代理变量，但 `sudo apt update` 和 `docker pull` 依然不走代理？"
    a: "因为 `sudo` 默认会重置当前用户的环境变量，而 Docker 守护进程（`dockerd`）由 systemd 独立拉起，根本不读取你的 Shell 配置文件。`apt` 需要在 `/etc/apt/apt.conf.d/` 中配置代理，`dockerd` 则需要在 systemd drop-in 文件中单独指定代理环境变量。"
  - q: "在无头 Linux 服务器上运行 Mihomo 时提示 `Illegal instruction` 是什么原因？"
    a: "这是因为下载的二进制文件与服务器 CPU 指令集不匹配。Mihomo 的 `amd64-v3` 版本要求 CPU 支持 AVX2 指令集，部分老旧至强处理器或精简虚拟化宿主机不支持该指令集，改用 `mihomo-linux-amd64-compatible`（兼容版）即可立刻解决。"
howToSteps:
  - name: "区分桌面环境、无头服务器与 WSL2 并选定客户端形态"
    text: "带 GNOME/KDE 桌面的发行版优先选 Clash Verge Rev 或 FlClash；纯命令行服务器或实验室 GPU 主机优先部署 Mihomo CLI；Windows 11 下的 WSL2 优先开启镜像网络直接复用宿主机客户端。"
  - name: "确认 CPU 架构与指令集并校验官方安装包 SHA256"
    text: "运行 `uname -m` 确认架构（x86_64/aarch64），从官方 GitHub Releases 下载对应 `.deb`、`.rpm`、`.AppImage` 或二进制包，用 `sha256sum` 核对校验值。"
  - name: "完成桌面端导入或无头服务器 systemd 常驻与权限加固"
    text: "桌面端粘贴 Mihomo 订阅并启用规则模式；无头服务器拉取配置文件并设置 `chmod 600`，编写带 `mihomo -t` 预检的 `systemd` 服务单元确保稳定常驻。"
  - name: "打通 Shell、Git、包管理器与 Docker 多层级代理"
    text: "在 `~/.bashrc` 中配置 `proxy`/`unproxy` 快捷函数，为 `apt`/`dnf`、Git SSH 以及 `dockerd` 和 `docker build` 分别配置对应作用域的代理参数。"
  - name: "配置 SSH 端口转发安全管理面板与带校验的定时更新"
    text: "保持 `external-controller` 仅监听 `127.0.0.1:9090`，通过 SSH 本地转发访问管理界面，并用 `mihomo -t` 校验脚本安全定时拉取订阅。"
  - name: "执行命令行连通性与路由验证完成上线验收"
    text: "通过 `ss`、`curl -I`、`ip route` 与 `resolvectl` 检查端口监听、海外连通性和 DNS 状态，确保不影响内网与 SSH 连接。"
relatedSlugs:
  - "clash-verge-tutorial"
  - "clash-meta-tutorial"
  - "mac-airport-clients-guide"
  - "clash-airport-recommendation-guide"
  - "airport-subscription-import-tutorial"
---

在 Windows 和 macOS 上，装个图形界面客户端、点两下系统代理开关，绝大多数人的上网需求就解决了；但一换到 **Linux**（无论是 Ubuntu / Arch / Fedora 桌面工作站、实验室的 GPU 训练机、树莓派，还是纯 SSH 登录的无头云服务器），情况立刻变得立体起来。

你很快会遇到一连串极具 Linux 特色的问题：桌面环境分 GNOME/KDE 和 Wayland/X11，装个客户端托盘图标都能凭空消失；好不容易在无头服务器上把内核跑起来了，在 `~/.bashrc` 里配了 `export https_proxy`，结果一敲 `sudo apt update` 和 `docker pull` 全都不走代理；甚至在远程机器上一时手快开了 TUN 虚拟网卡，一秒钟就把自己的 SSH 连接踢断失联。

> **常见搜索词小提示（关于 `liunx`）**：如果你是通过搜索“**liunx机场**”或“**liunx代理客户端**”找到这篇指南的，请放心——你找对了地方。“`liunx`”只是中文键盘高速盲打时极易把 `n` 和 `u` 敲反的常见拼写笔误，对应的正确系统名称是 **Linux**。下文所有实操步骤均适用于主流 Linux 发行版，直接按章节对照配置即可。

这篇文章从一名日常在 Ubuntu 桌面、Arch 工作站和无头 Linux 服务器之间来回切换的工程师视角，把 **Linux 桌面与无头客户端选型、Wayland/发行版避坑、生产级 Mihomo + systemd 安全部署、Shell/Git/APT/DNF/Docker 全链路代理打通、WSL2 镜像网络零折腾复用、以及 SSH 隧道面板运维** 一次讲清。想先看全平台工具索引或协议基础，可以顺手参考[客户端中心](/clients/)、[协议科普专栏](/protocols/)与[机场推荐专区](/airports/)。

---

## 一、Linux 桌面端 vs 无头终端：五大主流形态横向对比

在 Linux 上动手装软件前，先做一道最关键的分叉题：**这台机器有没有图形桌面（GUI）？还是纯 SSH 命令行？抑或是 Windows 里的 WSL2？** 选错形态会平白多折腾一小时。

| 使用形态 | 推荐方案 | 底层内核 | 常见安装方式 | 核心优势与适用边界 |
| :--- | :--- | :--- | :--- | :--- |
| **Linux 桌面端（GUI）** | **Clash Verge Rev** | Mihomo（Clash Meta） | `.deb` / `.rpm` / `.AppImage` / AUR | 界面直观、一键切换订阅与策略组、内置服务模式开 TUN、支持全局扩展覆写，详见[Clash Verge使用教程](/articles/clash-verge-tutorial/) |
| **Linux 桌面端（GUI）** | **FlClash** | Mihomo（Clash Meta） | `.deb` / `.rpm` / `.AppImage` | 轻快简洁、多端交互统一；适合不想写复杂覆写脚本的桌面日常用户 |
| **Linux 桌面端（GUI）** | **v2rayN（Linux 版）** | Xray / sing-box / Mihomo | 官方 Linux 压缩包 / `.deb` | 延续 Windows 单节点管理习惯，适合把通用订阅和自建 VLESS Reality 混搭管理的工程师 |
| **纯命令行 / 服务器 / 实验室主机** | **Mihomo CLI** | Mihomo（Clash Meta） | 官方单文件二进制 + `systemd` | **零桌面依赖、几十 MB 极低内存、原生通吃所有 [Clash Meta机场](/articles/clash-meta-tutorial/) 订阅**，生产级无头首选 |
| **纯命令行 / 容器化 / 透明网关** | **sing-box CLI** | sing-box | 官方二进制 / 发行版仓库 / Docker | 现代统一协议栈、JSON 结构化配置极适合 Ansible/自动化运维，详见[sing-box完整指南](/articles/sing-box-complete-guide/) |

### 三句话选型决策
- **Ubuntu / Fedora / Arch 图形桌面主力机**：直接上 **Clash Verge Rev**（或偏好极简的 **FlClash**）；
- **无头开发服务器、实验室 GPU 集群、树莓派**：不要费劲装桌面或 VNC，直接部署 **Mihomo 单文件二进制 + `systemd`**，干净利落；
- **Windows 11 里的 WSL2 开发环境**：**压根不需要在 WSL2 内部重复装代理客户端**，直接用下文第五节的镜像网络配置复用 Windows 宿主机客户端，省事十倍。

> **什么时候在 Linux 上优先选 `sing-box` 而不是 Mihomo？**
> 如果你的机场直接提供原生 Clash/Mihomo 订阅，选 Mihomo 最省心，拉下来改两行就能跑；但如果你本身习惯把基础设施全部写进 Ansible、Terraform 或 Docker Compose 做自动化运维，手里又有很多自建 VLESS Reality / Hysteria2 / WireGuard 节点，**`sing-box` 的纯 JSON 配置结构**在机器生成与 Schema 校验方面更有优势，且官方同时提供 Debian/Ubuntu APT 源和 RPM 源，升级维护非常契合标准 Linux 软件包管理流。两套内核没有绝对高下，贴合自己手头的订阅来源和运维习惯即可。

### 为什么不同 Linux 桌面环境的“系统代理”表现完全不一样？

刚从 Windows 或 macOS 切到 Linux 桌面的朋友，经常会遇到一个莫名其妙的现象：“我在 Ubuntu GNOME 上点开系统代理，浏览器立刻能上外网；怎么换到 Arch + Hyprland（或 i3 / Sway）上，同样的 Clash Verge Rev，点开系统代理浏览器却毫无反应？”

这并不是客户端出 Bug，而是 Linux 桌面生态里**根本不存在一套全系统统一强制的代理注册表**。客户端点击“设置系统代理”时，底层其实是去调用特定桌面环境的配置接口：
- **GNOME 桌面（Ubuntu / Fedora 默认）**：客户端通过 `gsettings` 写入 `org.gnome.system.proxy`，Chromium 系浏览器、Firefox（选“使用系统代理设置”）以及大多数 GTK 应用都会自动读取生效；
- **KDE Plasma 桌面**：客户端修改 `~/.config/kioslaverc`，KDE 原生应用与主流浏览器均能正常联动；
- **Xfce / i3 / Sway / Hyprland 等轻量桌面或平铺窗口管理器**：它们默认不运行完整的 GNOME/KDE 代理守护服务，客户端写入的图形化系统代理往往没人理会。在这些环境下，最稳妥的组合只有两种：要么直接开启客户端的 **TUN 虚拟网卡模式**从三层统一接管流量，要么在 `~/.profile` / `~/.zshrc` 中配置 `proxy` 环境变量，并在浏览器里装一个 ZeroOmega 扩展直接指向 `127.0.0.1:7897`。搞懂这层差异，你换任何 Linux 发行版都不会再一头雾水。

### 选型与部署前必避的三个 Linux 常见误区

1. **远离来路不明的 `curl | sudo bash` 一键安装脚本**：搜索引擎和视频站里充斥着各种“30 秒一键在 Linux 部署 Clash/Mihomo”的神秘脚本。拿 `root` 权限直接管道执行未经审计的远程脚本，是 Linux 运维的大忌——你根本不知道脚本里的二进制是从哪个私人镜像拉下来的，也不知道它有没有顺手把你的机场订阅链接上报到第三方统计接口，甚至有没有悄悄在系统里留后门。实际上，从 MetaCubeX 官方 GitHub Releases 下载单文件、校验 `sha256sum` 再写一个 15 行的 `systemd` unit，全程不到三分钟，每一行代码都在自己眼皮底下，安心得多。
2. **彻底告别已归档停更的旧版 Linux 客户端**：诸如早年的 Clash for Windows Linux 版、老版 Electron 套壳工具都已经失去安全维护，不仅在现代 Wayland 桌面上疯狂闪退，也根本解析不了如今机场标配的 VLESS Reality、Hysteria2 和 MRS 二进制规则集。新装机器直接从上表的活跃方案起步，省得二次搬家。
3. **不要把软路由的巨型模板硬往无头开发机上套**：很多软路由模板默认开启了全局 `tproxy`、监听 `0.0.0.0:53` 抢占 DNS、甚至强行接管全网段路由。在日常开发机或云服务器上直接套用这类模板，轻则和 `systemd-resolved`、Docker 打架，重则一重启服务就直接失联。无头开发机奉行“**最小侵入原则**”：只监听本机回环端口 + 按需配工具链代理，永远是最稳的路线。

---

## 二、Linux 桌面端安装、校验与 Wayland / 发行版避坑

以最常见的 Ubuntu / Debian、Fedora 和 Arch Linux 安装 **Clash Verge Rev** 为例，把发行版差异和桌面坑一次扫清。

### 1. 核对架构并校验官方安装包 SHA256
先打开终端确认 CPU 架构：
```bash
uname -m
# 输出 x86_64 -> 下载 amd64 / x86_64 安装包
# 输出 aarch64 -> 下载 arm64 / aarch64 安装包
```
前往官方 GitHub Releases 页面下载对应包后，务必跑一行哈希核对，杜绝第三方魔改包：
```bash
sha256sum Clash.Verge_*_amd64.deb
```
与发布页校验值一字不差后，按你的发行版执行安装：

```bash
# Ubuntu / Debian / Linux Mint（用 apt install ./ 可自动补齐缺失依赖）
sudo apt install ./Clash.Verge_*_amd64.deb

# Fedora / RHEL / Rocky Linux
sudo dnf install ./Clash.Verge-*.x86_64.rpm

# 通用 .AppImage（跨发行版免安装）
chmod +x Clash.Verge_*.AppImage
./Clash.Verge_*.AppImage
```

- **Ubuntu 22.04 / 24.04 运行 `.AppImage` 报错 `dlopen(): error loading libfuse.so.2`**：这是因为新版本 Ubuntu 默认不再预装老版 FUSE 2 库，优先改用 `.deb` 原生安装；如果确实要跑 AppImage，先执行 `sudo apt install libfuse2`（Ubuntu 24.04 为 `libfuse2t64`）。
- **Arch Linux / Manjaro 用户**：可以通过 AUR 助手（如 `yay -S clash-verge-rev-bin` 或无头版 `mihomo-bin`）安装。老 Arch 玩家的黄金习惯是**安装前按提示审查一遍 `PKGBUILD`**，确认 `source` 下载地址确实指向官方 GitHub Releases 仓库，切勿盲目敲回车安装不明来源的第三方重打包。

### 2. Wayland 桌面两大经典显示坑与永久修法
如今 Ubuntu、Fedora 和 Arch KDE/GNOME 默认基本都切到了 **Wayland** 显示协议，基于 WebKitGTK / Tauri 的桌面客户端最常撞上两个显示问题：

1. **GNOME 桌面右上角没有托盘图标（窗口一关就找不到软件了）**：
   - GNOME 默认移除了系统托盘支持。打开系统扩展管理器，安装并启用 **`AppIndicator and KStatusNotifierItem Support`** 扩展（Ubuntu 通常预装，Fedora 可执行 `sudo dnf install gnome-shell-extension-appindicator` 后注销重登），托盘图标立刻回来。
2. **NVIDIA 独显 + Wayland 下打开客户端窗口纯白屏、闪烁或崩溃**：
   - 这是 WebKitGTK 的 DMA-BUF 硬件渲染与部分 NVIDIA 驱动版本不兼容导致的。临时测试可以在终端里加环境变量启动：
     ```bash
     WEBKIT_DISABLE_DMABUF_RENDERER=1 clash-verge
     ```
   - 如果加上这个变量后界面立刻恢复丝滑，直接把系统菜单快捷方式复制一份到 `~/.local/share/applications/`，修改里面的 `Exec=` 行为 `Exec=env WEBKIT_DISABLE_DMABUF_RENDERER=1 /usr/bin/clash-verge %u`，以后从应用菜单点击就能永久正常打开。

### 3. 桌面端订阅导入与“系统代理 / TUN”切换
打开客户端后，去机场后台复制 **Clash Meta / Mihomo 订阅链接**（多端通用导入流程参考[机场订阅导入通用教程](/articles/airport-subscription-import-tutorial/)），粘贴导入并把模式设为 **规则（Rule）**。
- 在 GNOME / KDE 下开启 **系统代理**，客户端会自动修改桌面环境的代理设置，Chrome、Firefox（设为使用系统代理）立即生效；
- 需要让终端、IDE、Electron 工具、局域网以外的命令行全部自动走分流时，在“设置 -> 系统设置”里点击安装服务模式并开启 **TUN 模式**。

### 4. 三大主流发行版系别专属排坑备忘

同样是 Linux，Ubuntu 系、Fedora/RHEL 系和 Arch 系在安全子系统与网络管理组件上各有脾气，部署时顺手避开下面三个专属暗坑：

- **Fedora / RHEL / Rocky Linux 的 SELinux 拦截坑**：如果你手动把 `mihomo` 二进制从个人家目录 `mv` 到 `/usr/local/bin/mihomo` 后配了 `systemd` 服务，启动时日志里可能会莫名报 `status=203/EXEC` 或 `Permission denied`——哪怕你明明已经 `chmod +x` 了！原因就是 `mv` 会保留文件原本的家目录 SELinux 安全上下文（`user_home_t`），导致 `systemd` 拒绝执行。解决办法只有一行：执行 `sudo restorecon -v /usr/local/bin/mihomo` 重置为系统可执行标签（或者一开始用 `cp` / `install` 而不是 `mv`），问题立刻迎刃而解。
- **Ubuntu / Debian 的 `systemd-resolved` 与 DNS 缓存坑**：Ubuntu 桌面版和服务器版默认通过 `systemd-resolved` 在 `127.0.0.53:53` 提供本地存根解析。开启桌面端 TUN 模式后，如果发现切完节点某些网站依然指向旧的污染 IP，或者访问公司内网域名变慢，先运行 `resolvectl status` 检查各网卡 DNS 状态，并用 `sudo resolvectl flush-caches` 清空一次系统 DNS 缓存；同时切忌在 Mihomo 配置里把 `dns.listen` 强行绑定到 `0.0.0.0:53`。
- **Arch Linux / Manjaro 的滚动更新与依赖变动**：Arch 生态迭代极快，使用 AUR 安装桌面客户端时，如果某次系统大更新后图形界面因为 `webkit2gtk` 或 `openssl` 动态库升级而打不开，优先重新编译安装对应 AUR 包，或者临时切到零图形依赖的 `mihomo-bin` + Web 面板顶班，绝不耽误干活。

### 5. 装新客户端前清理顽固旧代理残留（消灭“关掉软件依然断网”）

如果你这台 Linux 桌面机以前折腾过其他代理软件，或者以前跟着旧教程往系统级配置文件里硬塞过全局代理变量，装新客户端前最好花一分钟做一次环境大扫除：
- **检查 GNOME 图形系统代理残留**：运行 `gsettings get org.gnome.system.proxy mode`。如果输出是 `'manual'` 而你此刻根本没开代理客户端，立刻执行 `gsettings set org.gnome.system.proxy mode 'none'` 恢复直连；
- **检查系统级环境变量残留**：排查 `/etc/environment` 以及 `/etc/profile.d/` 目录下是否残留着早年写死的 `http_proxy=http://127.0.0.1:7890`；如果有，果断删掉并注销重新登录，把代理控制权统一收回给 `~/.bashrc` 的按需函数或客户端开关；
- **检查端口与僵尸进程**：运行 `ss -tlnp | grep -E '7890|7897|10808'`，确认没有旧版残留内核进程锁死端口，再启动新装的 Clash Verge Rev 或 FlClash，能避开 90% 的莫名冲突。

---

## 三、无头服务器 / 纯命令行部署 Mihomo（生产级 `systemd` 常驻）

在实验室 GPU 服务器、树莓派、软路由小主机或纯命令行开发机上，**Mihomo 单文件二进制 + `systemd` 托管** 是最轻、最稳、也最符合 Linux 运维美学的方案。

### 步骤 1：选对 CPU 指令集架构（避开 `Illegal instruction` 经典大坑）
去 MetaCubeX/mihomo 官方 GitHub Releases 下载 Linux 二进制时，你会看到针对 `amd64` 竟然有好几个细分版本：`amd64-v1`、`amd64-v2`、`amd64-v3`、`amd64-compatible`。

**千万别随手下个 `v3` 就往老服务器或云虚拟机里扔**！`v3` 要求 CPU 支持 AVX2 指令集，一旦宿主机虚拟化没透传 AVX2，运行 `mihomo -v` 会直接甩你一脸 **`Illegal instruction (core dumped)`**。下载前花 2 秒查一下 CPU 支持的指令集：

```bash
grep -o 'avx2' /proc/cpuinfo | head -n 1
```
- 如果有输出 `avx2`：可以放心选性能更好的 `mihomo-linux-amd64-v3-*.gz`；
- 如果没有任何输出（或不确定）：老老实实选 **`mihomo-linux-amd64-compatible-*.gz`**（或者 `v1`），通用性 100%。ARM 服务器和树莓派 4/5 则选 `mihomo-linux-arm64-*.gz`。

下载后核对 `sha256sum`，解压并放入系统可执行路径：
```bash
sha256sum mihomo-linux-amd64-*.gz
gzip -d mihomo-linux-amd64-*.gz
chmod +x mihomo-linux-amd64-*
sudo mv mihomo-linux-amd64-* /usr/local/bin/mihomo
mihomo -v
```
看到正常输出版本号，说明二进制与指令集完全匹配。

### 步骤 2：拉取机场订阅并做好权限与控制器安全加固
准备一个专用配置目录 `/etc/mihomo`，用带 `clash.meta` UA 的 `curl` 拉取机场原生的 Mihomo YAML 订阅。如果你手头正在挑选对 Linux 无头与 Mihomo 协议栈（VLESS Reality、Hysteria2、Trojan/SS2022）支持完善的线路服务，可以参考站内口碑靠前的[光年梯](/articles/guangnianti-review/)（优惠码 `GNT80`）、[极连云](/articles/jilianyun-review/)（优惠码 `JLY888`）、[快狸](/articles/kuaili-review/)（优惠码 `kl888`），以及[速界](/articles/sujie-review/)（优惠码 `sujie888`）、[边缘节点](/articles/bianyuan-review/)（优惠码 `xk808`）、[可信云](/articles/kexinyun-review/)（优惠码 `kxy80`）等，均原生提供标准 Mihomo 订阅。

```bash
sudo mkdir -p /etc/mihomo
# 注意：命令前加一个空格（若开启 HISTCONTROL=ignorespace）或用完清理历史，避免订阅 Token 留在 ~/.bash_history
sudo curl -fsSL -A "clash.meta" "你的机场Mihomo订阅链接" -o /etc/mihomo/config.yaml
```

拉完配置文件，**立刻做三项安全卫生加固**（在实验室多用户共享 GPU 服务器上尤其重要！）：
1. **锁死文件读写权限**：执行 `sudo chmod 600 /etc/mihomo/config.yaml`，防止同一台机器上的其他普通账号 `cat` 走你的机场订阅密钥和节点信息；
2. **核查并锁死 `external-controller` 边界**：打开 `/etc/mihomo/config.yaml`，确保控制接口**只监听 `127.0.0.1:9090`**，并填上一个高强度随机字符串作为 `secret:`，**绝对禁止在服务器公网 IP 或校园网里监听 `0.0.0.0:9090` 还不设密码**；
3. **先跑一遍静态语法体检**：
   ```bash
   sudo /usr/local/bin/mihomo -t -d /etc/mihomo -f /etc/mihomo/config.yaml
   ```
   看到 `configuration file /etc/mihomo/config.yaml test is successful` 再继续下一步。

### 步骤 3：编写带预检与权限收敛的 `systemd` 服务单元
创建 `/etc/systemd/system/mihomo.service`：

```ini
[Unit]
Description=Mihomo (Clash Meta) Proxy Daemon
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
# 启动前自动校验 YAML 合法性，防止残缺配置导致无限重启循环
ExecStartPre=/usr/local/bin/mihomo -t -d /etc/mihomo -f /etc/mihomo/config.yaml
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo -f /etc/mihomo/config.yaml
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s
LimitNOFILE=65535
# 如需开启 TUN 模式，保留以下网络管理能力；纯 HTTP/SOCKS 代理模式可按需收敛
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW

[Install]
WantedBy=multi-user.target
```

重载配置、开启开机自启并立刻拉起服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo systemctl status mihomo
```
检查本地混合端口（查看 `config.yaml` 里的 `mixed-port`，通常为 `7890` 或 `7897`）是否已经在监听：
```bash
ss -tlnp | grep mihomo
```
实时排查日志只需要敲 `sudo journalctl -u mihomo -f`。

### 步骤 4：无头服务器慎开 TUN——防 SSH 失联与 `systemd-resolved` 冲突指南
在远程 SSH 管理的 Linux 服务器上，**90% 的场景根本不需要开 TUN 模式**！只让 Mihomo 监听本机 `127.0.0.1:7890`（或 `7897`），再按第四节配好 Shell、`apt`、`dockerd` 的代理，既稳定可控，又永远不会因为路由表异常把自己锁在服务器门外。

如果你确实在本地 Linux 工作站或自管软路由上需要给无头 Mihomo 开启 TUN，务必先核对三件事：
1. 确认内核存在 TUN 设备：`ls -l /dev/net/tun`（部分老旧 OpenVZ/LXC 容器未映射该设备，无法启 TUN）；
2. **切忌让 Mihomo 抢占系统 `53` 端口**：现代 Ubuntu / Debian / Arch 普遍运行着 `systemd-resolved` 监听 `127.0.0.53:53`。把 Mihomo 的 `dns.listen` 设为 `127.0.0.1:1053`，依靠 `tun.dns-hijack: [any:53, tcp://any:53]` 接管查询，能彻底避免和 `systemd-resolved` 撞端口或陷入 DNS 解析死循环；
3. **务必排除局域网、Docker 网桥和 SSH 来源网段**：在 `tun:` 配置块里保持 `strict-route: false`，把 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`（覆盖默认 Docker 网桥 `172.17.0.0/16`）全部写进 `route-exclude-address`，确保开完 TUN 后容器通信和局域网 SSH 稳如泰山。更多 Mihomo DNS、Sniffer 与 MRS 规则集进阶细节，可以配合精读[Clash Meta使用教程](/articles/clash-meta-tutorial/)。

### 步骤 5：科研党与共享集群救星——没有 `sudo` / `root` 权限的纯用户态部署

高校实验室的 GPU 训练服务器、企业共享跳板机往往不会给普通开发者开放 `sudo` 权限，你既改不了 `/etc/mihomo`，也动不了系统级 `/etc/systemd/system/`。但只要这台机器允许运行普通用户二进制，你依然可以舒舒服服地搭一套**完全隔离在自己家目录下的用户级 Mihomo 服务**：

1. **二进制与配置全部放进个人家目录**：
   ```bash
   mkdir -p ~/.local/bin ~/.config/mihomo
   # 把解压校验好的 mihomo 放进 ~/.local/bin/mihomo 并 chmod +x
   curl -fsSL -A "clash.meta" "你的机场Mihomo订阅链接" -o ~/.config/mihomo/config.yaml
   chmod 600 ~/.config/mihomo/config.yaml
   ```
2. **改掉默认端口，避免和同组师兄/同事撞车**：共享服务器上经常好几个人都在跑代理，默认 `7890` 和 `9090` 端口十有八九已经被别人占了。打开 `~/.config/mihomo/config.yaml`，把 `mixed-port` 改成一个你自己专属的高位端口（例如 `17890`），把 `external-controller` 改成 `127.0.0.1:19090` 并加上高强度 `secret`，同时确认 `allow-lan: false`（严禁让别人蹭你的端口）。
3. **用 `systemctl --user` 实现无 `sudo` 后台常驻**：
   创建 `~/.config/systemd/user/mihomo.service`：
   ```ini
   [Unit]
   Description=User Mihomo Proxy
   After=network-online.target

   [Service]
   Type=simple
   ExecStart=%h/.local/bin/mihomo -d %h/.config/mihomo -f %h/.config/mihomo/config.yaml
   Restart=on-failure
   RestartSec=5s

   [Install]
   WantedBy=default.target
   ```
   然后执行用户级启动命令：
   ```bash
   systemctl --user daemon-reload
   systemctl --user enable --now mihomo
   systemctl --user status mihomo
   ```
   （如果系统管理员没有禁用 `linger`，顺手执行一次 `loginctl enable-linger $USER`，就能保证你关闭 SSH 窗口后，你的用户级代理服务依然在后台静默保活，配合 `tmux` 挂通宵拉 HuggingFace 大模型权重稳如老狗；如果遇到无 systemd 的精简容器环境，用 `nohup ~/.local/bin/mihomo -d ~/.config/mihomo > ~/.config/mihomo/mihomo.log 2>&1 &` 配合 `tmux` 同样管用。）

### 步骤 6：无头环境必检的五个 `config.yaml` 关键安全与内网字段

拉取完机场订阅后，别直接闭着眼睛启动服务。无论你是 root 部署还是普通用户态部署，建议用 `vim` 或 `nano` 扫一眼 `config.yaml` 顶部，重点核实下面五个直接关系到安全性和内网连通的字段：

- **`mixed-port: 7897`**（或共享主机自定义高位端口如 `17890`）：确认本地混合监听端口没有和机器上已有的 Web 服务、数据库或同事的代理撞车；
- **`allow-lan: false`** 与 **`bind-address: 127.0.0.1`**：在云服务器、校园网和实验室共享机上，务必把代理入口锁死在本机回环地址，绝不允许局域网或公网扫描器连进来白嫖流量；
- **`external-controller: 127.0.0.1:9090`** + **`secret: "强随机密钥"`**：控制面板 API 同样严禁绑定 `0.0.0.0`，远程操作统一走后文介绍的 SSH 本地端口转发；
- **`mode: rule`**：确认处于规则分流模式而非 `global`，避免服务器访问国内软件源（清华/阿里云镜像）或公司内网接口时白白绕道海外；
- **`use-system-hosts: true`** 与内网直连规则：很多实验室和企业 Linux 服务器都在 `/etc/hosts` 里配了内部集群节点别名（比如 `gpu-node-01`、`gitlab.internal`），开启 `use-system-hosts: true` 并在 `rules` 顶部确保私有网段直连，能防止代理开启后集群内部互访莫名失效。

---

## 四、Linux 全层级代理打通指南：Shell、Git、APT/DNF 与 Docker

这是 Linux 新手最容易踩的认知盲区：**以为配完 `~/.bashrc` 就万事大吉了，结果 `sudo apt update`、`docker pull`、`docker build` 和 `git@github.com` 依然纹丝不动**。

原因很简单——在 Linux 的权限与进程隔离模型里，不同工具根本不共用同一套环境变量。先看懂这张“代理作用域矩阵”：

| 工具 / 操作场景 | 为什么不吃普通 Shell 环境变量？ | 正确配置落点 |
| :--- | :--- | :--- |
| `curl` / `wget` / `pip` / `uv` / `npm` / `go` / `git https` | 直接继承当前终端 Shell 环境 | `~/.bashrc` 或 `~/.zshrc` 中的 `proxy()` 函数 |
| `git@github.com:...`（Git SSH 协议） | SSH 协议不解析 `HTTP_PROXY` | `~/.ssh/config` 中配置 `ProxyCommand` 穿透 443 端口 |
| `sudo apt update`（Ubuntu / Debian） | `sudo` 出于安全默认清空当前用户环境变量 | `/etc/apt/apt.conf.d/99proxy.conf` 或命令行 `-o` 传参 |
| `sudo dnf update`（Fedora / RHEL） | 同上，`sudo` 重置环境变量 | `/etc/dnf/dnf.conf` 添加 `proxy=` 字段 |
| `docker pull`（拉取容器镜像） | 由后台 systemd 独立拉起的 `dockerd` 守护进程发起 | `/etc/systemd/system/docker.service.d/http-proxy.conf` |
| `docker build` / 容器内部联网 | 容器默认隔离在独立网络命名空间中，不继承 `dockerd` 代理 | `~/.docker/config.json` 的 `proxies` 或 `--build-arg` |

下面逐一给出可直接复制落地的配置（示例端口统一以 `7897` 演示，如果你的 `config.yaml` 用的是 `7890`，请按实际替换）。

### 1. Shell 环境变量（`~/.bashrc` / `~/.zshrc`）
把下面三个函数追加到 `~/.bashrc`（使用 Zsh 则写入 `~/.zshrc`）末尾：

```bash
# ===== Linux 终端代理快捷开关 =====
PROXY_PORT="7897"

proxy() {
  export http_proxy="http://127.0.0.1:${PROXY_PORT}"
  export https_proxy="http://127.0.0.1:${PROXY_PORT}"
  export all_proxy="socks5h://127.0.0.1:${PROXY_PORT}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local"
  export NO_PROXY="$no_proxy"
  echo "Linux proxy ON -> 127.0.0.1:${PROXY_PORT}"
}

unproxy() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "Linux proxy OFF"
}

proxy_status() {
  [ -n "$https_proxy" ] && echo "ACTIVE: $https_proxy" || echo "INACTIVE"
}
```

留意一个细节：`all_proxy` 这里写的是 **`socks5h://`** 而不是 `socks5://`，多出来的字母 `h` 代表把域名解析也一并交给代理节点处理，避免在本地触发 DNS 污染。执行 `source ~/.bashrc` 后，运行 `proxy` 再敲 `curl -I https://www.google.com` 验证即可。

> **Python 常见小坑提醒**：如果某些旧版 Python 脚本在运行 `pip` 或 `requests` 时报错 `Missing dependencies for SOCKS support`，是因为它读到了 `all_proxy=socks5h://...` 但环境里没装 `PySocks`。只需临时执行 `unset all_proxy ALL_PROXY`（只保留 HTTP/HTTPS 代理），立刻解决。

> **多语言后端工具链代理速查（Go / Rust / Node.js / Java）**：
> - **Go 与 Rust（`cargo`）**：原生识别 `HTTPS_PROXY` 与 `HTTP_PROXY`；如果之前在 Go 里配过国内 `GOPROXY=https://goproxy.cn,direct`，拉取私有或最新海外模块时确保 `GOPRIVATE` 配置准确再开 `proxy`。
> - **Node.js（`npm` / `pnpm` / `yarn`）**：现代版本默认读取 `HTTPS_PROXY`；但如果你在 Linux 上跑 Node 脚本用原生 `fetch` 调海外 API，需要注意原生 `fetch` 默认不读环境变量，要么给脚本显式传入代理 Agent，要么直接切到桌面/本机 TUN 模式接管。
> - **Java（Maven / Gradle）——最容易漏掉的例外**：JVM 进程**默认完全不读取 Linux 的 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量**！如果在 Linux 上编译大型 Java/Kotlin/Android 项目拉取 Maven Central 依赖卡死，必须在 `~/.gradle/gradle.properties` 中显式写入 `systemProp.http.proxyHost=127.0.0.1`、`systemProp.http.proxyPort=7897`（以及对应的 `https` 两行），或在命令行临时传入 `-Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=7897`。此外，如果你平时只让终端临时走代理，切忌把 `proxy` 命令直接写进 `~/.bashrc` 自动执行，否则一旦 Mihomo 停止运行，本机所有脚本都会因为连不上 `127.0.0.1:7897` 而连环报错。

### 2. 打通 Git SSH 协议（443 端口穿透）
在 Linux 开发机上使用 `git clone git@github.com:...` 时，编辑 `~/.ssh/config`（需确保系统已安装 `openbsd-netcat` 或 `socat`）：

```sshconfig
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  # 使用 OpenBSD netcat（Ubuntu/Debian 可 sudo apt install netcat-openbsd）
  ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
  # 如果系统装的是 socat，也可以改用下面这行：
  # ProxyCommand socat - PROXY:127.0.0.1:%h:%p,proxyport=7897
```

配置完执行 `ssh -T git@github.com`，看到欢迎提示就大功告成。

### 3. 包管理器代理（`apt` / `dnf` / `pacman`）
- **Ubuntu / Debian 的 `apt`**：
  - 临时用一次（最干净，不会忘关）：
    ```bash
    sudo apt -o Acquire::http::Proxy="http://127.0.0.1:7897/" -o Acquire::https::Proxy="http://127.0.0.1:7897/" update
    ```
  - 长期持久化：创建 `/etc/apt/apt.conf.d/99proxy.conf` 并写入：
    ```text
    Acquire::http::Proxy "http://127.0.0.1:7897/";
    Acquire::https::Proxy "http://127.0.0.1:7897/";
    ```
    *提示：如果某天停掉了代理服务，`apt` 会卡住，届时把该文件重命名为 `99proxy.conf.bak` 即可立刻恢复直连。*
- **Fedora / RHEL 的 `dnf`**：在 `/etc/dnf/dnf.conf` 的 `[main]` 段下添加 `proxy=http://127.0.0.1:7897`；或者临时运行 `sudo -E dnf update`（利用 `-E` 让 `sudo` 保留你当前 Shell 里的 `proxy` 变量）。
- **Arch Linux 的 `pacman`**：日常敲完 `proxy` 后直接执行 `sudo -E pacman -Syu` 即可让 `pacman` 继承当前终端的环境变量。

### 4. Docker 双层代理配置：`docker pull` + `docker build` 全打通
这是 Linux 服务器运维问得最多的问题，务必分清**守护进程层**和**容器构建层**：

**第一层：解决 `docker pull` 拉取 Docker Hub / `ghcr.io` 镜像超时**
为 `dockerd` 创建 systemd drop-in 覆写文件：
```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf <<'EOF'
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,*.internal"
EOF
sudo systemctl daemon-reload
sudo systemctl restart docker
# 验证配置是否已注入 dockerd
sudo systemctl show --property=Environment docker
```

**第二层：解决 `docker build`（镜像构建期）和容器内部联网**
配置完 `dockerd` 后你会发现 `docker pull` 飞快了，但一跑 `docker build` 里的 `RUN apt-get update` 或 `RUN pip install` 依然卡死！因为容器里看到的 `127.0.0.1` 是容器自己，不是宿主机。

最实用的工程解法有两种：
- **构建期临时透传（最安全，不暴露宿主机局域网端口）**：构建时加上 `--network=host` 并透传变量：
  ```bash
  docker build --network=host \
    --build-arg http_proxy=http://127.0.0.1:7897 \
    --build-arg https_proxy=http://127.0.0.1:7897 \
    -t my-app:latest .
  ```
- **统一配置 Docker 客户端自动注入**：如果你在宿主机 Mihomo 里允许了本地 `docker0` 网桥（通常为 `172.17.0.1`，注意用防火墙规则限制仅放行 `docker0` 接口而非公网网卡），可在 `~/.docker/config.json` 中写入：
  ```json
  {
    "proxies": {
      "default": {
        "httpProxy": "http://172.17.0.1:7897",
        "httpsProxy": "http://172.17.0.1:7897",
        "noProxy": "localhost,127.0.0.1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"
      }
    }
  }
  ```
  这样后续每次 `docker build` 和 `docker run` 都会自动带上宿主机网桥代理，极其省心。

### 5. 科研与 AI 开发高频工具链代理实战（VS Code Remote-SSH、Conda、HuggingFace）

在 Linux 工作站和 GPU 服务器上，跑通了基础 Shell 代理之后，还有四类开发和科研场景最容易在关键时刻卡壳：

- **VS Code Remote-SSH 远程连接下载 `vscode-server` 超时**：很多同学拿本地笔记本通过 VS Code Remote-SSH 连上实验室 Linux 服务器，结果一直卡在 `Downloading VS Code Server`。原因是远端初始化脚本默认走非交互式 Shell，根本读不到你写在 `~/.bashrc` 里的 `proxy` 函数！最省心的解法是在本地 VS Code 设置里搜索 **`remote.SSH.localServerDownload`**，把它改成 **`always`**——这样 VS Code 会直接用你本地电脑已经通畅的网络把服务端压缩包下好，再通过 SSH 通道传给远端 Linux 解压，彻底绕过远端下载卡死；连上之后，如果希望远端插件市场或 AI 补全走远端代理，在远端 `settings.json` 中填入 `"http.proxy": "http://127.0.0.1:7897"` 即可。
- **Conda / Mamba 环境创建慢**：`conda` 除了吃当前终端的 `http_proxy` / `https_proxy`，如果你希望它在不敲 `proxy` 时也能固定走代理，可以写入 `~/.condarc`：
  ```yaml
  proxy_servers:
    http: http://127.0.0.1:7897
    https: http://127.0.0.1:7897
  ```
  不过更推荐的做法依然是平时不写死在 `.condarc` 里，需要拉海外源包时先在终端敲 `proxy` 再执行 `conda install`，用完 `unproxy`，避免哪天停掉代理服务后连本地包检索都报错。
- **HuggingFace / PyTorch / `uv` 下载大型权重文件**：开启 `proxy` 后，`huggingface-cli download`、`pip`、`uv` 以及 `wget` 都会直接走你的本地代理端口。**重要实战提醒**：如果你在 `tmux` 或 `screen` 会话里挂着后台下载几十 GB 的模型权重，切记**先进 `tmux` 再在窗口内敲 `proxy`**（环境变量是按子进程继承的，先开 `tmux` 再在外面敲 `proxy` 不会传进已有的窗格里）；同时尽量挑选流量充裕、晚高峰吞吐稳的节点分组，避免跑半天中途断流。
- **把大流量国内源放进直连规则或 `no_proxy`**：如果你同时配置了清华、中科大或阿里云的 PyPI / APT / Docker 镜像源，在 `proxy` 开启状态下务必确保客户端处于 **规则（Rule）** 模式且国内域名库是最新的，这样拉取国内镜像站时会自动走 `DIRECT` 跑满机房百兆/千兆带宽，绝不会傻傻绕道海外节点白烧机场流量。

### 6. 顽固命令行与沙盒应用补位：`proxychains4`、Snap 与 Flatpak 避坑

即便配齐了环境变量，在 Linux 上偶尔还是会撞见两类“油盐不进”的软件：一类是压根不读取 `HTTP_PROXY` 的老旧闭源命令行程序，另一类是 Ubuntu 的 **Snap** 或跨发行版的 **Flatpak** 沙盒应用。

1. **用 `proxychains4` 临时包裹顽固命令行工具**：
   - 安装工具（Ubuntu/Debian 执行 `sudo apt install proxychains4`，Arch 执行 `sudo pacman -S proxychains-ng`），编辑 `/etc/proxychains4.conf`（或复制到个人目录 `~/.proxychains/proxychains.conf` 免 root 修改），把文件最底部的代理行改为 `socks5 127.0.0.1 7897`（注意注释掉默认的 `9050` 行），并保留 `proxy_dns` 防止本地 DNS 泄漏。
   - 以后遇到某个不认环境变量的命令行工具，直接在命令前面加上 `proxychains4 -q`（`-q` 代表静默模式，不刷屏输出日志）即可强制劫持它的网络调用。
   - **工程师避坑提醒**：`proxychains4` 的底层原理是靠 `LD_PRELOAD` 拦截 glibc 的动态链接网络函数，所以**它对静态编译的 Go 语言二进制程序（以及部分 Rust musl 静态二进制）通常无效**！遇到 Go 工具走不了代理，优先靠 `HTTP_PROXY` 环境变量或开启 TUN 虚拟网卡，别对着 `proxychains4` 死磕。
2. **Ubuntu 的 `snap` 商店与沙盒应用代理**：
   - 在 Ubuntu 上执行 `sudo snap install` 或 `snap refresh` 时，下载是由后台 `snapd` 守护进程执行的，同样不吃你的 Shell 环境变量。如果下载海外 Snap 包慢如蜗牛，可以直接给 `snapd` 单独指定代理：
     ```bash
     sudo snap set system proxy.http="http://127.0.0.1:7897"
     sudo snap set system proxy.https="http://127.0.0.1:7897"
     # 不用时随时取消：
     # sudo snap unset system proxy.http
     # sudo snap unset system proxy.https
     ```
3. **Flatpak 沙盒桌面应用**：Flatpak 应用在 GNOME / KDE 下如果发现不跟随系统代理，或者内部工具无法访问海外 API，最省心的办法是开启桌面客户端的 **TUN 模式**——三层虚拟网卡接管不受沙盒环境变量隔离影响，所有 Snap 和 Flatpak 应用都能一次性无感打通。

---

## 五、WSL2 零重复部署与无头服务器自动化运维

### 1. Windows 11 下的 WSL2：开启镜像网络无缝复用宿主机代理
如果你是在 Windows 11 的 WSL2（Ubuntu / Debian 子系统）里写 Linux 代码，**完全不需要在 WSL2 里折腾 Mihomo 和 systemd**！只需要在 Windows 宿主机上正常运行 Clash Verge Rev、FlClash 或 V2RayN，然后用记事本打开 Windows 用户目录下的 `%UserProfile%\.wslconfig`（不存在则新建），写入：

```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
```

在 Windows PowerShell 中执行 `wsl --shutdown` 重启子系统后，WSL2 就会进入**镜像网络模式**并自动继承宿主机的代理环境——宿主机切节点、改规则，WSL2 里的 `curl`、`git`、`apt` 和容器立刻同步生效，零维护负担。（如果仍停留在不支持镜像网络的旧版 Windows 10，则需在宿主机客户端打开“允许局域网连接”并放行 WSL 防火墙，在 WSL2 内将代理指向 `/etc/resolv.conf` 中的宿主机网关 IP）。

### 2. SSH 本地端口转发：零公网暴露管理远程 Web 面板
在无头 Linux 服务器上跑了 Mihomo 之后，想直观地测延迟、切换策略组或者看实时连接日志，**千万不要把 `external-controller` 改成 `0.0.0.0:9090` 裸奔到公网上**！

正确且零风险的做法是让服务器上的 `external-controller` 永远锁死在 `127.0.0.1:9090`，需要管理时在你自己的日常电脑（Windows / macOS）终端里执行一条 SSH 本地端口转发：

```bash
ssh -N -L 9090:127.0.0.1:9090 user@你的Linux服务器IP
```

保持这个终端开着，然后在你本机浏览器里打开任意兼容 Mihomo API 的 Web 面板（例如 Metacubexd 或 Zashboard），填入后端地址 `http://127.0.0.1:9090` 与你在服务器 `config.yaml` 中设置的 `secret`，就能像本地桌面端一样丝滑点击测速、切节点、查连接日志。管理完按 `Ctrl + C` 断开 SSH，隧道瞬间闭合，服务器公网防火墙一个多余端口都不用开。

> **极客加餐：连浏览器都懒得开？两行 `curl` 直接在 SSH 里切节点**
> 如果你在手机 SSH 客户端或者临时终端里只想快速切一下节点，可以直接通过本机回环调用 Mihomo 的 RESTful API（把 `你的Secret` 和策略组名按实际替换）：
> ```bash
> # 1. 查看指定策略组当前选中的节点与所有可选节点
> curl -s -H "Authorization: Bearer 你的Secret" "http://127.0.0.1:9090/proxies/Proxy" | grep -o '"now":"[^"]*"'
>
> # 2. 一键将策略组切换到指定节点（例如切换为 "日本-01"）
> curl -s -X PUT -H "Authorization: Bearer 你的Secret" -H "Content-Type: application/json" \
>   -d '{"name":"日本-01"}' "http://127.0.0.1:9090/proxies/Proxy"
> ```
> 写进自己的别名脚本后，在纯黑框终端里敲两个字母就能完成测速与换线，完全不依赖任何图形界面。

### 3. 带 `mihomo -t` 安全校验的无人值守定时更新脚本
机场节点偶尔会轮换入口 IP 或增删节点，在无头服务器上写个定时任务自动更新订阅非常方便，但千万别直接 `curl ... > /etc/mihomo/config.yaml && systemctl restart mihomo`——万一某天拉取超时下了个 0 字节空文件或者 HTML 报错页，直接覆盖进去就会把线上代理服务彻底搞挂！

标准的防炸服原子更新脚本 `/usr/local/sbin/update-mihomo-sub.sh` 应当像下面这样，**先下到临时文件 -> 用 `mihomo -t` 校验合法性 -> 校验通过才原子替换并重载**：

```bash
#!/usr/bin/env bash
set -euo pipefail

SUB_URL="你的机场Mihomo订阅链接"
TMP_CFG="/tmp/mihomo-sub-check.yaml"
TARGET_CFG="/etc/mihomo/config.yaml"

# 1. 拉取订阅到临时文件（带超时与失败退出）
curl -fsSL --connect-timeout 15 --max-time 60 -A "clash.meta" "$SUB_URL" -o "$TMP_CFG"

# 2. 校验临时文件非空且能通过 Mihomo 静态语法体检
test -s "$TMP_CFG"
/usr/local/bin/mihomo -t -d /etc/mihomo -f "$TMP_CFG"

# 3. 校验通过后才以 600 权限原子覆盖正式配置并重启服务
install -m 600 "$TMP_CFG" "$TARGET_CFG"
rm -f "$TMP_CFG"
systemctl restart mihomo
echo "[OK] Mihomo subscription updated and reloaded at $(date -Is)"
```

把脚本权限锁死为仅 root 可读写执行，防止订阅 URL 泄露：
```bash
sudo chmod 700 /usr/local/sbin/update-mihomo-sub.sh
```
然后放进 root 的 `crontab -e`（例如每周日凌晨 4 点更新一次：`0 4 * * 0 /usr/local/sbin/update-mihomo-sub.sh >> /var/log/mihomo-update.log 2>&1`），或者配成一个 `systemd timer`，从此彻底解放双手。

相比老式 `cron`，在现代 Ubuntu / Debian / Arch / Fedora 服务器上我更推荐用 `systemd timer` 来调度这份更新脚本：一来每次执行的完整标准输出和报错都会自动收进 `journalctl -u mihomo-update.service`，不用自己操心日志文件膨胀；二来加上 `Persistent=true` 后，就算服务器周末刚好断电关机错过了凌晨 4 点的触发窗口，下次开机也会自动补跑一次更新，且天然防止上一次未结束时重复拉起两个并发脚本。配合脚本内置的 `mihomo -t` 预检，就算某次机场临时维护返回了 502 页面，旧配置依然稳稳扛住线上流量，绝不会半夜把你的定时构建或爬虫任务搞崩。

> **无头服务器的“订阅更新不覆盖个人定制”终极解法**：很多运维同学发现，用脚本直接覆盖 `/etc/mihomo/config.yaml` 会把之前手改的 `secret`、高位端口（如 `17890`）和公司内网直连规则一并冲掉。在无头 Linux 上解决这个问题有两条极其优雅的工程路线：
> 1. **最推荐：用 `proxy-providers` 解耦架构**。自己写一份不到 100 行的固定 `/etc/mihomo/config.yaml`，里面锁死你的端口、`secret`、DNS、MRS 规则集和内网直连规则，只通过 `proxy-providers` 里的 `url:` 定时自动拉取机场节点列表（Mihomo 内核自己就能按 `interval: 43200` 自动刷新节点，甚至连外部 cron 脚本都省了！）。
> 2. **脚本后处理注入**：如果机场的原始配置自带了很复杂的定制策略组、不想重写骨架，可以在上面更新脚本的 `curl` 之后、`mihomo -t` 校验之前，用 `yq` 命令行工具把你的关键字段（如 `external-controller`、`secret`、`mixed-port`）和公司内网 `rules` 自动合并进 `$TMP_CFG`，再校验替换。这样每次拉完最新订阅，你的安全边界和内网规则都能 100% 完好无损。

### 4. 顺手划清边界：普通 Linux 开发机 vs 局域网透明旁路由（TProxy）

不少折腾完无头 Mihomo 的玩家，下一步就会动心：“我能不能顺手把这台 Ubuntu 服务器或者树莓派改造成全家共用的透明旁路由网关？”

从工程稳定性角度给你一句实在话：**生产开发机、实验室服务器千万不要顺手改成透明网关**！要把一台 Linux 主机做成局域网透明代理，需要开启内核 IP 转发（`net.ipv4.ip_forward=1`）、编写复杂的 `nftables` / `iptables` TProxy 规则、接管局域网 DHCP 或网关指向，一旦规则写漏极易引发广播风暴、Docker 网桥断联甚至拖垮同网段其他主机。如果你确实有给家里电视、游戏机、全屋设备做透明代理的需求，建议拿一台独立闲置的软路由小主机或树莓派，专门按 **OpenWrt + OpenClash/Nikki** 或独立 **sing-box TProxy** 方案隔离部署，把“日常写代码的 Linux 主机”和“家庭网络出口网关”彻底物理分开，出问题时排查和回滚都会轻松十倍。

---

## 六、Linux 常见疑难故障实战排查表与 5 条急救命令

在 Linux 终端排查网络问题，最大的爽点就是**一切状态皆透明，几条原生命令 30 秒必出真相**。先收藏下面 5 条急救命令：

```bash
# 1. 看 Mihomo 守护进程状态与最近报错日志
sudo systemctl status mihomo --no-pager && sudo journalctl -u mihomo -n 30 --no-pager

# 2. 看本地代理混合端口（7890 / 7897）有没有在监听、绑定在哪个网卡上
ss -tlnp | grep -E '7890|7897|9090'

# 3. 绕过环境变量，直接指定本地代理端口测海外连通与 TLS 握手细节
curl -v --proxy http://127.0.0.1:7897 https://www.google.com -o /dev/null

# 4. 看当前系统路由表（排查 TUN 是否抢占内网或 Docker 网桥路由）
ip route show

# 5. 看 systemd-resolved 当前 DNS 分配情况（排查 DNS 死循环）
resolvectl status
```

再对照下面这张 10 大高频坑速查表，基本覆盖了 95% 以上的 Linux 代理报错：

| 故障现象 | 高概率底层根因 | 工程师实操解法 |
| :--- | :--- | :--- |
| **1. 运行 `mihomo` 直接报 `Illegal instruction`** | 下载的 `amd64-v3` 需要 AVX2，但当前机器 CPU 不支持 | 改下官方 `mihomo-linux-amd64-compatible` 版本替换即可 |
| **2. TUN 模式启动失败或提示权限不足** | 缺少 `CAP_NET_ADMIN` 能力，或精简容器（OpenVZ/LXC）缺少 `/dev/net/tun` 设备 | 检查 `ls -l /dev/net/tun`；核对 systemd unit 中的 `AmbientCapabilities`；无 TUN 设备的容器改用纯 HTTP/SOCKS 代理 |
| **3. Wayland 下 Clash Verge 窗口白屏或找不到托盘** | WebKitGTK DMA-BUF 渲染兼容问题或 GNOME 缺少托盘扩展 | 启动加 `WEBKIT_DISABLE_DMABUF_RENDERER=1`；GNOME 启用 `AppIndicator` 扩展 |
| **4. 远程服务器开启 TUN 后 SSH 瞬间断连失联** | `tun.auto-route` + `strict-route` 接管了回包路由 | 远程服务器优先用纯端口代理不开 TUN；确需开 TUN 时关闭 `strict-route` 并把管理来源网段写进 `route-exclude-address` |
| **5. 开启代理后 `sudo apt update` 依然超时** | `sudo` 默认重置了用户的 `http_proxy` 环境变量 | 用 `sudo apt -o Acquire::http::Proxy=...` 传参或写入 `/etc/apt/apt.conf.d/99proxy.conf` |
| **6. `docker pull` 不走代理，或 `docker build` 内部断网** | `dockerd` 由 systemd 拉起不读 Shell 变量；构建容器隔离在独立网络命名空间 | 按第四节分别配好 `docker.service.d/http-proxy.conf`（管 pull）与 `--network=host --build-arg`（管 build） |
| **7. 开启 proxy 后 `ping google.com` 依然 100% 丢包** | `ping` 发的是三层 ICMP 包，HTTP/SOCKS 环境变量代理不转发 ICMP | 测代理连通永远用 `curl -I` 或 `curl -x`，不要拿 `ping` 判死刑 |
| **8. 局域网/内网服务在开 `proxy` 后报错连不上** | 漏配了 `no_proxy`，把内网请求也塞进了海外节点 | 在 `proxy()` 函数中补全 `no_proxy="localhost,127.0.0.1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"` |
| **9. 拉取订阅或 `curl` 提示 TLS 证书校验失败** | 系统时钟偏差超过 1 分钟，或精简版 Docker/Linux 缺少根证书包 | 同步 NTP 时间（`timedatectl`），并安装 `ca-certificates` 软件包 |
| **10. 订阅拉取超时或全组节点测速失败** | 订阅域名本地直连受阻、机场套餐过期或出口波动 | 对照[订阅更新失败排查](/articles/airport-subscription-failed-troubleshooting/)与[节点连不上排查指南](/articles/airport-connection-failed-troubleshooting/)逐段定位 |

### Linux 服务器与工作站代理安全审计 4 条底线

Linux 机器常常承载着代码仓库、SSH 私钥、数据库凭证甚至生产业务，部署代理服务时务必守住下面四条安全红线：

1. **防火墙默认封死所有代理与控制端口的外部入站**：无论你用的是 Ubuntu 的 `ufw` 还是 CentOS/Fedora 的 `firewalld`，都绝对不要对公网放行 `7890`、`7897`、`9090` 等代理端口。用 `sudo ss -tlnp` 定期巡检，确认这些端口的监听地址都是 `127.0.0.1` 而不是 `*:` 或 `0.0.0.0:`。
2. **清理 Shell 历史记录里的明文订阅链接**：刚用 `curl` 拉完订阅链接后，顺手检查一下 `~/.bash_history` 或 `~/.zsh_history`，把包含机场订阅 Token 的那一行历史记录删掉，防止日后误共享配置或主机被低权限账号窥探。
3. **公共或多用户主机严禁开启 `allow-lan: true`**：哪怕是在实验室内部局域网，开启局域网开放代理也极易被同网段脚本扫描利用，既可能迅速刷光你的机场月度流量，还可能让别人的异常流量落到你的节点账单上。
4. **保留一份离线配置备份并开启日志轮转**：无头服务器如果长期跑 `journalctl` 或自定义更新日志，记得把 `log-level` 保持在 `info` 或 `warning`（不要长期开 `debug` 把系统盘写爆），同时将你调好的规则覆写片段妥善备份，重装系统时三分钟就能精准复原。另外，长期运行的虚拟机或双系统 Linux 机器偶尔会出现系统时钟漂移，顺手运行 `timedatectl status` 确认 `System clock synchronized: yes`，能避免时间偏差超过 60 秒导致 VLESS Reality / VMess / TLS 握手全部诡异失败。

---

## 七、Linux 上线前 8 项验收清单

无论你是 Ubuntu 桌面用户还是无头服务器运维，配置完成后花一分钟逐项打勾，确保整套环境稳健上线：

- [ ] 安装包或二进制均来自官方 GitHub Releases 且通过 `sha256sum` 校验，CPU 架构与指令集完全匹配；
- [ ] 无头部署的 `/etc/mihomo/config.yaml` 权限已收紧为 `600`，定时更新脚本权限为 `700` 且自带 `mihomo -t` 静态校验；
- [ ] `external-controller` 严格仅监听 `127.0.0.1:9090` 并设置了强 `secret`，公网与局域网零裸露，远程管理仅通过 SSH 端口转发进行；
- [ ] `systemd` 服务状态为 `active (running)`，重启机器后能自动拉起，无端口抢占与 `systemd-resolved` 冲突；
- [ ] `~/.bashrc` / `~/.zshrc` 已配置 `proxy` / `unproxy` 快捷函数并包含完整 `no_proxy` 内网段排除，实测 `curl -I https://www.google.com` 正常返回；
- [ ] Git SSH 443 穿透（`ssh -T git@github.com`）、`apt`/`dnf` 以及 `docker pull` 均按需验证畅通；
- [ ] 桌面端 Wayland 渲染与托盘图标正常；WSL2 环境下已启用镜像网络免去重复部署；
- [ ] 局域网设备、Docker 容器网桥（`172.17.0.0/16`）与远程 SSH 管理连接均不受代理或路由规则干扰。

---

## 八、结语

在 Linux 上用好 **Linux机场** 服务，精髓就在于**因地制宜、边界清晰**：有桌面就用 **Clash Verge Rev / FlClash** 省心管理，无头服务器和实验室 GPU 机就用 **Mihomo + systemd** 静默常驻，WSL2 就开镜像网络直接白嫖宿主机；再把 Shell、Git SSH、`apt`/`dnf` 和 Docker 守护进程这几层代理作用域理顺，守住文件权限 `600` 和 `127.0.0.1` 控制器边界，这套环境跑上一两年都稳如磐石。

如果你想进一步打磨 Mihomo 的 MRS 二进制规则集、DNS 防泄漏与策略组容差，推荐继续阅读[Clash Meta使用教程](/articles/clash-meta-tutorial/)；如果你平时同时使用 macOS 或 Windows，也可以延伸查阅[Mac机场客户端指南](/articles/mac-airport-clients-guide/)、[Windows机场客户端指南](/articles/windows-airport-clients-guide/)与[新手使用指南](/guides/)。
