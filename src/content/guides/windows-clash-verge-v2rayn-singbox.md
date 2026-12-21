---
title: "Windows科学上网客户端完全教程2026：Clash Verge Rev、v2rayN、Sing-box、NekoRay与UWP修复｜机场检测"
description: "2026 Windows电脑代理客户端保姆级教程：涵盖Clash Verge Rev安装与TUN模式、v2rayN配置VMess/VLESS/Trojan、Sing-box/NekoRay使用、微软商店UWP代理修复及命令行终端代理设置。"
h1: "Windows 电脑代理客户端完全教程 2026：Clash Verge Rev、v2rayN、Sing-box 与 UWP 修复"
summary: "Windows 用户首选 Clash Verge Rev（图形化最省心、原生兼容 Mihomo 内核与 TUN 模式），喜欢轻量或需要自定义 VLESS/Reality 选 v2rayN。本文从零讲透安装导入、微软商店 UWP 修复与终端代理，搭配光年梯（GNT80）或极连云（JLY888）原生订阅一步到位。"
lastmod: "2026-12-21"
pubDate: "2026-12-21"
keywords: ["Clash Verge Rev教程", "v2rayN教程", "Windows科学上网教程", "Sing-box Windows教程", "NekoRay教程", "UWP代理修复"]
category: "使用教程"
platform: "Windows"
order: 1
faq:
  - q: "2026 年 Windows 电脑还能继续用以前的 Clash for Windows（CFW）吗？"
    a: "强烈不建议。Clash for Windows 早在 2023 年底就彻底删库停更，不再修复安全漏洞，也无法支持现在主流机场广泛部署的 VLESS-Reality、Hysteria2 等新协议。更危险的是，目前搜索引擎里冒出来的所谓“CFW 中文最新破解版”大多被二次打包植入了窃密木马，请直接迁移到开源活跃的 Clash Verge Rev。"
  - q: "Clash Verge Rev 的系统代理（System Proxy）和 TUN 虚拟网卡模式到底有什么区别？"
    a: "系统代理只通过修改 Windows 注册表通知浏览器等支持系统代理的软件走本地端口（默认 7897），对命令行、部分桌面游戏、Docker 或忽略系统代理的程序无效；TUN 模式则会在系统里建一张虚拟网卡，在操作系统网络层直接接管绝大多数 TCP/UDP 流量。日常只刷网页开系统代理即可，遇到终端报错、游戏联机或部分软件不走代理时再开 TUN 模式。"
  - q: "为什么开了代理之后，Microsoft Store、Xbox、微软自带天气还是提示无法连接网络？"
    a: "这是 Windows 系统针对 UWP（Universal Windows Platform）应用的 AppContainer 网络沙盒机制导致的。出于安全隔离，微软默认禁止 UWP 应用访问本地回环地址（127.0.0.1），而系统代理正好监听在本地端口上。在 Clash Verge Rev 设置里点击“UWP 应用回环豁免”勾选对应应用保存，或者开启 TUN 模式即可解决。"
  - q: "电脑刚关掉代理软件或者强制重启后，浏览器打不开国内任何网页怎么办？"
    a: "这是代理软件异常退出时没来得及把 Windows 系统代理开关复位导致的。打开 Windows 设置 -> 网络和 Internet -> 代理，把“手动设置代理”里的“使用代理服务器”关掉，网页就会立刻恢复正常。"
  - q: "在 Clash Verge Rev 或 v2rayN 里看到延迟只有 40ms，为什么打开网页还是慢或者打不开？"
    a: "如果测的是 TCP 延迟（Tcping），它只代表你的电脑能连上机场的国内中转入口，并不代表出口落地和目标网站能通。排查时务必在 v2rayN 里用“测试服务器真连接延迟（Ctrl+R）”，在 Clash Verge Rev 里直接测节点分组的 URL 延迟，并检查有没有选到高负载节点或触发了目标网站风控。"
  - q: "Windows 终端里的 git clone、pip install 和 PowerShell 为什么开了系统代理还是直连超时？"
    a: "Windows 的命令行工具大多不会自动读取注册表里的系统代理设置。解决办法有两种：一是直接在 Clash Verge Rev 或 v2rayN 里开启 TUN 模式全局接管底层流量；二是在终端里手动设置 HTTP_PROXY/HTTPS_PROXY 环境变量，或者给 Git 单独配置 http.proxy 指向本地代理端口。"
---

在 Windows 电脑上折腾代理客户端，新手最容易栽在两件事上：第一是听信三年前的过时攻略，去百度下了一个早就停更甚至被投毒的 Clash for Windows 汉化包；第二是软件装好了、节点也亮绿灯了，结果微软商店打不开、PowerShell 里 `git clone` 照样超时、偶尔异常关机后连国内网页都彻底断网，急得满世界找“重置网络”偏方。

这篇文章不讲虚的，专门按 2026 年 Windows 10 / Windows 11 的真实桌面环境，把目前最值得装的四套主力客户端——**Clash Verge Rev**、**v2rayN**、**Sing-box（GUI.for.SingBox）** 和 **NekoRay**——从下载校验、订阅导入、规则分流、TUN 虚拟网卡，一直讲到 UWP 应用解禁、断网急救和命令行终端代理。你照着步骤一步步走，二十分钟内就能把 Windows 代理环境调教得服服帖帖。

---

## 一、2026 Windows PC 代理客户端怎么选？先别盲目乱装

Windows 平台代理工具多如牛毛，但真正在 2026 年保持高频维护、支持最新传输协议且不坑新手的，其实就下面四款。先把它们的脾气摸清楚，免得装错软件白折腾半天。

### 1. 四大主力客户端横向对比

| 客户端名称 | 核心引擎 | 界面与上手难度 | 支持协议覆盖 | TUN 模式体验 | 适合人群 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Mihomo（原 Clash.Meta） | 现代 Tauri 界面，中文完善，**上手最容易** | SS / VMess / VLESS / Reality / Trojan / Hysteria2 / TUIC / AnyTLS | **极佳**（一键装服务+开关） | **90% 的 Windows 日常用户与机场用户首选** |
| **v2rayN** | Xray-core + sing-box 双核切换 | 传统 WinForms / Avalonia 列表风，偏硬核 | 全协议覆盖，自建 VLESS-Reality 调参最顺手 | 良好（需管理员权限启动） | 习惯老派列表、玩自建节点、多订阅混用的进阶玩家 |
| **GUI.for.SingBox** | Sing-box 原生内核 | 偏极客卡片风，配置逻辑略复杂 | Sing-box 全系新协议（Hysteria2/TUIC/WireGuard 等） | 优秀（原生栈内存极低） | 追求极低内存占用、折腾定制规则集的极客 |
| **NekoRay / NekoBox** | sing-box / Xray | 极简 Qt 界面，绿色解压即用 | 主流协议齐全，支持链式代理 | 良好（勾选 Tun 模式即可） | 低配老电脑、从 Linux/macOS 切过来的极简主义者 |

一句话定调：
- **你是买现成机场订阅的普通上班族、学生、AI 工具重度用户**：直接闭眼装 **Clash Verge Rev**。现在主流一线机场（比如我们实测排前两名的光年梯、极连云）都提供开箱即用的原生 Clash/Mihomo 订阅，导入就能自动把国内外网站、ChatGPT、流媒体分流安排明白，基本不用自己写规则。
- **你同时有自建 VPS 节点和机场订阅，喜欢自己精细控路由、看详细连接日志**：装 **v2rayN**。它在多协议混排、单节点粘贴导入和真连接测速上的效率，至今没有对手。
- **你是开发者或折腾党，想体验新一代全栈统一内核**：再去看 **Sing-box** 或 **NekoRay**。

### 2. 为什么必须彻底放弃 Clash for Windows（CFW）？

至今还有不少老电脑桌面上躺着那只小猫咪图标（Clash for Windows 0.20.39）。如果你还在用它，今天看完这篇就赶紧卸载换掉，理由很现实，三条全是硬伤：

1. **早已停更删库，漏洞没人补**：CFW 作者早在 2023 年底就清空仓库停止维护。它内置的旧版 Electron 框架和老版本 Clash 内核停留在三年前，期间爆出的远程代码执行与本地端口提权风险，在旧版里永远不会得到官方修复。
2. **跟不上 2026 年的机场新协议**：现在头部机场为了扛晚高峰封锁和提升弱网吞吐，早就大规模切到了 **VLESS + Reality**、**Hysteria2** 甚至 **AnyTLS** 协议。老 CFW 内核压根不认这些字段，你把新机场的订阅导进去，轻则直接报错解析失败，重则节点列表一片空白或者漏掉一半优质专线。
3. **网上的“CFW 最新汉化版”是木马重灾区**：因为官方下载通道没了，国内搜索引擎和某些网盘站冒出一大堆所谓的“Clash for Windows 2026 破解中文版”。安全社区早就曝光过多次，这些二次打包的安装包里被塞进了剪贴板劫持（专门偷加密货币钱包地址）和浏览器 Cookie 窃取木马。

**认准原则**：Windows 上用代理软件，只认 GitHub 官方开源仓库的 Release 发布页，绝不从国内下载站、微信公众号回复网盘或百度竞价广告里的“中文官网”下安装包。

---

## 二、Clash Verge Rev 2026 保姆级安装与配置教程

Clash Verge Rev 是原版 Clash Verge 停更后由社区接棒重写的活跃分支，基于 Rust + Tauri 开发，体积极小、内存占用远低于老 Electron 客户端，且深度整合了目前最强的 **Mihomo（原 Clash.Meta）** 内核。如果你手里准备好了支持 Clash 订阅的机场（可以先看看 [2026 Clash 机场推荐专题](/clash-airport/)），下面手把手带你从零配好。

### 1. 正版下载、版本挑选与安全校验

打开 GitHub 官方仓库页面：`https://github.com/clash-verge-rev/clash-verge-rev/releases`（如果当前电脑还没梯子、直连打不开 GitHub，可先用手机连上流量下载好安装包再传到电脑，或者用机场官网后台自带的合规分流下载链接）。

在最新的 Release 页面底部找到 **Assets** 列表，Windows 用户通常会看到好几个文件名，别下错：

- `Clash.Verge_x.x.x_x64-setup.exe`：**绝大多数 64 位 Windows 10/11 电脑选这个**，标准安装版，带卸载入口和完整的服务模式支持。
- `Clash.Verge_x.x.x_x64_portable.zip`：绿色便携版，解压就能跑，适合不想写注册表或者装在 U 盘里带走的人。注意便携版不要解压到 `C:\Program Files` 这种需要管理员写入权限的目录，直接放 `D:\Tools\ClashVerge` 最稳妥。
- `arm64-setup.exe`：仅限高通骁龙 X Elite 等 ARM 架构的 Windows 笔记本（如新款 Surface Laptop），普通 Intel/AMD 电脑别碰。

**下载后两步排坑**：
1. **核对文件完整性**：如果安装包是从镜像站或朋友那转存的，打开 PowerShell 跑一行 `Get-FileHash .\Clash.Verge_x.x.x_x64-setup.exe -Algorithm SHA256`，把算出来的哈希值和 GitHub Release 页面公布的校验值对一下，对不上立刻删掉。
2. **应对 Windows SmartScreen 蓝屏弹窗与杀毒软件误报**：因为开源软件通常没有花钱买昂贵的商业代码签名证书，双击安装时 Windows Defender 可能会弹蓝色提示“Windows 已保护你的电脑”。点左侧的 **“更多信息” -> “仍要运行”** 即可。另外，如果你电脑里装了 360、火绒或迈克菲，安装完建议把 Clash Verge Rev 的安装目录加入杀软白名单——很多新手装完一启动提示“内核缺失”或“无法连接 Core”，十有八九是杀软偷偷把里面的 `verge-mihomo.exe` 当成风险程序给隔离了。

安装过程一路“下一步”即可，唯一建议是**安装路径不要包含中文和空格**（例如 `D:\Apps\ClashVerge`），能少掉一堆奇奇怪怪的权限和路径解析报错。

### 2. 导入订阅链接（一键导入与手动粘贴）

软件装好启动后，默认就是清爽的中文界面（如果显示英文，点左侧栏 **Settings -> Verge Setting -> Language** 切回中文）。

现在你需要把机场的订阅地址放进客户端。以我们实测综合排第一的 **[光年梯](/jichang/guangnian/)** 为例，登录官网用户后台，在首页就能看到「一键订阅」按钮：

- **方式 A：点击“导入到 Clash”一键拉取**
  在浏览器里点击机场面板的一键导入，浏览器会弹窗问“是否允许打开 Clash Verge”，点允许即可自动拉回配置。但部分国产浏览器（或开启了强隐私拦截的 Edge/Chrome 插件）会吞掉自定义协议跳转，导致点了没反应。
- **方式 B：复制订阅链接手动导入（最稳，强烈推荐）**
  1. 在机场后台点击 **“复制订阅地址”**（注意选 Clash / Mihomo 专用订阅，如果机场只给了一个通用链接，直接复制即可，Clash Verge Rev 会自动带上 Clash User-Agent 去拉取对应格式）。
  2. 切回 Clash Verge Rev，点击左侧菜单的 **「订阅」（Profiles）**。
  3. 把刚复制的 `https://...` 链接粘贴到顶部的输入框里，点击右侧的 **「导入」** 按钮。
  4. 几秒后下方会出现一张新的配置卡片，**务必用鼠标左键点击一下这张卡片**，看到卡片左侧亮起蓝色边框或选中标记，才算真正激活了这份配置。

> **排坑提示：点导入时报错 `failed to fetch`、`timeout` 或 `status 403` 怎么办？**
> 1. 先检查自己是不是已经把「系统代理」打开了——手里还没节点呢就把系统代理开了，软件就会傻乎乎地去走空代理，导致连机场订阅服务器都连不上。**第一次导订阅时，务必保持系统代理和 TUN 模式处于关闭状态！**
> 2. 如果机场的订阅域名被本地宽带 DNS 污染，在订阅卡片右键 -> 编辑信息，或者去机场官网公告里找最新的「备用订阅域名」替换。
> 3. 极少数机场后端校验客户端标识，如果提示格式不支持，右键该订阅 -> 编辑信息，在 User-Agent 一栏手动填上 `clash-verge/v2.0` 或 `clash.meta` 再点更新。

### 3. 彻底搞懂规则、全局、直连三种出站模式

点左侧的 **「代理」（Proxies）**，顶部能看到三个切换标签：**规则（Rule）**、**全局（Global）**、**直连（Direct）**。每天都有新手因为选错模式，要么抱怨“挂了梯子看 B 站怎么卡成 PPT”，要么抱怨“开着软件怎么还是打不开 Google”。

- **规则模式（Rule）—— 日常 99% 场景请锁死这个模式**
  客户端会读取订阅里自带的分流规则表：访问百度、微信、淘宝、B 站、国内网银时走 **DIRECT（直连）**，不经过机场服务器，既不扣你的机场流量，又能跑满自家宽带；访问 Google、GitHub、YouTube、ChatGPT、Netflix 时，自动走你选好的代理节点。一线机场的原生 Clash 订阅（比如光年梯和极连云）都会把 AI 工具、流媒体、微软服务、苹果服务拆成独立的策略组，你甚至可以在规则模式下让「日常网页走香港节点」，同时让「OpenAI/Claude 分组单独走日本或美国原生节点」，互不打架。
- **全局模式（Global）—— 只在特殊排错或冷门国外网站漏规则时临时用**
  开启后，不管国内还是国外流量，**所有经过代理的请求全部强行塞进你在 GLOBAL 分组里选的那一个节点**。缺点很明显：看国内视频绕香港转一圈变卡，网银和国内 App 容易触发异地登录风控，而且流量哗哗掉。只有当你发现某个冷门国外小众网站没被收进分流规则、导致打不开时，临时切到全局验证一下，用完立刻切回规则。
- **直连模式（Direct）—— 相当于“不断开软件但放行所有流量”**
  所有流量都不走节点，直接走本地宽带。平时打国内端游、测自家宽带真实网速时，可以切直连或直接关掉系统代理开关。

**关于节点测速的一个老司机提醒**：
在「代理」页面点击分组右上角的闪电图标，能一键测出所有节点的延迟数字（比如 `48ms`、`120ms`、`Timeout`）。记住，**数字越小只说明握手响应快，不等于下载带宽大**。香港、台湾节点物理距离近，延迟常在 30~60ms，适合日常刷网页、写代码、远程 SSH；日本、新加坡在 60~90ms 左右，看 4K 视频和用 AI 工具体验很均衡；美国节点跨太平洋，延迟天然在 140~220ms，这是光速决定的物理规律，**别看到美国节点 180ms 就以为它卡**——只要不丢包，用美国节点跑 Claude、Gemini 和看美区 Netflix 一样流畅。

### 4. 开启系统代理 vs 服务模式（Service Mode）+ TUN 虚拟网卡

选好节点后，回到左侧 **「设置」（Settings）**，顶部的「系统设置」区有两个最关键的开关：**系统代理** 和 **TUN 模式**。

#### 第一步：日常先开「系统代理」
把 **系统代理（System Proxy）** 开关拨到开启状态。此时软件会在后台修改 Windows 的 Internet 代理配置，指向本机监听端口（Clash Verge Rev 新版默认混合端口是 **`7897`**，旧版或自定义过可能是 `7890`）。打开 Chrome 或 Edge 访问一下 `google.com` 或 `ip.sb`，能正常打开且显示节点所在地的 IP，恭喜你，基础配置已经通了。

#### 第二步：需要接管全系统流量时，启用 Service Mode + TUN 模式
什么时候只开系统代理不够用？比如：
- 你在用 Telegram Desktop、Discord 语音、Steam 社区/联机、Epic、微软商店、Xbox；
- 你在 VS Code / Cursor / JetBrains IDE 里拉插件、用 AI 补全，或者在终端里跑 `git`、`pip`、`docker pull`、`curl`；
- 某些桌面端软件压根不读取 Windows 的系统代理配置。

这时候就要请出 **TUN 模式（虚拟网卡模式）**。但在 Windows 上直接点 TUN 开关，软件通常会弹窗提示权限不足，因为创建系统级虚拟网卡需要管理员权限。正确且一劳永逸的姿势不是每次都“右键以管理员身份运行”，而是安装 **Service Mode（服务模式）**：

1. 在 Clash Verge Rev 的 **「设置」->「Clash 设置」** 中，找到 **「服务模式」（Service Mode）**，点击右侧的小盾牌图标（或安装按钮）。
2. Windows 会弹出 UAC 用户账户控制确认框，点 **「是」**。等待两秒，服务状态变成绿色的 **已安装 / Active**，内核会自动无缝重启。
3. 回到顶部「系统设置」，此时直接打开 **「TUN 模式」** 开关，软件会自动在 Windows 网络适配器里生成一张名为 `Meta` 或 `Clash` 的虚拟网卡，把系统底层绝大多数 TCP 和 UDP 流量兜进分流引擎里。

> **老司机实战叮嘱（开 TUN 模式必看）**：
> - **开了 TUN 模式之后，要不要同时开系统代理？** 正常情况下，开 TUN 后可以顺手把「系统代理」关掉，避免浏览器走系统代理、其他软件走 TUN 产生重复封装或端口困惑；如果你同时开着也基本不会冲突，但排查问题时建议只留一个，思路更清晰。
> - **发现 `ping google.com` 返回 `198.18.0.x` 不要慌！** 开启 TUN 模式后，Mihomo 默认启用了 `Fake-IP` DNS 映射机制，它会把域名瞬间解析成一个 `198.18.0.0/16` 段的虚拟内网 IP，省去本地 DNS 解析等待，网页打开速度会快一大截。这不是中病毒，也不是解析出错。
> - **公司内网 / NAS / 打印机连不上了怎么办？** 如果开 TUN 后访问公司内部 OA、路由器后台 `192.168.x.x` 或局域网 NAS 变慢甚至连不上，点击「设置」->「TUN 模式」右侧的齿轮图标，确认 **严格路由（Strict Route）** 是否导致了内网路由被抢占，并在覆写配置或分流规则里确保内网网段（`192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`、`*.local`）走直连。

### 5. 自动更新订阅与开机静默自启

机场的节点 IP 和中转入口会随着网络波动动态维护，如果几个月不更新订阅，原本好好的节点迟早会大面积变红。顺手把下面两项设好，之后几乎可以彻底忘记它的存在：

1. **设置自动更新订阅**：切回 **「订阅」** 页面，右键你正在使用的订阅卡片 -> **「编辑信息」**，把 **「更新间隔（分钟）」** 改成 `720`（每 12 小时自动更新一次）或 `1440`（每天更新一次），点保存。
2. **开机自启 + 静默启动**：进入 **「设置」->「系统设置」**，打开 **「开机自启」** 和 **「静默启动」**。这样每次 Windows 开机进入桌面，Clash Verge Rev 会在右下角系统托盘默默就位，不会糊你一脸大窗口。

### 6. 进阶实用技巧：局域网共享代理与防覆盖自定义分流

如果你家里除了 Windows 电脑，还有 Switch、PS5、Apple TV 或者没装客户端的备用手机，可以直接把 Windows 电脑变成一台临时软路由，让同一 Wi-Fi 下的设备共享代理：

1. 进入 **「设置」->「Clash 设置」**，打开 **「允许局域网连接」（Allow LAN）**，记下当前混合端口（默认 `7897`）。
2. 在 PowerShell 里敲 `ipconfig` 查一下你电脑当前的局域网 IPv4 地址（通常是 `192.168.1.x` 或 `192.168.31.x`）。
3. 在手机、平板或游戏机的 Wi-Fi 代理设置里选“手动”，服务器填电脑的局域网 IP，端口填 `7897` 即可立刻共享电脑上的规则分流。
4. **连不上先查防火墙**：如果局域网设备填完代理打不开网页，90% 是 Windows Defender 防火墙把 `7897` 端口的入站请求拦了。检查当前 Wi-Fi 的网络配置文件是不是设成了“公用网络”（改成“专用网络”），或者在 Windows 安全中心 -> 防火墙 -> 允许应用通过防火墙里把 `verge-mihomo.exe` 的专用网络勾选放行。

另外，很多进阶用户会遇到一个头疼问题：手动改了订阅文件里的规则，结果隔天机场自动更新订阅，自己辛辛苦苦加的规则全被覆盖没了。在 Clash Verge Rev 里千万别直接硬改订阅本体，正确做法是在 **「订阅」** 页面顶部找到 **「全局扩展覆写配置」（Global Extend Config）** 或给单条订阅右键绑定 **「编辑规则 / Merge」**，把你想强制直连的公司内网域名或强制走代理的小众站点写进覆写文件里。这样每次订阅自动刷新，客户端都会把你的自定义规则无缝叠加上去，再也不怕被洗掉。

---
## 三、v2rayN 完全教程：多协议通吃、路由分流与真连接测速

如果你不喜欢 Clash 那套 YAML 策略组概念，或者手里除了机场订阅之外，还有自己买海外 VPS 搭建的 VLESS + Reality、Hysteria2 节点，甚至需要在一个列表里同时混排三家不同来源的线路，**v2rayN** 就是 Windows 上最顺手的瑞士军刀。

2026 年的 v2rayN 已经演进到 7.x 跨平台架构，内置了 **Xray-core** 和 **sing-box** 双引擎调度：遇到 VMess、VLESS、Reality、Trojan 默认交给 Xray-core 处理，遇到 Hysteria2、TUIC、WireGuard 等新协议自动无缝切给 sing-box 接管，用户几乎不用操心底层核心兼容问题。

### 1. 官方下载与“缺运行库”避坑

官方 GitHub 仓库：`https://github.com/2dust/v2rayN/releases`

新手在 Assets 列表里最容易下错文件导致双击打不开。看准这两个包的区别：
- **`v2rayN-windows-64-SelfContained.zip`（新手闭眼选这个）**：内置了完整的 .NET 运行环境和最新版的 Xray / sing-box 内核，解压就能直接运行，哪怕你的 Windows 10/11 是刚装好的精简版也不会报错。
- `v2rayN-windows-64.zip`：不含 .NET 桌面运行库，如果你的电脑没装对应版本的 `.NET Desktop Runtime`，双击会弹窗报错要求先去微软官网补装运行库。

解压到纯英文目录（如 `D:\Tools\v2rayN`），**不要在压缩包里直接双击运行**，否则配置文件写不进去，重启后节点全丢。找到目录里的 `v2rayN.exe`，建议右键属性 -> 兼容性 -> 勾选“以管理员身份运行此程序”（方便后续一键开 Tun 模式），或者平时普通启动、用 Tun 时再右键管理员运行。

### 2. 导入订阅链接与单条分享链接（VMess / VLESS / Reality / Hysteria2）

v2rayN 支持两种极高效的节点导入方式：

#### 方式一：导入机场订阅（通用 V2Ray / Base64 订阅）
1. 在机场后台复制 **通用订阅链接 / V2Ray 订阅链接**（如果机场后台同时提供 Clash 订阅和通用订阅，v2rayN 优先复制通用/V2Ray 那一条；新版 v2rayN 也已经能解析大部分标准 Clash YAML 订阅，但通用订阅最稳）。
2. 打开 v2rayN，点击顶部菜单栏 **「订阅分组」->「订阅分组设置」**。
3. 点击 **「添加」**，在「别名」里随便起个名字（例如 `光年梯` 或 `极连云`），把订阅链接粘贴进 **「可选地址(Url)」**。
4. 想让它自动更新，把底部的「自动更新间隔（分钟）」填成 `720`，点确定。
5. 回到主界面，点击顶部 **「订阅分组」->「更新当前订阅（不通过代理）」**。等几秒，下方列表就会把所有节点整整齐齐拉出来。

#### 方式二：剪贴板秒导自建单节点（Ctrl+V）
如果你手里有自建的 `vless://...`、`vmess://...`、`trojan://...`、`hysteria2://...` 分享链接，根本不用点菜单。直接复制链接，切回 v2rayN 主界面按一下 **`Ctrl + V`**，节点瞬间入库。想看或微调里面的 Reality SNI、Fingerprint（如 `chrome`）、uTLS、流控 `xtls-rprx-vision` 等参数，双击该节点即可打开可视化表单直接改，比手搓 JSON 痛快得多。

### 3. 路由分流设置：告别国内网站绕路

v2rayN 刚装好时，很多新手直接点亮系统代理就完事了，结果发现打开国内视频站也走了代理，流量白白烧光。必须确认底部的 **「路由」** 下拉框选在了正确档位：

在主界面最底部的状态栏，你会看到三个关键控制项：
1. **系统代理**：选择 **「自动配置系统代理」**（界面左下角图标会变红，代表系统代理已生效，默认本地混合监听端口是 **`10808`**，HTTP 端口通常在 `10808` 或 `10809`，以状态栏底部显示的 `local:10808` 为准）。
2. **路由（Routing）**：默认一般自带四套预置方案：
   - **`V4-绕过大陆(Whitelist)`（日常最推荐）**：国内 IP 和常见国内域名直接直连，其余海外流量走代理。
   - **`V4-全局(Global)`**：所有流量强行走代理，仅排错用。
   - **`V4-黑名单(Blacklist)`**：只有列表里命中被墙的域名才走代理，其他全部直连。适合特别省流量的场景，但遇到小众新网站容易漏掉需要手动补规则。
3. **自定义分流规则**：如果你用 ChatGPT 或 Claude 遇到地区拦截，或者想让公司内网某个域名强制直连，点击顶部 **「设置」->「路由设置」**，双击当前启用的规则集，就能在可视化规则列表里添加 `domain:openai.com` 走 `proxy`，或 `domain:mycompany.com` 走 `direct`，保存后立即生效。别忘了每隔一两个月点一次 **「检查更新」->「更新 GeoFiles」**，保持国内 IP 段（geoip.dat）和域名库（geosite.dat）是最新的。

### 4. 真连接延迟测试（Ctrl+R）：拒绝被假低延迟忽悠

v2rayN 里有两种测延迟的方法，新手经常用错第一个：
- **Tcping（`Ctrl + P`）**：只测你电脑到节点服务器入口的 TCP 三次握手时间。对于中转专线机场，入口在国内（比如深圳、广州、上海），你用 Tcping 测出来全是 `18ms`、`25ms`，**哪怕这个节点的海外落地机早就宕机了，Tcping 依然显示 20ms 绿灯！**
- **测试服务器真连接延迟（`Ctrl + R`）—— 务必用这个！**
  在主界面按 `Ctrl + A` 全选所有节点，然后按 **`Ctrl + R`**（或右键选“测试服务器真连接延迟”）。v2rayN 会真正通过每个节点去请求海外测试 URL（默认 `gstatic.com/generate_204`），测出来的是**“本地 -> 国内入口 -> 专线 -> 海外落地 -> 目标网站”全程走通的真实耗时**。显示 `-1` 或超时的节点直接淘汰；测完后点一下顶部表头的 **「测试结果(ms)」** 即可按延迟从低到高排序，双击你想用的节点（或者选中按回车）设为活动服务器即可。

### 5. v2rayN 开启 Tun 模式

主界面底部直接有一个 **「启用 Tun」** 开关。勾选之前请确保当前 v2rayN 是以管理员身份运行的（或者已开启其内置服务），勾选后软件会自动通过 sing-box 引擎拉起虚拟网卡。如果你在 v2rayN 里看到本地端口冲突或 Tun 启动失败，先检查后台是不是同时开着 Clash Verge Rev 或其他 VPN 软件——**Windows 电脑上同一时间只能开一个代理客户端的 TUN 模式或系统代理**，两个同时开必打架断网。

---

## 四、Sing-box Windows 客户端与 NekoRay 快速上手

除了 Clash Verge Rev 和 v2rayN 这两座大山，2026 年在开发者和极客圈子里热度飙升的还有 **Sing-box 原生生态** 与 **NekoRay / NekoBox**。如果你喜欢折腾低内存客户端，或者手里有纯 Sing-box 格式的订阅，下面这部分能帮你少走弯路。

### 1. 为什么大家都在聊 Sing-box？Windows 上怎么用？

Sing-box 是由 SagerNet 团队用 Go 写的“通用代理平台”。早年大家在电脑上既要装 V2Ray、又要装 Clash、遇到 Hysteria2 还要单独开插件，而 Sing-box 直接从零重写了一套高度统一的协议栈，把 Shadowsocks、VMess、VLESS、Trojan、Reality、Hysteria2、TUIC、WireGuard、SSH 甚至 Tailscale 全部收编进同一个二进制程序里。它的优势很直白：**内存占用比老引擎更克制、UDP 转发与 TUN 性能极稳、SRS 二进制规则集加载飞快**。

不过原生 Sing-box 是个纯命令行程序，没有界面。Windows 上想要图形化操作 Sing-box，最成熟的选择是 **GUI.for.SingBox**（GitHub 仓库：`GUI-for-Cores/GUI.for.SingBox`）：

1. **下载安装**：去官方 Release 页面下载 Windows 64 位压缩包解压运行，首次打开在「设置 -> 内核」里点一下自动下载最新的 `sing-box.exe` 核心（如果直连下载慢，先开别的代理下完再切回来）。
2. **导入订阅**：在左侧「订阅」栏点击添加，支持直接导入原生 Sing-box JSON 订阅；如果机场只提供了 Clash 或通用订阅，GUI.for.SingBox 内置了基础解析转换逻辑，把链接填进去即可自动转成 Sing-box 配置结构。
3. **规则集与 TUN 开启**：在「配置」里绑定你的订阅和分流规则集（推荐使用官方维护的 `.srs` 二进制规则集，比老式文本规则省内存得多），回到「概览」页点 **启动内核**，再按需打开 **系统代理** 或 **TUN 模式**。

说句实在话：如果你平时只是想安安静静上网写代码、用 AI、看 4K，**没必要为了“追新”硬上 GUI.for.SingBox**。Clash Verge Rev 的 Mihomo 内核在协议支持度上几乎与 Sing-box 持平，而界面易用性和一线机场的开箱兼容度高出一大截。只有当你明确需要 Sing-box 特有的链式路由、极低后台内存占用，或者公司/学校环境必须用原生 Sing-box 配置时，再上它。

### 2. NekoRay / NekoBox for PC 快速上手

**NekoRay**（以及后续演进的 **NekoBox for PC**）是一款基于 Qt 开发的跨平台轻量级桌面客户端，Windows 和 Linux 下长相完全一致，很多双系统开发者非常喜欢它那种不花哨、点开即用的干净感。

1. **获取与版本注意**：原版 `MatsuriDayo/nekoray` 曾多次进入低频维护状态，社区衍生出了活跃维护分支（如 `Mahdi-zarei/nekoray` 或官方的 `NekoBox` 系列）。下载时务必看清 GitHub 仓库的最近 Commit 日期和 Release 校验，别去第三方博客下几年前的老旧包。
2. **三步跑通**：
   - 解压运行 `nekoray.exe`（或 `nekobox.exe`），首次弹窗选核心引擎，直接选 **sing-box**。
   - 顶部点击 **「程序」->「新建配置」** 或 **「首选项」->「分组」** 添加机场订阅 URL，点 **「更新订阅」** 拉出节点列表。
   - 右键选中一个延迟低、真连接通的节点点击 **「启动」**，然后在顶部勾选 **「系统代理」** 或 **「Tun 模式」**（勾选 Tun 前需以管理员身份重启软件）。
3. **适合谁**：如果你的 Windows 是一台内存只有 8GB 的老旧办公本，跑大型 WebView 界面觉得吃力，或者你经常在 Ubuntu 和 Windows 之间无缝切换、想保持一模一样的操作习惯，NekoRay/NekoBox 是非常舒服的备选。

---

## 五、Windows 专属痛点排查：UWP 商店、关代理断网与终端命令行

装好客户端只是万里长征第一步。Windows 系统的网络架构比 macOS 碎得多——既有 WinINET 系统代理、又有 WinHTTP、还有微软自己搞的 UWP 沙盒隔离和各种不认系统代理的命令行工具。下面这三大高频痛点，几乎每个 Windows 用户都会撞上至少两次，收藏好直接照抄解决。

### 痛点一：Microsoft Store、Xbox、微软天气等 UWP 应用死活连不上网

**症状**：Chrome 和 Edge 刷 YouTube 飞快，但打开 Microsoft Store 提示“检查你的连接”、Xbox 应用登录一直转圈、微软 To Do / OneNote UWP 版同步失败，或者下载商店软件进度条永远卡在 0%。

**根因**：Windows 10/11 给所有 UWP（商店版）应用套了一层叫 **AppContainer** 的安全沙盒。微软默认禁止沙盒内的应用访问本机回环地址（`127.0.0.1` 或 `localhost`）。当你开启「系统代理」后，系统告诉所有软件“去连 `127.0.0.1:7897` 上网”，普通 Win32 软件（Chrome 等）乖乖照办，UWP 应用却被沙盒防火墙一巴掌拍死——既不让它连 `127.0.0.1`，它又按系统配置不去直连，直接原地断网。

**三种根治方法（任选其一，推荐方案 1）**：

#### 方案 1：Clash Verge Rev 内置一键解除 UWP 回环限制（最省事）
1. 打开 Clash Verge Rev，进入左侧 **「设置」->「系统设置」**（或「Verge 设置」里的杂项工具区）。
2. 找到 **「UWP 工具」/「解除 UWP 应用回环限制」（EnableLoopback）**，点击打开弹窗（会请求管理员权限）。
3. 在弹出的 `EnableLoopback` 窗口里，找到 `Microsoft Store`、`Xbox`、`Microsoft.WindowsStore` 等你需要联网的商店应用打勾，嫌麻烦也可以直接点左上角的 **「Exempt All」（全部豁免）**。
4. **最关键的一步**：点左上角的 **「Save Changes」（保存更改）**，再关闭窗口！很多人只勾选没点保存，白忙活一场。保存后重启一下 Microsoft Store，立刻丝滑加载。

#### 方案 2：用 PowerShell 命令手动放行（适合 v2rayN / NekoRay 用户）
右键开始菜单，点击 **「终端（管理员）」** 或 **「Windows PowerShell（管理员）」**，如果你只需要单独放行微软商店，直接粘贴下面这行回车：

```powershell
CheckNetIsolation LoopbackExempt -a -n="Microsoft.WindowsStore_8wekyb3d8bbwe"
```

如果想一次性把系统里所有已安装的 UWP 应用全部解除回环限制，直接跑下面这段循环命令：

```powershell
Get-AppxPackage | ForEach-Object { CheckNetIsolation LoopbackExempt -a -n="$($_.PackageFamilyName)" }
```

看到刷出一排 `确定` / `OK` 就大功告成了。想恢复默认限制时，把上面命令里的 `-a` 换成 `-c`（清除全部）即可。

#### 方案 3：直接切到 TUN 模式并关闭系统代理
因为 TUN 模式是在虚拟网卡层接管流量，不走 `127.0.0.1` 本地回环代理，所以只要关闭系统代理、只开 TUN 模式，UWP 应用压根不会触发 Loopback 拦截。如果你经常打 Xbox 联机或用微软商店下大型游戏，直接用 TUN 模式最干净。

---

### 痛点二：关掉代理软件或电脑异常重启后，彻底断网（连百度都打不开）

**症状**：明明右下角 Wi-Fi / 有线网图标显示“已连接 Internet”，微信和 QQ 甚至还能收发消息，但打开任何浏览器（Chrome/Edge）访问百度、淘宝、知乎全都报错 **`ERR_PROXY_CONNECTION_FAILED`（无法连接到代理服务器）**。

**根因**：正常点「退出」关闭 Clash Verge Rev 或 v2rayN 时，软件会在临死前把 Windows 注册表里的 `ProxyEnable` 从 `1` 改回 `0`。但如果你直接强制重启电脑、拔电源、蓝屏，或者在任务管理器里粗暴“结束任务”，软件没来得及擦屁股，Windows 就一直死脑筋地把所有浏览器请求往早已没人监听的 `127.0.0.1:7897`（或 `10808`）里塞。

**三步急救法**：

1. **图形界面 10 秒修复（首选）**：
   按快捷键 `Win + I` 打开 Windows 设置 -> 点击左侧 **「网络和 Internet」** -> 点击 **「代理」** -> 在「手动设置代理」这一栏点 **「编辑」** -> 把 **「使用代理服务器」** 开关拨到 **关** -> 点 **「保存」**。刷新网页，瞬间满血复活。
2. **命令行一键清零（如果设置页面打不开或开关灰掉）**：
   打开 PowerShell 或 CMD，复制粘贴下面两行回车：
   ```powershell
   reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyEnable /t REG_DWORD /d 0 /f
   reg delete "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyServer /f
   ```
3. **极端情况（TUN 虚拟网卡残留导致全网瘫痪）**：
   如果强制关机前开着 TUN 模式，重启后连微信都断网、网卡列表里留着一张死掉的虚拟网卡，以管理员身份打开终端执行网络栈重置并重启电脑：
   ```powershell
   netsh winsock reset
   netsh int ip reset
   ipconfig /flushdns
   ```
   **预防习惯**：平时关机前不用刻意去点退出，现代 Windows 正常关机流程会给托盘程序发退出信号让它自动清理；**千万别养成直接去任务管理器“强杀代理进程”的习惯**，想关闭就右键右下角托盘图标点正规的「退出」。

---

### 痛点三：Git、Python (pip/uv)、npm、CMD、PowerShell 与 WSL2 命令行走代理

程序员、科研党和 AI 玩家在 Windows 上最常骂娘的场景：浏览器开 GitHub 嗖嗖快，切到 PowerShell 敲一行 `git clone https://github.com/...`、`pip install`、`uv sync` 或 `curl`，直接卡死 60 秒后甩给你一个 `Failed to connect to github.com port 443: Timed out`。

原因很简单：**命令行程序默认不鸟 Windows 的系统代理**。

解决它有两条路：**懒人通杀路**是直接把 Clash Verge Rev 或 v2rayN 的 **TUN 模式** 打开，让虚拟网卡在底层把终端流量全兜走，一行命令都不用配；但如果你不想开全局 TUN（比如公司内网冲突或打游戏怕增延迟），或者某些工具开了 TUN 依然遇到证书/连接怪毛病，下面这套精准环境变量配置请直接抄作业。

> **抄作业前先确认你自己的端口号！**
> - **Clash Verge Rev**：默认混合端口 **`7897`**（可在「设置 -> Clash 设置 -> 端口设置」核对，支持 HTTP 和 SOCKS5 同端口复用）。
> - **v2rayN**：默认混合端口 **`10808`**（旧版常见 HTTP 为 `10809`、SOCKS 为 `10808`，直接看软件最底部的状态栏数字）。
> 下面命令统一以 `7897` 举例，用 v2rayN 的把 `7897` 换成 `10808` 即可。

#### 1. PowerShell 与 CMD 临时开启终端代理（只对当前窗口生效，关掉即还原）

在 **PowerShell** 中运行：
```powershell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```
验证是否生效：运行 `curl.exe -I https://www.google.com`（注意在 PowerShell 里要加 `.exe`，否则 `curl` 会被映射成 `Invoke-WebRequest`），看到返回 `HTTP/1.1 200 OK` 就通了。想在当前窗口取消代理：
```powershell
Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY
```

在传统 **CMD（命令提示符）** 中运行：
```cmd
set http_proxy=http://127.0.0.1:7897
set https_proxy=http://127.0.0.1:7897
```
（千万别把 CMD 的 `set` 粘贴到 PowerShell 里，在 PowerShell 里 `set` 是 `Set-Variable` 的别名，敲完完全不报错但压根没生效，这是 Windows 终端第一大坑！）

#### 2. Git 走代理配置（支持 HTTPS 与 SSH 443 端口）

**只针对 GitHub 走代理（强烈推荐，不影响公司内网 GitLab / Gitee）**：
```bash
git config --global http.https://github.com.proxy http://127.0.0.1:7897
git config --global https.https://github.com.proxy http://127.0.0.1:7897
```
如果你所有 Git 仓库都在海外，也可以设全局：
```bash
git config --global http.proxy http://127.0.0.1:7897
git config --global https.proxy http://127.0.0.1:7897
```
哪天不想用了，一键取消：
```bash
git config --global --unset http.proxy
git config --global --unset https.proxy
```

**如果你习惯用 `git@github.com:...` 的 SSH 协议拉代码**：上面的 `http.proxy` 对 SSH 无效。打开 `C:\Users\<你的用户名>\.ssh\config`（没有就新建一个无后缀文件），写入以下配置（利用 Git for Windows 自带的 `connect.exe` 走本地代理，并绕开运营商对 22 端口的干扰）：
```sshconfig
Host github.com
    HostName ssh.github.com
    User git
    Port 443
    ProxyCommand "C:/Program Files/Git/mingw64/bin/connect.exe" -H 127.0.0.1:7897 %h %p
```
保存后跑 `ssh -T git@github.com`，看到 `Hi xxx! You've successfully authenticated` 就算彻底打通。

#### 3. Python (pip / uv) 与 Node (npm / pnpm) 避坑

- **Python `pip` / `uv`**：它们都会自动读取当前终端的 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量。如果不想设环境变量，临时给单次命令加参数也行：
  `pip install requests --proxy http://127.0.0.1:7897`
  **高频报错提醒**：如果你在环境变量里写了 `socks5://127.0.0.1:7897`，Python 的 `requests` 和 `pip` 会报错 `Missing dependencies for SOCKS support`，需要额外装 `PySocks`。所以**给终端配环境变量时，一律优先写 `http://127.0.0.1:7897`（注意 HTTPS_PROXY 的值也写 `http://` 开头，不是 `https://`！）**，能避开 90% 的 SSL 握手和依赖报错。
- **Node.js `npm`**：
  ```bash
  npm config set proxy http://127.0.0.1:7897
  npm config set https-proxy http://127.0.0.1:7897
  ```
  取消命令：`npm config delete proxy` 和 `npm config delete https-proxy`。

#### 4. Windows 11 的 WSL2（Ubuntu 子系统）怎么自动共享宿主机代理？

以前在 WSL2 里配代理要查宿主机虚拟网桥 IP、开局域网允许连接、关防火墙，麻烦得要命。在 Windows 11 22H2 及更新版本里，微软直接给了终极解法——**镜像网络模式（Mirrored Networking）**。

在 `C:\Users\<你的用户名>\.wslconfig` 文件里加上：
```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
```
然后在 PowerShell 跑 `wsl --shutdown` 重启一次 WSL2。之后 WSL2 会直接共享 Windows 的回环网络和代理状态，你在 Clash Verge Rev 里开了系统代理或 TUN 模式，Ubuntu 子系统里直接就能丝滑 `apt update`、`git clone` 和 `docker pull`，彻底告别手动改 IP 的苦日子。

> 如果你客户端、终端都确认通了，但打开 ChatGPT 还是提示拒绝访问、或者 Netflix 只能看自制剧、视频缓冲转圈，这类属于**节点 IP 纯净度与分流规则问题**，建议直接对照我们的 [ChatGPT / Netflix 报错与超时排查指南](/guide/troubleshooting-chatgpt-netflix-timeout/) 逐项定位。

### 痛点四：系统时间偏差超过 90 秒，导致 VMess 与 TLS 节点全军覆没

如果你是 Windows + Linux 双系统用户，或者台式机主板电池快没电，偶尔会遇到一种极其诡异的故障：**同一条机场订阅在手机上飞快，导进 Windows 的 Clash Verge Rev 或 v2rayN 里却全部超时（Timeout）**，换节点、重装软件全没用。

先看一眼电脑右下角的系统时间！VMess 协议为了防重放攻击，强制要求客户端和服务器时间误差必须在 **90 秒以内**；而 Trojan、VLESS + Reality、Hysteria2 的 TLS 证书校验对系统日期同样敏感。一旦你电脑时间慢了三分钟甚至差了一天，握手直接被服务端静默丢弃。

**一键校准方法**：右键任务栏右下角的时间 -> **「调整日期和时间」** -> 开启 **「自动设置时间」** 并点击 **「立即同步」**；如果按钮点不动，在管理员 PowerShell 里跑两行：
```powershell
net start w32time
w32tm /resync /force
```
同步完时间再测速，原本一片红的节点大概率瞬间全绿。

### 附：Windows 客户端连不上网 30 秒速查清单

遇到突发故障别急着重装系统或到处乱改设置，按下面这张表从上往下花 30 秒过一遍，95% 的问题都能当场揪出元凶：

| 异常现象 | 高概率元凶 | 最快解决动作 |
| :--- | :--- | :--- |
| 浏览器打不开外网，国内正常 | 开了直连模式 / 节点失效 / 未点选激活订阅 | 切回规则模式，测真连接延迟，换个延迟正常的节点 |
| 浏览器连百度都报 `ERR_PROXY_CONNECTION_FAILED` | 代理软件异常退出，注册表残留系统代理 | 去 Windows 设置 -> 网络 -> 代理，关掉手动代理开关 |
| 微软商店、Xbox 提示无网络 | UWP AppContainer 回环拦截 | Clash Verge Rev 里点 UWP 解除回环并保存，或改用 TUN 模式 |
| 浏览器正常，但 `git` / `pip` / PowerShell 超时 | 命令行不读系统代理 | 开 TUN 模式，或在终端设置 `HTTP_PROXY` / `HTTPS_PROXY` |
| 手机能用，Windows 全部节点超时 | 系统时间偏差 > 90 秒，或杀软隔离了内核文件 | 同步 Windows 系统时间，把客户端目录加进杀软白名单 |
| 开启 TUN 模式后整个电脑断网 | 开了两个代理客户端抢网卡，或严格路由冲突 | 彻底退出多余 VPN/加速器，重启服务模式再试 |

---

## 六、2026 Windows 代理客户端订阅源搭配建议：软件只是车，线路才是油

把 Clash Verge Rev 或 v2rayN 调教得再溜，如果你导入的是一条晚高峰丢包 20%、动不动跑路失联的劣质机场订阅，体验照样是一场灾难。反过来，如果你选对了**原生提供高质量 Clash/Mihomo 订阅、内置精细分流规则、晚高峰稳且售后靠谱**的机场，你在 Windows 上的全部折腾成本几乎为零——导入、点选、开用，一气呵成。

结合我们站点针对晚高峰稳定性、线路冗余、真实速度和客服响应的长期实测（完整榜单和打分明细可见 [2026 机场排行榜](/ranking/) 与 [Clash 机场专项评测](/clash-airport/)），Windows 用户按下面这套梯队来搭配订阅源最省心：

| 梯队推荐 | 机场名称 | 实测亮点（Windows 适配视角） | 主推高性价比套餐（原价） | 优惠码 | 入口链接 |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **第 1 名（主力首选）** | **[光年梯](/jichang/guangnian/)** | 综合 9.6 分第一；**原生 Clash/Mihomo 订阅开箱即用**，AI 与流媒体策略组划分极细，晚高峰不断流，工单客服响应极快 | **89 元/年（每月 50G）**<br>**89 元 200G 不限时**<br>月付 18 元起步 | `GNT80` | [光年梯官网](https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu) |
| **第 2 名（主力/大流量首选）** | **[极连云](/jichang/jilian-cloud/)** | 综合 9.4 分紧咬榜首；专线冗余充足，同时兼容 Clash Verge Rev 与 v2rayN 订阅，中大流量档位单价扎实 | **96 元/年（每月 60G）**<br>月付 18 元起步（多档大流量） | `JLY888` | [极连云官网](https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW) |
| **第 3 名（低门槛备选）** | **快狸** | 综合 8.7 分；15 元月付门槛更低，50G～1T 五档清晰，适合预算紧的轻量用户试水 | 月付 15 元起步 | `kl888` | [快狸官网](https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY) |
| **第 4 名（中档备用）** | **速界** | 综合 8.4 分；15 元月付起步，130G/260G 中档流量适合作主力外的第二条备用订阅 | 月付 15 元起步 | `sujie888` | [速界官网](https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w) |
| **第 5 名（冷门地区补充）** | **边缘节点** | 综合 8.1 分；25 元/月 100G 起步，适合有特定冷门地区节点补充需求的用户 | 月付 25 元 / 100G 起步 | `xk808` | [边缘节点官网](https://wep.edgenovaaff.com/#/?code=usOeYuIj) |

### 给 Windows 用户的两条实在搭配建议

1. **绝大多数日常办公、写代码、刷 AI 的用户，首选「光年梯」做主订阅**：
   我们在 Windows 11 的 Clash Verge Rev 上实测 [光年梯](/jichang/guangnian/) 时，最舒服的一点就是**省心**。复制订阅粘进去，节点分组和分流规则直接拉满，不需要你自己去找第三方在线订阅转换（也不必冒着把订阅链接暴露给未知转换站的风险）。如果你每月用量在 50G 以内，直接冲它的 **89 元/年（每月 50G）** 小包，结算时填入优惠码 `GNT80` 还能核验折扣；如果你平时流量用得忽高忽低，或者想给手里现有线路配一条永不过期的“保命备用线”，它的 **89 元 200G 不限时流量包** 是目前市面上极少见的真良心配置。新手第一次用客户端万一碰到导入报错、规则选错，光年梯的工单客服响应速度也是五家里最快的，不用干等。
2. **每月流量卡在 50G～60G 边缘，或者看 4K 视频、拉 Docker/大模型比较多，重点看「极连云」**：
   [极连云](/jichang/jilian-cloud/) 的晚高峰硬实力与光年梯非常接近，首推它的 **96 元/年（每月 60G）** 套餐（优惠码 `JLY888`），比 89 元多掏 7 块钱，一年多拿 120G 流量，对经常看 YouTube 4K 和同步 Git 仓库的 Windows 桌面用户宽裕不少。如果你重度依赖网络干活、不能接受任何半小时断网风险，最稳妥的老司机做法是**“主 + 备”双订阅组合**：在 Clash Verge Rev 里同时导入极连云（主力年付/大流量月付）+ 光年梯（89 元 200G 不限时包），平时主力稳稳跑，万一哪天本地运营商跨网抽风，点两下鼠标切到备用订阅继续干活，彻底告别焦虑。

> **最后的消费提醒**：任何机场都不建议一上来就买两年、三年超长周期套餐。哪怕是排在第一、第二的光年梯和极连云，如果你之前没在自家宽带（电信/联通/移动）环境下用过，最稳的节奏是先花 18 元买一个月付测一周晚高峰（晚上 8 点到 11 点半），确认 Clash Verge Rev 或 v2rayN 在自己电脑上流畅无卡顿，再入手百元内的年付或不限时套餐。客户端装对、痛点排清、线路选稳，你在 Windows 上这套环境就能踏踏实实用上好几年。
