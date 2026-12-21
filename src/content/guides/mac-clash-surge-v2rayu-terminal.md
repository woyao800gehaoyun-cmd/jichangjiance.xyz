---
title: "Mac苹果电脑科学上网终极教程2026：Clash Verge、Surge Mac、小火箭、v2rayU与终端代理｜机场检测"
description: "2026 macOS代理客户端完全指南：覆盖M系列与Intel芯片Clash Verge Rev安装与TUN增强模式、Surge Mac进阶网关、Shadowrocket Mac与v2rayU配置，以及Terminal终端Git/Brew/SSH代理设置。"
h1: "Mac 苹果电脑代理客户端终极教程 2026：Clash Verge、Surge Mac、v2rayU 与终端代理"
summary: "Mac 用户免费首选 Clash Verge Rev（区分 Apple Silicon 与 Intel 安装包），重度开发者与果粉进阶推荐 Surge Mac。本文一并解决 macOS 无法打开安全提示与 Terminal 终端 Git/Homebrew/SSH 代理配置。"
lastmod: "2026-12-21"
pubDate: "2026-12-21"
keywords: ["Mac科学上网教程", "Clash Verge Mac教程", "Surge Mac教程", "Mac终端代理", "v2rayU教程", "Shadowrocket Mac"]
category: "使用教程"
platform: "macOS"
order: 3
faq:
  - q: "Mac 打开 Clash Verge Rev 提示“已损坏，无法打开。你应该将它移到废纸篓”怎么办？"
    a: "这不是安装包损坏，而是 macOS Gatekeeper 对未经过苹果公证（Notarization）的开源软件加了隔离标记（com.apple.quarantine）。打开系统自带的“终端”，执行 sudo xattr -cr \"/Applications/Clash Verge.app\" 并输入开机密码即可正常打开。"
  - q: "Apple Silicon（M1/M2/M3/M4）和 Intel Mac 应该分别下载哪个版本的安装包？"
    a: "在终端输入 uname -m 查看芯片架构：返回 arm64 代表 Apple Silicon（M 系列芯片），应下载文件名带 aarch64.dmg 或 arm64.dmg 的安装包；返回 x86_64 代表老款 Intel Mac，应下载带 x64.dmg 或 amd64.dmg 的安装包。千万不要混装，否则要么无法启动，要么被迫走 Rosetta 2 转译导致耗电发热。"
  - q: "为什么 Mac 浏览器已经能正常访问 Google，但终端里的 brew install、git clone 和 curl 依然超时？"
    a: "因为大多数代理软件默认只修改 macOS 的“系统代理（System Proxy）”，浏览器会读取系统代理设置，但终端命令行工具（curl、git、brew、ssh、pip、docker）默认不理会系统代理。解决办法有两个：要么在客户端开启 TUN 虚拟网卡/增强模式全局接管流量，要么在 ~/.zshrc 中配置 http_proxy、https_proxy 与 all_proxy 环境变量。"
  - q: "M 系列芯片 Mac 直接在 App Store 装已购的 Shadowrocket（小火箭）好用吗？"
    a: "能用，而且如果你在 iPhone 上已经买过小火箭，M1 及以上芯片的 Mac 登录同一个外区 Apple ID 可以在 App Store 已购列表里免费下载。但它是 iOS 应用套壳运行，无法优雅地向本地终端暴露独立代理端口，分流日志和快捷键体验也远不如原生 macOS 客户端，只建议轻度网页浏览用户临时替代，重度用户还是首选 Clash Verge Rev 或 Surge Mac。"
  - q: "Clash Verge Rev 的 TUN 模式和 Surge Mac 的增强模式会和公司 VPN、Tailscale 冲突吗？"
    a: "会的。TUN/增强模式都会在 macOS 上接管虚拟网卡（utun）和默认路由表，与 WireGuard、Tailscale、ZeroTier 或企业 Cisco AnyConnect 同时开启时容易出现内网失联或 DNS 解析死循环。实操中需要在代理配置里把内网网段（如 100.64.0.0/10、10.0.0.0/8）加入 skip-proxy 或 tun.route-exclude-address 排除列表。"
  - q: "退出 Clash Verge Rev 后，Mac 浏览器连国内网站都打不开了怎么恢复？"
    a: "这是因为客户端异常闪退或被强制退出（Command+Q 没走完清理流程），导致 macOS 系统网络设置里的 HTTP/HTTPS 代理开关依然指向已经关闭的 127.0.0.1:7897。打开系统设置 -> 网络 -> 当前 Wi-Fi -> 详细信息 -> 代理，把网页代理和安全网页代理手动关掉即可，或者在终端用 networksetup 命令一键关闭。"
---

用 Mac 写代码或者日常办公，最让人抓狂的网络瞬间往往不是“完全连不上”，而是那种半通不通的割裂感：Safari 和 Chrome 打开 YouTube 秒播 4K，切到终端敲一行 `brew update` 却卡死十分钟；Cursor 里的 AI 补全动不动转圈报错；或者刚从 GitHub 下载了最新的 Clash 客户端，双击直接弹出一个冷冰冰的“应用已损坏，请移到废纸篓”。

在 macOS 上折腾代理工具，和 Windows 的逻辑差别很大。苹果生态既有 Apple Silicon（M1/M2/M3/M4）和 Intel 两套芯片架构的包体区分，又有严格的 Gatekeeper 安全隔离机制、系统代理与虚拟网卡（`utun`）双轨路由，以及开发者绕不开的 Shell 终端、Git SSH、Docker 守护进程和局域网 Apple TV 共享需求。

这篇文章按我自己在 M1 Max 和 M3 Pro 之间来回折腾好几年的真实工作流来写，不讲空泛概念，直接覆盖五块核心内容：全平台客户端怎么选、**Clash Verge Rev** 从零安装到 TUN 接管全系统、**Surge Mac** 增强模式/Ponte/Gateway 进阶玩法、**Shadowrocket Mac 商店版与 v2rayU** 轻量方案，以及开发者必看的 **Terminal 终端代理终极配置**。

---

## 一、Apple Silicon 与 Intel Mac 代理客户端选型终极对比

先别急着挨个装软件。macOS 上主流代理客户端就五个，各自定位非常清晰，选错了要么功能过剩白花钱，要么三天两头断连折腾自己。

### 1.1 五款主流 Mac 客户端横向对比

| 客户端 | 授权方式 | 核心内核 | M 系列原生 | TUN / 增强模式 | 终端与开发友好度 | 适用人群 |
| --- | --- | --- | --- | --- | --- | --- |
| **Clash Verge Rev** | 免费开源 | Mihomo (Clash.Meta) | 原生 `aarch64` | 支持（需装服务模式） | 极高（独立端口 + TUN） | 90% Mac 用户的免费首选 |
| **Surge Mac** | 付费买断（约 \$49.99 起） | 自研高性能引擎 | 原生通用包 | 极强（VIF 虚拟网卡） | 顶级（抓包/重写/网关） | 开发者、重度果粉、多设备局域网共享 |
| **Shadowrocket Mac** | 复用 iOS 已购（\$2.99） | 自研引擎 | 仅限 M 系列 | 系统 VPN 通道 | 较弱（iOS 沙盒限制） | 轻度浏览、不想折腾配置的苹果用户 |
| **v2rayU** | 免费开源 | Xray-core | 原生支持 | 不支持（仅系统代理） | 中等（仅 HTTP/SOCKS5） | 极简主义、只用基础节点的老用户 |
| **sing-box (SFM)** | 免费开源（App Store / GitHub） | sing-box | 原生支持 | 原生 NetworkExtension | 高（需手写 JSON/订阅转换） | 极客玩家、全平台统一 sing-box 配置 |

### 1.2 为什么芯片架构必须先分清？

2020 年底之后发布的 Mac 全部搭载 Apple Silicon（M1、M2、M3、M4 系列，ARM64 架构），而更早的机型是 Intel 处理器（x86_64 架构）。代理软件属于全天候挂在后台吃网络中断的常驻进程，如果你在 M 系列 Mac 上误装了 Intel 版本的客户端，虽然 macOS 可能会通过 Rosetta 2 转译强行跑起来，但有两个直接后果：

1. **待机耗电飙升**：网络包转发频率高，转译层会让 CPU 持续保持高唤醒，合盖一晚掉电 15% 很常见。
2. **内核与服务模式报错**：Clash Verge Rev 的 Service Mode 守护进程和 TUN 驱动对架构极其敏感，装错版本会直接提示内核启动失败或权限异常。

不确定自己电脑芯片的，打开“终端”输入 `uname -m` 回车：显示 `arm64` 就是 M 系列芯片，显示 `x86_64` 就是 Intel 芯片。

### 1.3 选型直接给结论

- **绝大多数 Mac 用户，直接装 Clash Verge Rev**。它是目前开源社区维护最活跃的 Clash 桌面端，基于 Tauri（Rust）构建，比早年 Electron 套壳的 Clash for Windows 省内存得多。底层跑的是 Mihomo（原 Clash.Meta）内核，完整支持 VLESS Reality、Hysteria2、TUIC、AnyTLS 等 2026 年主流抗封锁协议。
- **预算充足的开发者和苹果全家桶用户，一步到位 Surge Mac**。Surge 不是单纯的翻墙工具，而是一套完整的 macOS 网络调试工具箱。它的内存控制、休眠唤醒恢复速度、局域网 Gateway 旁路由模式、Ponte 异地组网以及 HTTP/HTTPS 抓包能力，在 macOS 上至今没有真正意义上的平替。
- **只想临时查资料、平时主力在 iPhone 上用小火箭的 M 芯片用户**，可以直接在 Mac App Store 里把已购的 Shadowrocket 装下来应急。
- **讨厌 Clash 复杂的 YAML 规则集、手里只有几条基础节点**，装个轻量级的 v2rayU 够用。

### 1.4 机场订阅源与 Mac 客户端的兼容性

不管客户端多强，底层的节点和订阅配置才是决定日常体验的下限。在 Mac 上配合 Clash Verge Rev 或 Surge Mac 使用时，最省心的机场需要同时满足三个条件：**原生提供 Mihomo/Clash 订阅与 Surge 托管配置**、**具备晚高峰不丢包的 IEPL/IPLC 专线**、**提供干净的原生 IP 解锁 Claude/OpenAI/Gemini**（Mac 开发者用 Cursor 和 API 非常吃 IP 纯净度）。

结合我们长期在 macOS 环境下的实测监控（更多横向对比可直接看 [2026 稳定 Clash 机场推荐榜单](/clash-airport/)），目前最推荐以下两家作为 Mac 主力与备用组合：

1. **主力首选：光年梯（排名第 1）**
   - 特点：全线 IEPL 专线传输，原生同时提供 Clash（Mihomo）与 Surge 托管订阅，导入后策略组（自动测速、AI 专用、流媒体解锁、港台日新美分组）全部预配好，不用自己手搓规则。晚高峰拉取 GitHub 大仓库、下载 Xcode 模拟器镜像或使用 Claude Code 基本满速无断流，且对 ChatGPT、Claude、Gemini 的风控拦截率极低。
   - 注册直达：[光年梯官网通道](https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu)（下单输入优惠码 `GNT80` 享 8 折），详细测速报告见 [光年梯深度评测](/jichang/guangnian/)。
2. **高性价比与稳态备选：极连云（排名第 2）**
   - 特点：多入口 BGP 中转配合专线落地，对 Hysteria2 和 VLESS Reality 协议适配极佳，在弱网环境（比如咖啡馆公共 Wi-Fi、高铁热点下用 MacBook 移动办公）抗丢包能力很突出。套餐门槛低、流量给得大方，既适合预算有限的同学做主力，也适合开发者买个小流量包放在 Surge 里当 Fallback 故障转移备份。
   - 注册直达：[极连云官网通道](https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW)（下单输入优惠码 `JLY888` 享专属折扣），完整数据见 [极连云深度评测](/jichang/jilian-cloud/)。

---

## 二、Clash Verge Rev Mac 完整安装与 TUN 增强模式教程

Clash Verge Rev 是原 Clash Verge 停更后的社区接力版，目前在 GitHub 上持续迭代，也是 macOS 平台生态最完善的免费客户端。下面按实操顺序一步步走完，把新手最容易卡住的几个坑一次排清。

### 2.1 下载对应芯片架构的安装包

前往 Clash Verge Rev 的 GitHub Releases 页面（`clash-verge-rev/clash-verge-rev`），在最新版本的 Assets 列表里找到 `.dmg` 文件：

- **M1 / M2 / M3 / M4 芯片 Mac**：下载 `Clash.Verge_x.x.x_aarch64.dmg`
- **Intel 芯片 Mac**：下载 `Clash.Verge_x.x.x_x64.dmg`

下载完成后双击挂载 `.dmg`，把 `Clash Verge.app` 拖进右侧的 `Applications`（应用程序）文件夹即可。

> **注意**：千万不要直接从挂载的 DMG 磁盘映像里双击运行！否则后续安装 Service Mode（服务模式）和更新内核时，会因为只读卷权限直接报错。

### 2.2 解除 macOS “已损坏，无法打开” 安全拦截

拖进应用程序后，第一次打开 Clash Verge Rev，99% 的 macOS Sonoma / Sequoia 用户都会撞上苹果 Gatekeeper 的拦截弹窗，常见提示有两种：

- “**Clash Verge 已损坏，无法打开。你应该将它移到废纸篓。**”
- “**无法打开“Clash Verge”，因为 Apple 无法检查其是否包含恶意软件。**”

这是因为开源作者没有每年花钱买苹果开发者证书去做官方 Notarization 公证，macOS 浏览器下载文件时会自动给它打上一个 `com.apple.quarantine` 隔离扩展属性。

**最彻底、一行解决的方法**：打开聚焦搜索（`Command + Space`），输入“终端（Terminal）”回车，复制粘贴下面这条命令并回车：

```bash
sudo xattr -cr "/Applications/Clash Verge.app"
```

终端会提示输入 `Password:`，此时直接盲打你的 Mac 开机密码（屏幕上不会显示星号或任何字符，属于正常安全机制），输完回车。命令执行完毕没有任何报错信息，就说明隔离标记已经清除。

如果系统还弹出一次“无法验证开发者”，打开 **系统设置 -> 隐私与安全性**，往下滑到“安全性”一栏，点击 **仍要打开**，输入密码或按 Touch ID 即可永久放行。

### 2.3 导入机场订阅与基础设置

打开 Clash Verge Rev 后，界面非常清爽。

1. **获取订阅链接**：登录你的机场后台（例如 [光年梯](/jichang/guangnian/) 或 [极连云](/jichang/jilian-cloud/)），在仪表盘找到“一键导入 Clash”或“复制 Clash 订阅链接”。建议直接复制链接手动粘贴，避免浏览器 URL Scheme 唤起失败。
2. **导入配置**：在 Clash Verge Rev 左侧菜单点击 **订阅（Profiles）**，把链接粘贴到顶部的输入框，点击 **导入（Import）**。
3. **激活与定时更新**：导入成功后，**务必单击选中刚生成的配置卡片**（卡片左侧出现高亮边框才代表生效）。接着右键点击该卡片选择 **编辑信息（Edit Info）**，把更新间隔设置为 `720`（每 12 小时自动拉取一次最新节点），防止机场更换落地 IP 后自己手动忘更。
4. **选择代理模式与节点**：
   - 切到左侧 **代理（Proxies）** 页面，顶部建议始终保持 **规则（Rule）** 模式（国内网站直连，海外网站走代理；只有在排查特定网站漏分流时才临时切 **全局 Global**）。
   - 点开主策略组（通常叫“节点选择”或“Proxy”），点击右侧的闪电图标批量测速，选一个延迟低（比如香港、台湾、新加坡、日本 30ms–80ms）且稳定的节点。
5. **开启系统代理**：切到左侧 **设置（Settings）**，打开 **系统代理（System Proxy）** 开关，并顺手把 **开机自启** 和 **静默启动** 勾上。此时顶部菜单栏会出现小猫咪图标，打开 Safari 或 Chrome 测试访问 Google，应该就能秒开了。

### 2.4 核心进阶：开启服务模式（Service Mode）与 TUN 模式

只开“系统代理”，其实只解决了一半问题。macOS 上大量底层工具和跨平台应用根本不读取系统代理设置——比如终端里的 `curl`、`git`、`brew`、`docker`，还有部分 Electron 应用、游戏客户端（Steam 下载、Discord 语音 UDP 流量）以及邮件客户端。

想让整台 Mac 的所有 App 统一走 Clash 分流规则，必须开启 **TUN 虚拟网卡模式**。在 macOS 上开 TUN 不能直接硬点开关，正确步骤如下：

1. 进入左侧 **设置（Settings）**，找到 **服务模式（Service Mode）**，点击右侧的盾牌图标或 **安装（Install）**。
2. 系统会弹出管理员权限确认框，输入开机密码或按 Touch ID。它会在 `/Library/LaunchDaemons` 注册一个高权限后台守护服务，专门负责创建和接管 `utun` 虚拟网卡。
3. 等服务模式右侧变成**绿色小盾牌（已激活）**后，重启一次 Clash Verge Rev（或者直接生效）。
4. 回到设置页面，打开 **虚拟网卡模式（TUN Mode）** 开关。此时你可以点开 TUN 模式旁边的设置齿轮，确认以下几个关键参数：
   - **堆栈（Stack）**：macOS 下首选 `mixed` 或 `system`。`system` 吞吐性能最高、CPU 占用低；如果发现部分 App 连接超时，切回 `mixed` 兼容性最好。
   - **DNS 劫持（DNS Hijack）**：保持默认 `any:53`，确保所有应用的 DNS 请求都被 Mihomo 内核接管，彻底杜绝 DNS 污染。
   - **严格路由（Strict Route）**：日常使用建议开启，防止部分流量绕过虚拟网卡泄漏。
   - **自动配置路由与接管**：保持开启。

开启 TUN 模式后，你可以立刻打开终端敲一句 `curl -I https://www.google.com`，你会发现哪怕完全没配置任何终端环境变量，请求也直接返回 `HTTP/2 200` 了！

### 2.5 Clash Verge Rev 在 Mac 上的三个高频避坑点

1. **和 Tailscale / ZeroTier / 公司 VPN 冲突怎么办？**
   TUN 模式会接管全局路由表，如果你同时开着 Tailscale 远程连公司内网或者家里 NAS，可能会发现 `100.x.x.x` 突然 ping 不通了。解决办法是在左侧 **订阅** 里右键当前配置 -> **编辑扩展脚本 / 覆写配置**（或者在设置里的 TUN 配置中），把内网网段加进排除路由：
   ```yaml
   tun:
     route-exclude-address:
       - 192.168.0.0/16
       - 10.0.0.0/8
       - 172.16.0.0/12
       - 100.64.0.0/10
   ```
   这样局域网和 Tailscale 流量就会完全绕开 Clash 虚拟网卡，互不打架。

2. **Fake-IP 导致本地开发或内网域名解析异常**
   Mihomo 默认的 DNS 模式是 `fake-ip`，它会给域名临时分配一个 `198.18.0.x` 段的假 IP 以加速分流。但如果你在公司内网访问自定义域名（比如 `gitlab.company.local`）或者跑某些校验真实 IP 的软件，就会报错。把公司内网域名加到 `fake-ip-filter` 白名单里（如 `*.company.local`、`+.lan`、`+.local`），就能让它走真实 DNS 解析。

3. **强退软件后系统代理残留导致彻底断网**
   如果你不小心用“活动监视器”强杀了 Clash Verge Rev，它来不及把系统代理关掉，浏览器访问百度都会提示“无法连接到代理服务器”。除了去系统设置里手动关闭外，记住下面这组终端命令，一行就能急救（假设你用的是 Wi-Fi）：
   ```bash
   networksetup -setwebproxystate "Wi-Fi" off
   networksetup -setsecurewebproxystate "Wi-Fi" off
   networksetup -setsocksfirewallproxystate "Wi-Fi" off
   ```

### 2.6 进阶玩法：用“全局扩展配置”锁定 AI 规则，更新订阅不丢失

很多人在 Clash Verge Rev 里直接右键当前订阅点“编辑文件”去改 YAML 规则，结果过了十二小时订阅自动更新，自己辛苦加的公司内网白名单和 AI 强制分流规则全被机场服务器覆盖清空了。

正确的做法是在左侧 **订阅（Profiles）** 界面，右键对应的配置卡片选择 **编辑规则（Edit Rules）**，或者直接修改底部自带的 **全局扩展覆写配置（Merge）** 和 **全局扩展脚本（Script）**。通过覆写机制，每次机场更新完最新节点后，Clash Verge Rev 会自动把你的自定义规则叠加到最前面，永远不会被覆盖。

举个 Mac 开发者最常用的实战场景：日常网页和 GitHub 走低延迟香港节点，但 Claude、OpenAI、Cursor、Gemini 必须强制走美国或日本原生节点（避免香港 IP 触发地区限制），同时公司内部域名全部直连。你可以在“全局扩展配置（Merge）”里加上 `prepend-rules`：

```yaml
prepend-rules:
  # 公司内网域名优先直连，避免走代理导致无法访问内网测试环境
  - DOMAIN-SUFFIX,internal.company.com,DIRECT
  - IP-CIDR,10.20.0.0/16,DIRECT,no-resolve
  # 强制把主流 AI 编程与对话域名定向到专门的 AI 策略组
  - DOMAIN-SUFFIX,anthropic.com,AI专用
  - DOMAIN-SUFFIX,claude.ai,AI专用
  - DOMAIN-SUFFIX,cursor.sh,AI专用
  - DOMAIN-SUFFIX,openai.com,AI专用
  - DOMAIN-SUFFIX,googleapis.com,AI专用
```

写完保存后，切回“代理”页面，把“AI专用”策略组指向机场里的美西或日本原生节点（比如 [光年梯](/jichang/guangnian/) 订阅里自带的 AI 专用分组），从此写代码、查资料、连内网三不误，彻底告别手动切节点的烦恼。

---

## 三、Surge Mac 进阶配置指南：增强模式、Ponte、Gateway 与抓包调试

如果说 Clash Verge Rev 是够用、好用的免费全能工具，那 **Surge Mac** 就是 macOS 网络工程领域的天花板。它采用买断制收费（单设备授权 \$49.99，三设备 \$69.99，五设备 \$99.99，后续大版本可选续订软件更新），价格不便宜，但用过一段时间后，几乎所有重度 Mac 开发者都会觉得这笔钱花得极值。

它的核心价值不在“多快”，而在于**极致的稳定性**（Mac 合盖休眠三天再掀开，毫秒级恢复连接从不假死）和**独一档的生态级功能**。

### 3.1 导入托管配置与端口习惯

安装 Surge Mac 后，最省事的用法是直接导入机场提供的 **Surge 托管配置（Managed Configuration）**：

1. 点击顶部菜单栏的 Surge 图标 -> **配置 -> 从 URL 安装配置**。
2. 粘贴机场后台的 Surge 订阅链接（比如光年梯和极连云都直接提供针对 Surge 5 优化的托管配置，自带完整的国内外分流规则、广告拦截和流媒体分组）。
3. 勾选“设为系统代理”，Surge Mac 默认监听两个本地端口：
   - **HTTP 代理端口**：`6152`
   - **SOCKS5 代理端口**：`6153`

如果你习惯自己维护一套规则，但又想自动同步机场节点，推荐使用 **外部策略组（External Policy Group / `policy-path`）** 的写法：主配置文件放在自己本地（或 iCloud Drive 同步给 iPhone/iPad 的 Surge iOS），在 `[Proxy Group]` 里通过 `policy-path=你的机场Surge订阅链接, update-interval=43200` 动态拉取节点列表。这样既能保留自己的分流习惯和自定义脚本，又不用每次机场换节点就重新导入配置。

### 3.2 增强模式（Enhanced Mode）深度解析

Surge Mac 的“增强模式”本质上和 Clash 的 TUN 模式类似，都是通过接管虚拟网络接口（VIF）来拦截本机所有 TCP/UDP 流量。但它针对 macOS 的网络栈做了极其细致的优化：

- 在主界面直接打开 **增强模式（Enhanced Mode）** 开关（首次开启需要安装一个系统辅助工具 Helper）。
- **DNS 零泄漏与极速响应**：开启后 Surge 会接管系统 DNS（指向 `198.18.0.2`），并支持并发查询多个加密 DNS（DoH/DoQ），命中本地缓存直接毫秒级返回。
- **不破坏 AirDrop 与 Continuity（接力）**：很多开源 TUN 客户端开了之后，Mac 和 iPhone 之间的隔空投送、通用剪贴板、iPhone 镜像偶尔会失灵。Surge 内置了对苹果 Bonjour 和私有局域网协议的精细放行规则，开着增强模式也能丝滑使用全套苹果生态互联。

### 3.3 Surge Gateway（网关模式）：让局域网设备零配置共享代理

这是我最喜欢 Surge Mac 的杀手级功能，尤其适合家里有一台常年开机的 **Mac mini** 或插电放在桌上的 MacBook。

你家里肯定有这些设备：Apple TV（想看 Netflix / YouTube / Infuse 刮削）、PS5 / Nintendo Switch（联机下载加速）、或者不想折腾客户端的家人手机和智能电视。传统做法是折腾软路由（OpenWrt）或者买专门的旁路由盒子，但如果你已经有一台 Mac 和 Surge Mac，**一键开启 Gateway 模式就能直接把这台 Mac 变成高性能透明旁路由**。

具体配置流程非常直观：

1. **给 Mac 固定一个局域网 IP**：去你家主路由器的后台，给这台 Mac 绑定静态 DHCP IP（例如 `192.168.1.10`），或者在 Mac 的“系统设置 -> 网络 -> 详情 -> TCP/IP”里手动配成静态 IP。
2. **开启 Surge 增强模式 + 网关模式**：在 Surge Mac 顶部菜单栏或主面板里，同时打开 **增强模式** 和 **网关模式（Gateway）**。
3. **局域网设备接入（两种方式）**：
   - **单设备手动指定（最稳妥，不影响全屋网络）**：比如在 Apple TV 或 PS5 的网络设置里，把 IP 配置改为手动：IP 填同网段未占用地址（如 `192.168.1.88`），子网掩码 `255.255.255.0`，**路由器（网关）填 Mac 的 IP `192.168.1.10`**，**DNS 填 `198.18.0.2`**（或同样填 `192.168.1.10`）。
   - **全屋接管（DHCP 服务器）**：Surge Mac 甚至自带轻量级 DHCP 服务，可以只针对特定 MAC 地址的设备下发网关指向 Mac，或者直接接管全屋。但为了防止 Mac 偶尔重启导致全屋断网，我个人强烈推荐第一种“单设备手动指向”的方式。

设置完成后，你可以在 Surge Mac 的 **网关控制台** 里实时看到 Apple TV、PS5 的连接状态、实时网速，甚至能单独针对某台设备的内网 IP 写分流规则（比如让 Apple TV 强制走台湾原生节点看动画疯，而 PS5 强制走低延迟日本游戏节点）。

### 3.4 Surge Ponte：零配置异地组网，出门秒连家里内网

很多开发者家里都有一台 Mac mini 跑着 Docker、Home Assistant，或者存着 NAS 里的代码库和影音资料。以前出门在外想连回家，要么向运营商扯皮要公网 IP 配 DDNS，要么买云服务器搭 Frp 中转，既花钱又折腾。

Surge Mac 5 引入的 **Ponte** 彻底把这件事做成了“苹果级”的傻瓜体验：

1. 在家里的 Mac 上打开 Surge Mac，进入 **Ponte** 面板，开启 **作为 Ponte 服务端**，选择通信通道（直接用 **iCloud 通道**最省心，或者自建 WireGuard/Snell 代理中转）。
2. 在出门携带的 iPhone、iPad 或另一台 MacBook 的 Surge 里，登录同一个 Apple ID，客户端会自动通过 iCloud 发现家里的 Ponte 服务端，并在配置文件里生成一个名为 `DEVICE:你的Mac名称` 的策略。
3. 接下来只要在规则里加一行：
   ```ini
   IP-CIDR,192.168.1.0/24,DEVICE:Mac-mini
   ```
   不管你在高铁上用 5G，还是在咖啡馆连 Wi-Fi，打开手机浏览器输入 `192.168.1.100:5000` 或在终端 `ssh user@192.168.1.10`，流量会自动加密穿透回到家里内网。如果两端都有公网 IPv6 或支持 NAT 打洞，Surge 会自动走直连 P2P，延迟和速度堪比本地局域网。

### 3.5 开发者日常利器：抓包（Request Viewer）、MITM 与脚本重写

如果你平时做前端、移动端开发或接口调试，Surge Mac 甚至能帮你省掉买 Charles 或 Proxyman 的钱：

- **实时请求面板（Request Viewer）**：点击菜单栏的“请求查看器”，能按进程名（如 `Cursor`、`Xcode`、`curl`、`WeChat`）过滤所有发出的网络请求，一眼看出哪个域名走了直连、哪个域名走了代理、握手耗时和 DNS 解析耗时各占多少毫秒。排查“为什么某款 App 突然变慢”时，这比盲猜高效十倍。
- **HTTPS 解密（MITM）**：在 Surge 的 MITM 设置里一键生成 CA 根证书并安装到 macOS 钥匙串（设为“始终信任”），填入需要调试的域名（Hostname），就能直接看到完整的 HTTPS 请求头、响应体 JSON、状态码和耗时瀑布流。
- **本地 Rewrite 与 Scripting**：联调接口时，不用改代码重启服务，直接在 Surge 里配置一条 `URL Rewrite` 把线上 API 请求重定向到本地 `http://127.0.0.1:3000`，或者用 JavaScript 脚本（`http-response`）临时 Mock 修改接口返回的 JSON 字段，调试效率极高。

### 3.6 果粉全家桶进阶：iCloud 配置同步与 Wi-Fi 场景自动切换

如果你同时拥有 MacBook、家里常开的 Mac mini 以及 iPhone / iPad，Surge 的 **iCloud Drive 配置同步**能极大减少维护成本。在 Surge Mac 的配置管理界面，点击“移至 iCloud Drive”，你在 Mac 上刚刚顺手加的一条去广告规则、新增的公司测试域名直连，或者新导入的备用机场节点组，几秒钟后就会自动同步到 iPhone 和 iPad 的 Surge 里，不需要每台设备重复折腾。

更实用的是 Surge 的 **`[SSID Setting]` 与 `SUBNET` 策略**，专门用来解决笔记本在不同网络环境之间切换的痛点：

- **连上家里 Wi-Fi 时**：如果家里已经由 Mac mini 开了网关模式或者主路由本身自带科学上网，可以设置 MacBook 回到家连上自家 Wi-Fi 的 SSID 后，自动将 Surge 暂停或切为“直连模式”，避免双层套娃代理拖慢网速；
- **连上公司 Wi-Fi 时**：自动把公司内网域名和私有网段切回直连，同时对特定需要翻墙的开发工具保持代理；
- **出门连手机热点或咖啡馆公共 Wi-Fi 时**：自动切回完整分流规则，并在延迟飙升时通过 `fallback` 策略自动切到抗弱网更强的节点（比如把 [极连云](/jichang/jilian-cloud/) 的 Hysteria2 节点作为弱网自动故障转移备选，在高铁和机场候机厅里写代码明显比普通中转节点稳得多）。

---

## 四、Shadowrocket Mac 版与 v2rayU 轻量使用教程

并不是每个 Mac 用户都需要写分流规则、抓包或者折腾局域网旁路由。如果你只想要一个极其轻量、占资源少、点开就能用的工具，**Shadowrocket Mac 商店版**（仅限 M 芯片）和 **v2rayU** 是两个很常见的选择。

### 4.1 Shadowrocket Mac 商店版：M 系列芯片免费白嫖方案

很多刚从 Windows 转到 MacBook Air（M1/M2/M3/M4）的朋友不知道，苹果 M 系列芯片采用 ARM 架构，原生兼容运行 iOS / iPadOS 应用。如果你以前在 iPhone 上花 \$2.99 买过 Shadowrocket（小火箭），在 Mac 上**不需要重新花钱**，直接就能装。

**安装与配置步骤**：

1. 打开 Mac 自带的 **App Store**，点击左下角退出当前国区账号，登录你购买过小火箭的美区或港区 Apple ID（如果还没有外区账号，或者不清楚怎么安全切换不丢 iCloud 数据，可以先看这篇 [iOS 小火箭 / Loon / Quantumult X 与外区 Apple ID 完整教程](/guide/ios-shadowrocket-loon-qx-appleid/)，Mac 上只需要登录 App Store，**绝对不要去系统设置里退出 iCloud**）。
2. 登录成功后，点击 App Store 左下角你的头像进入 **账户（已购项目）** 页面。
3. 在上方标签页里，从“Mac App”切换到 **“iPhone 与 iPad App”**，在列表里找到 Shadowrocket，点击云朵图标下载安装。
4. 打开 Shadowrocket 后，界面和手机版几乎一模一样。点击右上角 `+` 号，类型选择 `Subscribe`，粘贴你的机场通用订阅链接（或直接在 iPhone 上点开“配置 -> iCloud 同步”，把手机上调教好的节点和规则一键同步到 Mac）。
5. 底部切到 **配置（Config）** 选好分流规则（或者在“全局路由”里选“配置”），回到首页选好节点，打开顶部开关，首次会弹出“添加 VPN 配置”，输入开机密码允许即可。

**实测优缺点（决定你是否该把它当主力）**：

- **优点**：零额外成本（复用 iOS 已购）、上手零门槛、走 macOS 原生 NetworkExtension VPN 通道（天然具备类似 TUN 的全局接管能力，不需要折腾 `xattr` 去隔离或装服务模式）、和 iPhone 之间通过 iCloud 同步配置非常方便。
- **缺点也非常明显**：
  1. **窗口和交互完全是手机思维**：不支持右键菜单栏快速切换节点，每次换节点或者看延迟都得把一个竖屏大窗口切出来点点点；
  2. **对开发者极不友好**：它运行在 iOS 沙盒环境里，无法像 Clash Verge Rev 或 Surge 那样稳定暴露独立的本地 HTTP/SOCKS5 代理端口给宿主机终端或 Docker 使用，遇到某些命令行工具或局域网调试需求直接抓瞎；
  3. **Mac 休眠唤醒偶发断流**：合盖过夜再唤醒，偶尔会出现顶部 VPN 图标显示已连接、但实际网页全部打不开的情况，需要手动关掉重开一次开关。

**结论**：如果你平时只用浏览器查资料、看 YouTube、聊 Telegram，M 芯片直接装小火箭应急完全没问题；只要涉及写代码、终端工具或多规则细粒度分流，还是乖乖用 Clash Verge Rev 或 Surge Mac。

### 4.2 v2rayU 轻量配置教程

**v2rayU** 是 macOS 上一款经典的开源免费代理工具，底层核心已经全面升级支持 **Xray-core**（兼容 VMess、VLESS、Trojan、Shadowsocks 等协议），特点是常驻在顶部状态栏、界面极简、没有任何花里胡哨的面板，非常适合讨厌复杂 YAML 配置文件的用户。

**安装与排坑步骤**：

1. 前往 GitHub 的 `yanue/V2rayU` Releases 页面，同样按芯片架构下载：M 系列选 `V2rayU-arm64.dmg`，Intel 选 `V2rayU-64.dmg`。
2. 拖入“应用程序”文件夹后，如果同样被 macOS 拦截提示“无法验证开发者”或“已损坏”，照样在终端执行：
   ```bash
   sudo xattr -cr "/Applications/V2rayU.app"
   ```
3. 启动后，它只会在屏幕右上角菜单栏出现一个 `U` 字形图标（没有 Dock 图标）。点击菜单栏图标 -> **订阅设置（Subscription）**，填入机场的 V2Ray / 通用订阅链接，点击 **更新服务器**。
4. 在菜单栏的 **服务器列表** 中勾选一个节点，并将路由模式切换为 **PAC 模式**（自动分流：国外走代理，国内直连）。
5. **查看并记住本地端口**：进入 **偏好设置 -> 高级（Advance）**，v2rayU 默认的本地监听端口为：
   - **SOCKS5 监听端口**：`1080`
   - **HTTP 监听端口**：`1087`
   记住这两个数字，后面配终端环境变量时会用到。

**v2rayU 使用注意**：它**不支持 TUN 虚拟网卡模式**，仅修改 macOS 系统代理，因此终端、Git、Docker 必须配合下一节的环境变量或手动代理配置使用；另外每隔两三个月建议在偏好设置里更新一下内置的 `Xray-core` 内核和 `geosite.dat` / `geoip.dat` 规则库，确保新协议和国内外域名分流不过时。

### 4.3 sing-box for macOS（SFM）：极客玩家的原生低内存方案

除了上面几款，近两年在开源极客圈热度极高的还有 **sing-box 官方苹果客户端（SFM，sing-box for macOS）**。它采用 Go 语言编写的新一代通用代理内核，原生支持 Hysteria2、TUIC、VLESS Reality、ShadowTLS、WireGuard 等几乎全部新协议，而且对 macOS 内存占用极其克制，常驻后台往往只需要三四十兆内存。

在 Mac 上安装 SFM 有两个渠道，选之前一定要分清区别：

1. **Mac App Store 版（需外区 Apple ID）**：直接走苹果原生 NetworkExtension 沙盒运行，自动升级、开箱自带系统级 TUN 接管，不需要输密码装守护进程。缺点是受 App Store 沙盒限制，不支持某些高权限自定义路由脚本。
2. **GitHub Releases 独立版（Standalone）**：去 `SagerNet/sing-box` 下载对应架构的独立安装包，解除 `xattr` 隔离后使用，功能完整度最高，适合需要高度定制本地端口和高级规则的开发者。

**新手劝退提醒**：sing-box 的配置文件采用严格的 JSON 格式，而且官方客户端对版本字段校验非常苛刻（不同大版本的 `outbounds` / `route` 字段写法偶尔不兼容）。如果你的机场后台直接提供了原生 sing-box 订阅链接（或者你会用 Sub-Store 自建订阅转换），SFM 用起来非常丝滑；如果机场只给了标准 Clash 订阅且你不想研究 JSON 语法报错，直接用 Clash Verge Rev 会省心得多。

---

## 五、Mac 终端（Terminal / iTerm2 / Warp）代理配置终极指南

这一节是整篇文章对 Mac 开发者价值最高的部分。

为什么很多人明明在浏览器里看 4K 视频飞快，一回到 Terminal、iTerm2 或 Warp 里跑 `brew install`、`git clone`、`npm install`、`curl`、`pip` 或 `claude` 命令，依然卡成 PPT 甚至直接 `Connection refused / Timeout`？

核心原因就一句话：**macOS 的“系统代理（System Proxy）”只是一个写入系统配置数据库的声明，它并不会强制劫持流量。** 浏览器（Safari/Chrome/Arc）启动时会主动读取这个设置，但 POSIX 体系下的命令行工具和编程语言包管理器压根不看 macOS 系统代理，它们只认两样东西：
1. **底层虚拟网卡路由接管**（也就是前面讲的 Clash Verge Rev TUN 模式或 Surge 增强模式）；
2. **Shell 环境变量**（`http_proxy`、`https_proxy`、`all_proxy`）以及各工具自身的配置文件。

就算你已经开了 TUN 模式，我也依然强烈建议把终端代理函数配好——因为在连接公司 VPN、使用某些不支持 TUN 的轻量客户端（如 v2rayU），或者遇到极少数强制走直连/忽略虚拟网卡 DNS 的 CLI 工具时，显式指定环境变量是永远最稳妥的兜底手段。

### 5.1 在 `~/.zshrc` 写入一键开关函数（支持自动适配端口）

macOS Catalina 及之后的版本默认 Shell 都是 Zsh（配置文件为 `~/.zshrc`）。千万不要把 `export http_proxy=...` 裸写在 `~/.zshrc` 里永久生效，否则一旦你关了代理软件，终端里连本地服务都可能报错。最优雅的做法是写一组快捷命令：`proxy_on`（开启）、`proxy_off`（关闭）、`proxy_status`（查看当前状态与出口 IP）。

先确认你当前代理客户端的本地混合/HTTP 端口：
- **Clash Verge Rev**：默认混合端口 `7897`（同时支持 HTTP 和 SOCKS5）
- **Surge Mac**：默认 HTTP 端口 `6152`，SOCKS5 端口 `6153`
- **v2rayU**：默认 HTTP 端口 `1087`，SOCKS5 端口 `1080`

打开终端，用 `nano ~/.zshrc` 或 `code ~/.zshrc` 打开配置文件，在文件末尾追加以下脚本（下面以 Clash Verge Rev 的 `7897` 为默认端口，同时支持传参切换，比如输入 `proxy_on 6152` 直接切 Surge）：

```zsh
# ========== Mac Terminal Proxy Helper ==========
proxy_on() {
  local http_port="${1:-7897}"
  local socks_port="${2:-$http_port}"

  export http_proxy="http://127.0.0.1:${http_port}"
  export https_proxy="http://127.0.0.1:${http_port}"
  export all_proxy="socks5://127.0.0.1:${socks_port}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"

  # 关键：放行本机与内网地址，避免本地调试接口和公司内网服务 502
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local"
  export NO_PROXY="$no_proxy"

  echo "✅ 终端代理已开启 -> HTTP:${http_port} / SOCKS5:${socks_port}"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "🛑 终端代理已关闭"
}

proxy_status() {
  echo "HTTP_PROXY : ${http_proxy:-未设置}"
  echo "HTTPS_PROXY: ${https_proxy:-未设置}"
  echo "ALL_PROXY  : ${all_proxy:-未设置}"
  echo -n "当前出口 IP : "
  curl -s --max-time 5 https://api.ip.sb/ip || echo "查询超时"
}
# =================================================
```

保存后执行一次 `source ~/.zshrc` 让配置立刻生效。以后在终端里：
- 用 Clash Verge Rev 时，敲 `proxy_on` 回车即可；
- 用 Surge Mac 时，敲 `proxy_on 6152 6153` 回车；
- 用 v2rayU 时，敲 `proxy_on 1087 1080` 回车；
- 敲 `proxy_status` 能直接看到当前环境变量和实际出口 IP（用来验证有没有真正走通代理，比 `ping google.com` 靠谱一百倍——顺便提醒一句：**`ping` 走的是 ICMP 协议，HTTP/SOCKS5 代理不转发 ICMP，永远不要用 `ping` 来测试代理通不通，要用 `curl -I https://www.google.com`！**）。

### 5.2 Homebrew 走代理实战

Mac 开发者装软件绕不开 Homebrew。哪怕你切了国内镜像源，很多冷门 Formula 或者 Cask 安装包（比如从 GitHub Releases 下载的二进制文件）依然得回源拉取。

好消息是，Homebrew 底层调用的是 `curl` 和 `git`，只要你在当前终端窗口执行了 `proxy_on`，直接跑 `brew update` 和 `brew install` 就会自动走代理，速度直接拉满。

如果你平时只想给单条 Homebrew 命令临时挂代理，不想污染整个终端会话，也可以直接用行内前缀：

```bash
ALL_PROXY=socks5://127.0.0.1:7897 brew upgrade
```

### 5.3 Git 代理配置：HTTPS 与 SSH 双通道彻底打通

Git 是终端代理最容易踩坑的地方，因为大家平时拉代码混用两种协议：`https://github.com/...` 和 `git@github.com:...`，两者的代理机制完全独立。

#### 1. HTTPS 协议：只针对 GitHub 精准走代理（强烈推荐）

很多人喜欢在网上抄 `git config --global http.proxy http://127.0.0.1:7897`，结果配完之后拉公司内网 GitLab 或者 Gitee 仓库全部报错，还得反复开关。

正确的做法是利用 Git 的按域名匹配语法，**只让 `github.com` 走代理，国内和内网仓库全部直连**：

```bash
git config --global http.https://github.com.proxy http://127.0.0.1:7897
git config --global https.https://github.com.proxy http://127.0.0.1:7897
```

（用 Surge Mac 就把 `7897` 换成 `6152`；以后想取消只需要执行 `git config --global --unset http.https://github.com.proxy`。）

#### 2. SSH 协议（`git@github.com`）：环境变量对它完全无效！

哪怕你敲了 `proxy_on`，执行 `git clone git@github.com:user/repo.git` 依然会直连并超时，因为 OpenSSH 不读取 `http_proxy`。

解决方法是编辑 `~/.ssh/config`（没有就新建一个），用 macOS 自带的 `nc`（netcat）工具做 `ProxyCommand` 隧道转发，并顺便把 22 端口改成不易被防火墙干扰的 443 端口：

```sshconfig
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  # 走 HTTP 代理端口（Clash Verge Rev 为 7897，Surge Mac 为 6152）
  ProxyCommand nc -X connect -x 127.0.0.1:7897 %h %p
  # 如果你想走 SOCKS5 端口，把上面那行注释掉，换下面这行：
  # ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
```

配完后在终端测试：

```bash
ssh -T git@github.com
```

只要一秒弹出 `Hi <你的用户名>! You've successfully authenticated, but GitHub does not provide shell access.`，就说明 SSH 代理已经彻底打通，以后 `git pull` / `git push` 再也不会卡在 `ssh: connect to host github.com port 22: Operation timed out` 了。

### 5.4 Node.js（npm / pnpm / yarn）与 Python（pip / uv）

前端和 AI 开发者每天都在装包，不仅主包要下载，像 `electron`、`playwright`、`sharp`、`node-gyp`、`huggingface-hub` 还会去 GitHub 或境外 CDN 拉取几百 MB 的预编译二进制文件和模型权重。

- **npm / pnpm / yarn**：现代版本（npm 9+、pnpm 8+）在执行 `proxy_on` 后会自动继承 `HTTP_PROXY` / `HTTPS_PROXY`。如果遇到个别老旧脚本不认环境变量，或者你想永久写入配置文件，可以在命令行里单独指定（注意：如果配了全局代理，不用代理时记得删掉）：
  ```bash
  npm config set proxy http://127.0.0.1:7897
  npm config set https-proxy http://127.0.0.1:7897
  # 取消命令：npm config delete proxy && npm config delete https-proxy
  ```
- **pip / uv / conda**：Python 生态对环境变量支持非常好。先执行 `proxy_on`，再跑 `pip install` 或 `uv pip install` 即可。如果遇到报错 `ValueError: Unknown scheme for proxy URL URL('socks5://...')`，是因为 `pip` 默认缺少 SOCKS 依赖，执行 `pip install pysocks` 或者在 `proxy_on` 里临时只保留 `http_proxy` / `https_proxy`（`unset all_proxy ALL_PROXY`）就能立刻解决。

### 5.5 Docker Desktop 与 OrbStack 拉取镜像代理配置

在 Mac 上跑容器，很多同学发现终端里 `proxy_on` 开着，但 `docker pull postgres:16` 还是纹丝不动。原因是 **Docker CLI 只是一个客户端，真正负责去 Docker Hub 拉取镜像的是后台运行的 Docker Daemon（虚拟机内的守护进程）**，它读不到你宿主机 Shell 里的环境变量。

- **如果你用 Docker Desktop for Mac**：
  1. 打开 Docker Desktop 界面 -> 右上角齿轮 **Settings** -> **Resources** -> **Proxies**。
  2. 打开 **Manual proxy configuration** 开关。
  3. Web Server (HTTP) 和 Secure Web Server (HTTPS) 均填写 `http://127.0.0.1:7897`（Surge Mac 填 `http://127.0.0.1:6152`），Bypass 填入 `localhost,127.0.0.1,.local`。
  4. 点击右下角 **Apply & Restart** 重启引擎即可极速拉取官方镜像。
- **如果你用 OrbStack（更推荐的 Mac 轻量容器引擎）**：
  OrbStack 对 macOS 系统代理和 Clash/Surge TUN 模式的兼容性极佳，默认勾选 **Settings -> Network -> Automatic proxy** 后，只要宿主机开了代理，拉取镜像就会自动无缝走通，几乎不用手动填地址。
- **容器内部访问宿主机代理的小贴士**：如果你要在 `docker run` 跑起来的容器内部联网走宿主机 Mac 的代理，容器里的 `127.0.0.1` 指的是容器自己而不是 Mac！必须在客户端里开启 **允许局域网连接（Allow LAN）**，然后在容器环境变量里把代理地址写成 `http://host.docker.internal:7897`。

### 5.6 AI 编程工具：Cursor、VS Code、Claude Code 与 Gemini CLI

2026 年用 Mac 写代码，几乎离不开 Cursor、VS Code Copilot、Claude Code 和 Gemini CLI。但 AI 工具对网络环境的要求比普通浏览高得多，最容易踩两个坑：

1. **客户端走代理不彻底导致的连接中断**：
   Cursor 和 VS Code 基于 Electron，虽然默认读取系统代理，但内部的语言服务器（LSP）和扩展子进程偶尔会漏走直连；而终端里的 Claude Code、Gemini CLI 则纯吃终端代理或 TUN 接管。最省心的做法是：**日常保持 Clash Verge Rev 的 TUN 模式或 Surge Mac 的增强模式开启**，并在 Cursor 设置里搜索 `http.proxySupport`，保持默认的 `override`；如果频繁出现 HTTP/2 协议握手报错（Cursor 经典坑），在 Cursor 设置里搜索 `disableHttp2`，把 **Cursor General: Disable Http2** 勾上，切换回 HTTP/1.1 稳定性瞬间提升。
2. **落地 IP 纯净度决定会不会被封号或降智**：
   Anthropic（Claude）和 OpenAI 对机房 IP、万人骑的脏节点风控极其严格，轻则反复弹出 Cloudflare 人机验证、提示地区不支持，重则直接封停付费订阅账号。这也是为什么我在文章开头强调 Mac 开发者别贪便宜用几块钱的劣质中转节点——日常写代码跑 AI 接口，直接挂 [光年梯](/jichang/guangnian/)（优惠码 `GNT80`）的原生解锁节点（如美西、日本、新加坡 AI 专用组），再配一个 [极连云](/jichang/jilian-cloud/)（优惠码 `JLY888`）做备用分流，基本可以做到全天候无感编码，不用把时间浪费在修网络和换账号上。

### 5.7 其他高频 Mac 开发工具与客户端代理排坑

除了前面几个大头，日常在 Mac 上写代码和装环境，还有几个工具经常让人莫名其妙卡住，顺手把对应的解法列在这里备查：

- **Xcode（Swift Package Manager 与 CocoaPods）**：在 Xcode 里拉取 GitHub 上的 Swift 依赖包，底层调用的是系统内置的 `git` 和 `URLSession`。如果你没开 TUN/增强模式，最省事的做法是先确保上面 5.3 节里的 `git config --global http.https://github.com.proxy` 已经配好，或者在拉取大型依赖、下载 iOS Simulator 模拟器镜像（动辄 7–8 GB）时，直接开启 Clash Verge Rev 的 TUN 模式或 Surge 增强模式，速度能从几十 KB/s 直接飙到跑满宽带。
- **Go 语言（`go get` / `go mod tidy`）**：Go 工具链完整支持 `HTTP_PROXY` 和 `HTTPS_PROXY`。平时在国内用 `GOPROXY=https://goproxy.cn,direct` 已经很快，但如果你需要拉取私有 GitHub 仓库（`GOPRIVATE=github.com/your-org/*`），记得在终端先执行 `proxy_on` 再跑 `go mod download`。
- **Rust（`rustup` 与 `cargo`）**：安装工具链或拉取 `crates.io` 索引时，现代版 Cargo 会自动读取环境变量 `HTTPS_PROXY`。如果你在网络波动大的环境下频繁遇到 `failed to get ... from crates.io`，开启 `proxy_on` 后加上 `CARGO_HTTP_MULTIPLEXING=false` 往往能立竿见影解决 TLS 握手重置。
- **Telegram Desktop 与 Discord**：Telegram 在 Mac 上是独立维护代理设置的，如果没开 TUN 模式，进入 Telegram 的 **Settings -> Data and Storage -> Connection Type**，手动添加一个本地 SOCKS5 代理（服务器 `127.0.0.1`，端口填 `7897` 或 `6153`）即可秒连；Discord 的语音频道高度依赖 **UDP 转发**，仅靠 HTTP 系统代理连语音会一直卡在“RTC 正在连接”，必须开启 TUN 模式或 Surge 增强模式，并确认所选机场节点支持 Full-Cone UDP（光年梯和极连云的专线节点均完整支持 UDP 转发）。
- **macOS 系统更新与 App Store 大文件下载**：平时遇到 macOS 大版本更新或者 Xcode 更新卡在“正在估算剩余时间”，其实很多时候是苹果国内 CDN 节点偶发抽风。开启全局或把 `*.apple.com` 临时切到香港/日本专线节点，往往几分钟就能下完十几个 GB 的更新包，下完再切回规则模式即可。

---

## 六、Mac 代理日常排错速查清单

最后留一份我自己在日常遇到 Mac 断网或速度异常时的 30 秒排查顺序，按这个套路走，95% 的问题都能自己当场定位：

1. **先分清是“系统全断”还是“仅终端断”**：Safari 打不开网页但微信还能收消息，通常是 DNS 污染或系统代理残留；浏览器正常但终端报错，直接敲 `proxy_status` 检查环境变量或确认 TUN 模式小盾牌有没有亮。
2. **用 `curl` 验证，别用 `ping`**：终端输入 `curl -I -m 5 https://www.google.com`，能返回 `200` 或 `301` 说明代理链路本身完全健康，问题出在具体 App 的配置或分流规则。
3. **查端口冲突与进程占用**：执行 `lsof -i :7897`（或 `:6152`），确认你的代理客户端确实在监听该端口，没有被其他软件抢占，也没有同时开着两个代理客户端互相抢系统代理（比如同时开着 Clash Verge Rev 和 Shadowrocket，这是新手最常犯的错，**任何时候电脑上只保持一个代理客户端运行**）。
4. **更新订阅与切节点**：如果所有国外网站都突然超时，但国内正常，先在客户端里手动点一次“更新订阅”，再测速切换一条不同地区的线路（比如香港切新加坡或日本）。如果是因为手头机场跑路或晚高峰彻底拉胯，随时可以去 [机场检测稳定榜单](/clash-airport/) 挑一条靠谱的专线换上。
