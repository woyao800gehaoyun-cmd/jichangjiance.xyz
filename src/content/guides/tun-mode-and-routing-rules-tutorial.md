---
title: "TUN模式与Clash/Sing-box分流规则实战教程2026：全应用接管与国内网站不减速｜机场检测"
description: "2026 TUN虚拟网卡模式与分流规则深度教程：讲透系统代理与TUN模式区别、system/gvisor/mixed栈选择、开代理国内变慢与公司内网冲突修复，以及按域名和进程编写自定义分流规则。"
h1: "TUN 模式与分流规则实战教程 2026：接管全系统流量且让国内网站与公司内网不减速"
summary: "浏览器能翻墙但终端、游戏、桌面软件死活连不上，根源在于系统代理管不到所有进程。开启 TUN 虚拟网卡模式再配合正确的 Fake-IP 白名单与进程分流规则，既能接管全流量又能保证国内网站与内网秒开。"
lastmod: "2026-12-21"
pubDate: "2026-12-21"
keywords: ["TUN模式教程", "Clash分流规则", "国内网站变慢解决", "Fake-IP白名单", "按进程分流", "Sing-box TUN模式"]
category: "使用教程"
platform: "TUN / 分流规则"
order: 9
faq:
  - q: "开启 TUN 模式后，原来的“系统代理”开关还需要开着吗？"
    a: "一般不需要同时开启。TUN 模式已经在操作系统网络层接管了所有 TCP 和 UDP 流量，关闭系统代理可以避免部分桌面软件走“先走 HTTP 代理再被 TUN 拦截”的冗余路径。但如果你遇到个别强制读取系统代理环境变量的旧版工具，同时开启通常也不会冲突，只是日常建议单开 TUN 即可。"
  - q: "Clash Verge Rev 找不到 TUN 模式或者点了开关立刻弹回去怎么办？"
    a: "在 Windows 上 90% 是因为没有安装 Service Mode（服务模式），普通用户权限无法创建 Wintun 虚拟网卡和修改系统路由表。进入 Clash Verge Rev 设置，点击“服务模式”旁边的安装按钮并同意 UAC 提权，重启内核后再开 TUN 即可。如果安装失败，先检查杀毒软件是否拦截了 clash-verge-service.exe。"
  - q: "TUN 模式里的 system、gvisor 和 mixed 协议栈怎么选？"
    a: "日常首选 mixed（混合栈）：它让 TCP 走系统原生协议栈保证高吞吐和低 CPU 占用，让 UDP 走 gvisor 保证游戏联机、语音通话和 QUIC 协议的兼容性。如果你的电脑装有严格的企业防火墙导致 mixed 偶发断流，再切到纯 gvisor；追求千兆宽带极限跑满且系统环境纯净时，可以切到 system。"
  - q: "开了 TUN 模式后，淘宝、B站变慢，或者微信图片加载转圈是什么原因？"
    a: "主要有两个根源：一是 DNS 配置把国外 DoH 放在了默认解析里，导致国内网站被解析到海外 CDN 节点；二是没有把局域网、国内即时通讯和 STUN/NTP 域名加入 fake-ip-filter 白名单。把国内加密 DNS 设为 default-nameserver 与 direct-nameserver，并补全 fake-ip-filter 白名单即可秒恢复原速。"
  - q: "开了 TUN 模式后公司内网、家里 NAS 或局域网打印机连不上了怎么修？"
    a: "把私有保留网段（10.0.0.0/8、172.16.0.0/12、192.168.0.0/16）写进 TUN 的 route-exclude-address，并在分流规则最顶部加上 IP-CIDR,192.168.0.0/16,DIRECT,no-resolve。如果公司内网走的是私有域名（例如 gitlab.corp.local），还需要把该后缀加入 fake-ip-filter，并用 nameserver-policy 指定公司内网 DNS 服务器来解析。"
  - q: "为什么我在 Clash 里手改了分流规则，过两天更新机场订阅全没了？"
    a: "因为直接修改订阅生成的配置文件会在下次“更新订阅”时被远程文件整体覆盖。正确做法是在 Clash Verge Rev 中使用全局扩展覆写配置（Merge YAML）或脚本覆写，通过 prepend-rules 把自定义规则动态插入到所有订阅规则最前面，之后怎么更新订阅都不会丢。"
---

很多人刚把代理客户端装好时，都会遇到一个让人抓狂的现象：Chrome 浏览器里打开 Google、YouTube、ChatGPT 全都丝滑秒开，结果一回到命令行敲 `git clone`，或者打开 Cursor 写代码、用 Docker 拉镜像、进 Steam 联机、开 Telegram 桌面版，界面直接转圈到超时，甚至报错 `connection refused` 或 `TLS handshake timeout`。

这时候去测节点延迟，节点明明绿油油的只有几十毫秒；去问机场客服，客服测完也说线路完全正常。问题压根不在节点，而在你开的是**系统代理**，不是 **TUN 虚拟网卡模式**。

而另一批已经摸索着打开了 TUN 模式的用户，很快又会踩进第二个坑：所有软件倒是都能联网了，可国内网站反而变慢了——淘宝商品图半天刷不出来、B 站视频切清晰度转圈、微信电脑版发图卡住，甚至连家里路由器后台 `192.168.1.1`、公司内网 OA 系统、局域网共享打印机、NAS 统统打不开。于是只能来回开关代理，搞得身心俱疲。

这篇文章不讲虚的概念，直接从操作系统网络层出发，把 **TUN 虚拟网卡模式的工作原理、四大平台开启与权限排坑、`system / gvisor / mixed` 协议栈取舍、国内网站减速与公司内网/企业 VPN 冲突修复、以及按域名和进程编写自定义分流规则** 全部拆透。如果你还没在电脑上装好客户端，可以先按 [Clash Verge Rev Windows 2026 完整安装教程](/guide/clash-verge-rev-windows-tutorial-2026/) 把基础环境搭起来，再顺着本文一步步调教到“全天候开着无感、内外网各跑各的高速”状态。

---

## 一、系统代理 vs TUN 模式：为什么浏览器能翻墙，其他软件却死活走不了？

想彻底解决“部分软件不走代理”和“开了代理国内变慢”这两个问题，必须先搞清楚代理软件接管流量的两种完全不同的机制：**应用层的系统代理**和**网络层的 TUN 虚拟网卡**。

### 1.1 系统代理（HTTP / SOCKS5）只是“君子协定”

当你在 Clash Verge Rev、v2rayN 或 ClashX 里勾选“系统代理（System Proxy）”时，客户端干的事情其实非常朴素：它在本地监听一个端口（比如 `127.0.0.1:7897`），然后修改操作系统的代理设置项——在 Windows 里是写入注册表 `HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings`，在 macOS 里是写入当前网卡的网络偏好设置。

关键在于：**操作系统本身并不会强迫任何程序去读这个设置。**

能不能走上代理，全看软件开发者写代码时有没有主动去读系统的代理配置：

- **听话的软件**：Chrome、Edge、Firefox（设为使用系统代理时）、Safari、部分 Electron 壳子应用，启动时会主动去查系统代理地址，把 HTTP/HTTPS 请求转发给 `127.0.0.1:7897`。
- **不听话的软件**：PowerShell、CMD、Git Bash、`curl`、`pip`、`npm`、`go get`、Docker Desktop 引擎、Python `requests` 的部分底层调用、绝大多数 PC 网游和反作弊程序、Windows UWP 应用（微软商店、Xbox、OneDrive 部分同步模块）、以及大量只走底层 Socket 通信的桌面软件，压根不看注册表里的系统代理。
- **半听话的软件**：像 Telegram、Discord、VS Code / Cursor 插件，虽然浏览器内核部分可能会读系统代理，但语音通话（UDP）、终端内置进程、语言服务器（LSP）或者底层更新器常常直接绕过系统代理发包，导致出现“界面能打开、语音连不上”或“主窗口能登录、AI 代码补全一直超时”的割裂体验。

更要命的是，HTTP 系统代理天生**无法承载 UDP 流量**。现在的网络环境里，QUIC（HTTP/3）、在线游戏联机、Discord/Telegram 语音、WebRTC 视频会议全靠 UDP，系统代理对这些流量基本束手无策。

### 1.2 TUN 虚拟网卡模式：在操作系统网络层直接“截胡”

TUN 模式的思路完全不同。它不再指望应用程序自己乖乖把流量送到本地端口，而是直接向操作系统内核注册一张**虚拟网卡**（Windows 上通常基于 Wintun 驱动，网卡名叫 `Meta` 或 `Clash`；macOS 上是系统原生的 `utun3` / `utun4`；Linux 上是 `tun0`）。

虚拟网卡建好之后，Mihomo（Clash Meta）或 Sing-box 内核会顺手修改操作系统的**路由表**。为了不粗暴删掉你原本宽带或 Wi-Fi 的默认网关 `0.0.0.0/0`，现代代理内核通常会插入两条更精细的路由规则：

- `0.0.0.0/1` → 指向 TUN 虚拟网卡
- `128.0.0.0/1` → 指向 TUN 虚拟网卡

在 IP 路由的“最长前缀匹配”原则下，`/1` 的优先级高于原本的 `/0`。这两条合起来正好覆盖了整个 IPv4 地址空间。于是，不管你电脑上跑的是浏览器、PowerShell 终端、Docker 容器、Steam 游戏还是某个冷门工业软件，只要它往外发 TCP、UDP 甚至 ICMP（Ping）数据包，操作系统内核都会在第三层（网络层）直接把包丢进 TUN 虚拟网卡。

接着，代理内核从虚拟网卡里把这些原始 IP 数据包捞出来，拆包还原出目标域名（配合 Fake-IP 或流量嗅探 Sniffer）和发起请求的进程名，再对照你的分流规则决定：

1. 命中直连规则（国内网站、局域网 IP、下载器进程）→ 从物理网卡（以太网 / Wi-Fi）直接发出去，不经过代理服务器；
2. 命中代理规则（海外网站、AI 服务、开发工具）→ 加密打包，通过节点发往海外服务器。

整个过程对应用程序完全透明。应用程序以为自己只是在正常连网，根本不知道下面有一层代理在精准分流。这就是为什么一开 TUN 模式，终端、游戏、Docker、UWP 瞬间全部打通。

### 1.3 一张表对比：系统代理 vs TUN 模式怎么选

| 对比维度 | 系统代理（HTTP / SOCKS5） | TUN 虚拟网卡模式 |
| --- | --- | --- |
| 工作层级 | 应用层（L7） | 网络层（L3 虚拟网卡） |
| 流量接管范围 | 仅限主动读取系统代理的软件（主要是浏览器） | 操作系统内所有进程（终端、游戏、UWP、Docker、桌面软件） |
| UDP 流量支持 | 不支持（HTTP）或需软件单独配置 SOCKS5 UDP | 原生完整支持（游戏、语音、QUIC/HTTP3 全通） |
| 系统权限要求 | 普通用户权限即可 | 需要管理员/服务权限（创建虚拟网卡和写路由表） |
| 对内网与 VPN 的影响 | 几乎无冲突 | 若未配置网段排除，易与公司内网、NAS、企业 VPN 冲突 |
| 资源占用 | 极低 | 略高于系统代理（高速下载时视协议栈而定） |
| 适用场景 | 仅用浏览器查资料、公司电脑严格锁定网卡权限 | 日常主力全场景使用、开发、游戏、多桌面软件并行 |

一个经常被问到的问题：**开了 TUN 模式之后，要不要把“系统代理”关掉？**

答案是**建议关掉**。TUN 已经把整机流量全兜住了，你再开着系统代理，浏览器发请求时就会先走一遍 HTTP 代理端口，等于多绕了一层不必要的本地封装；而且某些软件（比如部分版本的 Git 或 Python 工具）检测到系统环境变量里有 `HTTP_PROXY` 反而会因为证书或协议不匹配报错。只有在极少数老旧软件强制校验系统代理字段时，才需要把两者同时打开。

### 1.4 规则模式（Rule）vs 全局模式（Global）：为什么千万别长期开全局？

把 TUN 模式打开后，另一个极易踩坑的地方是出站模式的选择。几乎所有客户端都有三个模式：**规则模式（Rule）**、**全局模式（Global）**、**直连模式（Direct）**。

很多新手觉得“规则模式太麻烦，直接开全局模式一劳永逸”。如果你开的是系统代理加全局模式，顶多只是浏览器访问国内网站慢一点；但如果你开的是 **TUN 模式 + 全局模式**，后果会立刻放大：

1. **国内网站全部绕地球一圈**：你打开淘宝、京东、B 站、网易云音乐，数据包会先飞到香港/日本/新加坡的机场节点，再由海外节点跨海连回国内服务器，延迟从 15ms 飙升到 150ms 以上，视频缓冲慢、图片刷不出。
2. **机场流量瞬间蒸发**：你后台挂着 Windows 系统更新、Steam 国区下载、微信自动同步群文件、网盘备份，在 TUN + 全局模式下，几十个 G 的国内流量全会走代理节点，一个月几百 G 的套餐两天就能烧光。
3. **触发国内风控与账号异常**：银行 App、支付宝、微信支付、部分国内网游和政企系统一旦发现你的登录 IP 突然变成海外机房 IP，轻则反复弹验证码，重则直接限制登录或冻结风控。

**正确的使用姿势只有一个**：日常 99% 的时间保持 **TUN 模式 + 规则模式（Rule）**。全局模式（Global）唯一的用途，是在你发现某个冷门海外网站打不开时，临时切过去 10 秒钟验证“到底是节点坏了，还是分流规则漏掉了这个域名”。验证完立刻切回规则模式，然后把漏掉的域名补进自定义规则里。

---

## 二、全平台开启 TUN 模式实操与权限排坑

不同操作系统对虚拟网卡和路由表的权限管控完全不同。下面按 Windows、macOS、Linux、Android 四个平台，把开启步骤和最容易卡死的权限坑一次性讲清。

### 2.1 Windows（Clash Verge Rev / v2rayN）：Service Mode 是关键

在 Windows 10 / 11 上，普通用户进程没有权限安装 Wintun 驱动，也没有权限修改系统路由表。如果你直接以“右键 -> 以管理员身份运行”打开客户端，虽然能开 TUN，但会带来两个很烦人的副作用：一是每次开机自启都会被 Windows UAC 弹窗拦截，导致开机自启失效；二是管理员权限的窗口在 Windows 安全机制下无法直接拖放普通权限资源管理器里的配置文件。

因此，在 **Clash Verge Rev** 里，最优雅也最稳定的做法是安装 **Service Mode（服务模式）**，让一个后台系统服务专门负责拉起内核和建虚拟网卡，前台界面照常以普通权限运行。

**标准操作步骤：**

1. 打开 Clash Verge Rev，进入左侧栏的 **设置（Settings）**；
2. 找到 **服务模式（Service Mode）** 一栏，点击右侧的 **安装（Install）** 按钮，在弹出的 Windows UAC 提权框中点“是”；
3. 等待右侧图标变成绿色盾牌（或显示已安装/运行中），客户端会自动重启内核；
4. 回到设置页，打开 **虚拟网卡模式（TUN Mode）** 开关，同时顺手把 **系统代理（System Proxy）** 关掉；
5. 打开 Windows“控制面板 -> 网络和共享中心 -> 更改适配器设置”，如果看到多出了一张名为 `Meta` 或 `Clash` 的虚拟网卡且状态为已连接，就说明接管成功。

**Windows 下最常见的 3 个翻车点及修复：**

- **坑 1：点击安装服务模式报错，或者安装完点 TUN 开关立刻弹回关闭。**
  排查火绒、360、迈克菲或 Windows Defender 的拦截记录。很多安全软件会把 `clash-verge-service.exe` 或内核自带的 `wintun.dll` 误判为驱动注入行为直接隔离。把 Clash Verge Rev 的安装目录和配置目录加入杀软白名单，卸载残留服务后重新安装。
- **坑 2：旧版本残留服务冲突（常见于从 Clash for Windows 迁移过来）。**
  如果你以前装过老版 CFW 的 Service Mode，旧服务可能还占着系统服务表。用管理员权限打开 PowerShell，执行以下命令清理并核对服务状态：

```powershell
# 查看当前残留的 clash 相关服务
Get-Service | Where-Object { $_.Name -like "*clash*" -or $_.Name -like "*verge*" }

# 如果有已停止或异常的旧服务，先停止再删除（以旧版 clash_core_service 为例）
Stop-Service -Name "clash_core_service" -Force
sc.exe delete "clash_core_service"
```

- **坑 3：v2rayN 用户开 TUN 失败。**
  v2rayN 默认没有内置独立系统服务，开启底部“启用 Tun”时必须先确保 v2rayN 本身是以管理员身份运行的，并且内核切到了 `sing-box`（v2rayN 的 TUN 功能底层调用的是 sing-box 内核）。建议开启设置里的“以管理员身份启动（通过计划任务绕过 UAC）”，这样开机自启才不会卡在权限弹窗上。

### 2.2 macOS（Clash Verge Rev / Mihomo Party / Sing-box）

macOS 的虚拟网卡叫 `utun`，系统自带驱动，不需要像 Windows 那样折腾 Wintun，但依然需要给内核授予 root 提权（通常通过安装 Helper 辅助工具或给内核文件设置 `setuid`）。

**标准操作步骤：**

1. 在 Clash Verge Rev（macOS 版）设置中，先安装 **服务模式（Service Mode）**，输入你的 Mac 开机密码完成授权；
2. 打开 **TUN 模式**，如果系统弹出“正在尝试修改网络配置”或“添加代理/网络扩展”，点击允许；
3. 打开终端（Terminal），用下面两条命令验证虚拟网卡和路由表是否真正生效：

```bash
# 1. 查看是否生成了新的 utun 网卡并分配了 198.18.0.1 网段地址
ifconfig | grep -A 3 "utun"

# 2. 查看 IPv4 路由表，确认 0/1 和 128.0/1 指向了对应的 utun 接口
netstat -rn -f inet | head -n 20
```

**macOS 专属排坑：强制杀掉客户端后整机断网怎么办？**

macOS 下如果你不是正常退出客户端，而是直接“强制退出”或内核意外崩溃，有时候系统里的 DNS 设置还会残留在 `198.18.0.2` 或者代理地址没清空，导致关了软件反而彻底上不了网。不用重启电脑，直接进“系统设置 -> 网络 -> 当前 Wi-Fi/以太网 -> 详细信息 -> DNS”，把异常的 `198.18.x.x` 删掉恢复自动获取，或者在终端跑一条重置命令（假设主网卡是 Wi-Fi）：

```bash
networksetup -setdnsservers Wi-Fi empty
networksetup -setwebproxystate Wi-Fi off
networksetup -setsecurewebproxystate Wi-Fi off
networksetup -setsocksfirewallproxystate Wi-Fi off
```

### 2.3 Linux 桌面与无头服务器（Ubuntu / Debian / Arch）

在 Linux 上跑 Mihomo 或 Sing-box 开 TUN，最忌讳直接 `sudo` 跑整个桌面 GUI 客户端（容易导致桌面环境权限错乱、托盘图标消失）。正确做法是只给**核心二进制文件**赋予操作网络设备的 Capability 权限，或者直接写进 `systemd` 服务。

如果你用桌面端（例如 Clash Verge Rev 的 AppImage 或 deb 包），可以直接给内核加权限：

```bash
# 替换为你的 mihomo 或 sing-box 实际路径
sudo setcap cap_net_admin,cap_net_bind_service,cap_net_raw=+ep /usr/bin/verge-mihomo
```

如果是在 Linux 服务器或主力开发机上用 `systemd` 后台常驻运行 Sing-box / Mihomo，在 `.service` 文件的 `[Service]` 段落里加上这两行，既不用 root 跑全部进程，又能稳稳拉起 `tun0`：

```ini
[Service]
User=mihomo
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
```

开启后用 `ip addr show` 看到 `Meta` 或 `tun0` 网卡，再用 `ip route show` 确认路由接管即可。注意：如果你的 Linux 机器同时跑着 Docker，开 TUN 后容器内部如果突然无法解析域名，通常是因为宿主机 `systemd-resolved` 和代理内核的 53 端口 DNS 抢占冲突，建议把容器网络的 DNS 指向物理路由器或在配置里明确绑定 `dns-hijack`。

### 2.4 Android（Clash Meta for Android / Sing-box / v2rayNG）

手机端其实比电脑端简单得多。Android 系统提供的 `VpnService` 接口，本质上就是操作系统原生的用户态 TUN 虚拟网卡，**不需要 Root** 就能自动接管全机所有 App 的 TCP 和 UDP 流量。

Android 端开 TUN 最核心的技巧不是怎么打开，而是**怎么把不该进隧道的 App 踢出去**。

国内的银行 App、云闪付、医保电子凭证、部分游戏反作弊组件，甚至微信语音和外卖软件，对 VPN 通道极其敏感——就算你在规则里把它们的域名设成了 `DIRECT`，只要流量先钻进 `VpnService` 再吐出来，部分 App 还是会检测到系统处于 VPN 状态而拒绝运行，或者白白增加手机耗电和发热。

在 **Clash Meta for Android（CMFA）** 中：
1. 进入 **设置 -> 覆写 -> 访问控制模式**；
2. 选择 **仅允许未选择的应用（黑名单模式）**；
3. 点进 **访问控制应用包列表**，把所有银行 App、支付宝、微信、高德/百度地图、美团、抖音、国服网游全部勾选上。

勾选之后，这些 App 的流量会从 Android 系统底层直接走手机原本的 5G/Wi-Fi 通道，压根不经过代理内核，既彻底杜绝银行风控弹窗，又显著降低手机发热和后台耗电。

### 2.5 核心参数选择：TUN 协议栈 `system` vs `gvisor` vs `mixed` 深度对比

不管是 Mihomo（Clash Meta）还是 Sing-box，开启 TUN 时都会让你选一个关键参数：**`stack`（协议栈）**，选项通常是 `system`、`gvisor` 和 `mixed`。很多人随手乱选，结果要么下载速度跑不满，要么打游戏老掉线。

这三个选项的本质区别，在于“从虚拟网卡里收到的原始 IP 包，由谁来拆成 TCP/UDP 连接”：

1. **`system`（系统协议栈）**
   - **原理**：把包交给操作系统原生的 TCP/IP 协议栈处理。
   - **优点**：性能最强、吞吐量最高、CPU 占用最低。千兆宽带跑满下载时几乎感受不到延迟和风扇起飞。
   - **缺点**：受宿主操作系统防火墙和网络环境影响大。在某些开启了严格企业安全策略、装了第三方防火墙、或者网络驱动老旧的 Windows 电脑上，容易出现偶发连接重置（RST）或部分 UDP 丢包。
2. **`gvisor`（用户态协议栈）**
   - **原理**：完全绕开操作系统原生协议栈，由代理内核自己内置的 Go 语言用户态网络栈（Google gVisor netstack）来模拟完整的 TCP/UDP 处理。
   - **优点**：隔离性极强，跨平台兼容性拉满。不管系统防火墙怎么折腾，只要虚拟网卡建起来了，它就能稳稳跑通。
   - **缺点**：用户态内存拷贝和协议计算开销大，跑几百兆满速下载时 CPU 占用明显飙升，极端情况下单核瓶颈会限制峰值网速。
3. **`mixed`（混合协议栈 — 日常首选）**
   - **原理**：取长补短，**TCP 流量走 `system` 栈，UDP 流量走 `gvisor` 栈**。
   - **优点**：网页浏览、看 4K 视频、下载大文件（全都是 TCP）享受原生协议栈的高吞吐与低占用；而最容易出兼容性问题的 UDP 流量（游戏联机、Discord/Telegram 语音、HTTP/3 QUIC、DNS 查询）走 `gvisor`，稳定性和 NAT 穿透表现远好于纯 `system`。

**实操选型结论**：Windows 和 macOS 日常无脑首选 **`mixed`**；如果发现开了 `mixed` 之后个别网站频繁断流或杀软报错，切到 **`gvisor`** 立刻解决；只有在软路由或性能吃紧的旧机器上跑大流量下载，才需要考虑切到纯 **`system`**。

下面是 Mihomo（Clash Meta）与 Sing-box 的标准 TUN 配置片段，可直接对照核对：

```yaml
# Mihomo (Clash Meta / Clash Verge Rev) 标准 TUN 配置
tun:
  enable: true
  stack: mixed          # 推荐 mixed；兼容性排查用 gvisor；极限吞吐用 system
  auto-route: true      # 自动接管系统默认路由
  auto-detect-interface: true  # 自动识别物理出口网卡，防止回环
  dns-hijack:
    - "any:53"          # 劫持所有 53 端口的明文 DNS 请求
    - "tcp://any:53"
  strict-route: true    # 防止 DNS 泄露与非预期网卡绕行（若与企业 VPN 冲突可改为 false）
  mtu: 1500
```

```json
// Sing-box 1.10+ 标准 TUN 入站配置片段
{
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "mtu": 1500,
      "auto_route": true,
      "strict_route": true,
      "stack": "mixed",
      "sniff": true
    }
  ]
}
```

---

## 三、开了 TUN 或代理后国内网站变慢、NAS/打印机/内网连不上？根源拆解与完整修复

开完 TUN 模式后，90% 的糟心体验集中在三件事上：**国内网站变慢**、**局域网设备（NAS/路由器/打印机）和公司内网连不上**、以及**一连公司 VPN 或 Tailscale 就整机断网**。这些问题全部有明确的底层根因，照着下面三步改完，就能彻底根治。

### 3.1 为什么开了 TUN 后淘宝、B 站、微信图片加载变慢？

很多人以为“只要规则里写了 `GEOIP,CN,DIRECT`，国内网站就不会变慢”。这是一个非常典型的误区。你看到的变慢，绝大多数时候**不是流量走了代理，而是 DNS 解析错了地方，或者 Fake-IP 搞坏了某些国内应用的连接**。

**根因一：DNS 抢答，把国内网站解析到了海外 CDN**

国内大型网站（淘宝、京东、B 站、抖音、微信图片服务器）在全国各地甚至海外都部署了海量 CDN 节点。正常情况下，你用本地运营商或阿里/腾讯 DNS 去查 `upos-sz-mirrorcos.bilivideo.com`，DNS 服务器一看你的 IP 在上海电信，就会返回距离你只有 8ms 的上海电信 CDN IP。

但很多机场下发的默认配置，或者新手网上随便抄的 DNS 模板，把 `https://1.1.1.1/dns-query`（Cloudflare）或 `https://8.8.8.8/dns-query`（Google）直接塞进了主力 `nameserver` 里。当你打开 B 站或淘宝时，海外 DNS 抢先返回了一个位于新加坡、香港或美国西海岸的边缘 CDN IP。哪怕你的分流规则把这条流量判成了 `DIRECT`，你的电脑也是“直连跨海去拉新加坡的淘宝图片”，延迟高还疯狂丢包，页面自然慢得像蜗牛。

**根因二：Fake-IP 机制与特定国内软件/局域网协议水土不服**

TUN 模式默认配合 `enhanced-mode: fake-ip` 运行。它的工作原理是：当程序请求解析一个域名时，Mihomo 不等上游 DNS 返回真实 IP，而是立刻塞给程序一个 `198.18.0.x` 网段的“假 IP”，并在内存里记下“假 IP ↔ 域名”的映射，等数据包进到 TUN 网卡后再还原出域名去匹配规则。这样做的好处是打开海外网页极快、完全杜绝本地 DNS 泄露。

但它有个副作用：**有些软件和协议对“拿到真实 IP”有硬性依赖**。比如：
- 局域网 mDNS / 路由器域名（`*.lan`、`*.local`）；
- 网络时间同步（`time.windows.com`、`ntp.aliyun.com`）；
- 游戏联机与语音的 STUN 穿透（`stun.*`）；
- 微信/QQ 语音、网易云音乐客户端、微软网络连接状态检测（`msftconnecttest.com`，如果不放行，Windows 右下角会莫名其妙显示“小地球无网络”）；
- 迅雷、百度网盘、迅游/UU 等游戏加速器的底层校验域名。

一旦这些域名被分配了 `198.18.x.x` 的假 IP，软件要么卡在转圈、要么降级走中转服务器，体感就是极度卡顿。

**完整修复方案：国内加密 DNS 分离 + 完整 `fake-ip-filter` 白名单**

下面这套 Mihomo（Clash Meta）DNS 配置经过长期高负载实测：用阿里和腾讯的加密 DoH 解析国内域名（保证精准命中本地最近 CDN、且不被运营商明文劫持），同时把容易被 Fake-IP 误伤的域名全部放进白名单返回真实 IP：

```yaml
dns:
  enable: true
  ipv6: false
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  # 用于解析下面 DoH 域名的引导 DNS，务必填纯国内低延迟 IP
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  # 默认与直连域名全部走国内加密 DoH，杜绝海外 CDN 误解析
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  # 解析代理节点域名本身所用的 DNS
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  # Fake-IP 白名单：命中以下域名直接返回真实 IP，彻底解决内网/微信/Windows小地球/游戏语音卡顿
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.arpa"
    - "localhost.ptlogin2.qq.com"
    - "localhost.sec.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "time.*.gov"
    - "time.*.edu.cn"
    - "time.*.apple.com"
    - "ntp.*.com"
    - "*.ntp.org.cn"
    - "stun.*.*"
    - "stun.*.*.*"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "+.srv.nintendo.net"
    - "+.stun.playstation.net"
    - "xbox.*.microsoft.com"
    - "+.xboxlive.com"
    - "music.163.com"
    - "*.music.163.com"
    - "*.126.net"
    - "musicapi.taihe.com"
    - "y.qq.com"
    - "*.y.qq.com"
    - "streamoc.music.tc.qq.com"
    - "mobileoc.music.tc.qq.com"
    - "+.weixin.qq.com"
    - "+.wx.qq.com"
    - "work.weixin.qq.com"
    - "+.dingtalk.com"
    - "proxy.golang.org"
```

### 3.2 公司内网、家里 NAS、路由器后台、局域网打印机连不上怎么办？

开了 TUN 模式后，默认路由把几乎所有 IPv4 流量都揽进了虚拟网卡。如果你的配置里没有把私有保留网段明确排除在外，访问家里 `192.168.1.100:5000`（群晖 NAS）、`192.168.1.1`（路由器）、公司内网 `10.10.20.5`（GitLab / Jira / OA）或者局域网共享打印机时，数据包会被 TUN 抓走，甚至被内核当成普通外网 IP 丢给机场节点，自然直接超时。

要彻底解决局域网和公司内网问题，必须做**三层防护**：

**第一层：在 TUN 网卡路由层直接排除私网网段（不让包进虚拟网卡）**

在 `tun` 配置段中加入 `route-exclude-address`，操作系统内核在查路由表时就会把这些网段直接留在物理网卡上，连代理内核的门都不进，不仅百分百连通，而且跑局域网 SMB 万兆传大文件时零性能损耗：

```yaml
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  route-exclude-address:
    - 10.0.0.0/8         # A类私有网段（常见于大公司内网、K8s、部分宽带）
    - 172.16.0.0/12      # B类私有网段（常见于公司内网、Docker默认桥接网段）
    - 192.168.0.0/16     # C类私有网段（家庭路由器、NAS、打印机）
    - 100.64.0.0/10      # CGNAT 与 Tailscale 组网专用网段
    - 169.254.0.0/16     # 本地链路地址
    - 224.0.0.0/4        # 局域网组播（投屏、DLNA、mDNS 发现设备必需）
```

**第二层：分流规则顶部兜底直连（防止某些应用通过系统代理端口访问内网 IP）**

在分流规则最前面加上：

```yaml
rules:
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,100.64.0.0/10,DIRECT,no-resolve
```

**第三层：公司内网“私有域名”专项放行（很多上班族最容易漏掉这一步）**

大厂和中大型企业内部系统很少直接敲 IP，而是用内部域名（比如 `oa.mycompany.com`、`git.corp.internal`）。哪怕你排除了 `10.0.0.0/8`，当你访问 `git.corp.internal` 时，DNS 请求还是发给了阿里/腾讯公共 DNS，公共 DNS 根本不认识你们公司的内部域名，直接返回 `NXDOMAIN`（域名不存在）！

解决方法非常干脆：先断开代理，在公司网络下打开终端查一下公司内网 DNS 服务器的 IP（Windows 敲 `ipconfig /all` 看 DNS Servers，macOS 敲 `scutil --dns`），假设查出来公司内网 DNS 是 `10.0.0.53`，然后按下面三处同步写进配置：

1. **`dns.fake-ip-filter`** 里加上 `"+.mycompany.com"` 和 `"*.corp.internal"`；
2. **`dns.nameserver-policy`** 里指定公司域名交给公司内网 DNS 解析；
3. **`rules`** 最顶部加上 `DOMAIN-SUFFIX,mycompany.com,DIRECT` 和 `DOMAIN-SUFFIX,corp.internal,DIRECT`。

```yaml
dns:
  nameserver-policy:
    "+.mycompany.com": 10.0.0.53
    "+.corp.internal": 10.0.0.53
```

这三步配完，不管你在公司用内网 Git、查 OA、连测试环境数据库，还是回家连群晖 NAS、用手机投屏电视，全都能和开着 TUN 完美共存。

### 3.3 与企业 VPN / 异地组网软件共存冲突解决

很多程序员和远程办公用户电脑上不止装了一个 Clash / Sing-box，还同时跑着 **Tailscale / ZeroTier / WireGuard**，或者公司强推的 **Cisco AnyConnect / 深信服 EasyConnect / GlobalProtect**。一旦把它们和 TUN 模式一起开，轻则组网失联，重则整台电脑彻底断网。

冲突的本质其实就一句话：**两个软件都在操作系统里建了虚拟网卡，且都在抢路由表和 DNS 的控制权。** 谁后启动，谁就把前一个的路由覆盖掉；更糟的情况是代理的出口流量被路由进企业 VPN，或者企业 VPN 的加密隧道又被代理 TUN 截胡，形成死循环套娃。

针对不同类型，解法完全不同，别乱试：

#### 场景 A：与 Tailscale / ZeroTier / WireGuard 共存

这类组网工具只接管特定内网网段（比如 Tailscale 默认是 `100.64.0.0/10`，ZeroTier 是你后台设定的 `10.147.x.x/24`），并不强制接管全局默认路由（只要你没在 Tailscale 里开启 Exit Node），因此**完全可以和 TUN 模式和平共存**。

具体操作：
1. 在 Mihomo / Sing-box 的 `tun.route-exclude-address` 中排除 Tailscale 网段 `100.64.0.0/10`（ZeroTier/WireGuard 则排除对应的私有网段）；
2. 在 `dns.fake-ip-filter` 中加入 `"+.ts.net"`（如果你用了 Tailscale MagicDNS）以及你的内网主机名后缀；
3. 在 `dns.nameserver-policy` 中把 `"+.ts.net"` 指向 Tailscale 内置 DNS `100.100.100.100`；
4. 把 `tun.strict-route` 改成 `false`（非常关键！开启 `strict-route: true` 时，部分 Windows 版本会强行锁死非默认接口的出站路由，导致 Tailscale 打洞流量发不出去）。

#### 场景 B：与 Cisco AnyConnect / GlobalProtect 共存

这类企业 VPN 在连接成功后，通常会下发公司内网路由（或者全隧道路由）并修改系统 DNS。
- 如果公司 VPN 是**分隧道（Split Tunnel）**，即只接管公司内网网段：先连接 Cisco AnyConnect，再开启 Clash TUN，并把公司网段写进 `route-exclude-address`，同时设置 `strict-route: false` 即可共存；
- 如果公司 VPN 是**全隧道（Full Tunnel）**，即连上后强制把所有外网流量都拉回公司总部出口：此时任何本机 TUN 都会和它激烈抢夺默认路由，强行共存极易触发企业终端安全审计告警。稳妥方案是**工作连 VPN 期间关闭 TUN 模式**，只保留代理客户端的本地 SOCKS5/HTTP 端口，在浏览器里用 **ZeroOmega（原 SwitchyOmega 维护版）** 插件只让需要查资料的外网标签页走代理，彻底隔离办公流量。

#### 场景 C：与深信服 EasyConnect 共存

EasyConnect 是业界著名的“路由表霸王”，不仅会不断检测并重置本地路由表，还会在后台常驻高权限守护进程监控网卡。哪怕你配好了 `route-exclude-address`，它也经常把 TUN 网卡顶掉。

最彻底、最清爽的解法有两个：
1. **日常轻量办公**：开 EasyConnect 时关闭 TUN，只开浏览器扩展分流；
2. **重度开发用户终极方案**：直接在宿主机卸载 EasyConnect 客户端，改用开源社区维护的 **Docker 版 EasyConnect（`docker-easyconnect`）**。把它关进 Docker 容器里，容器只对外暴露一个本地 SOCKS5 代理端口（例如 `127.0.0.1:1080`），然后在你的 Mihomo 配置里新增一个 `proxies` 出站指向 `127.0.0.1:1080`，再用分流规则把所有公司内网网段和域名转发给这个本地出站。这样你的宿主机既不用装流氓驱动，又能开着 TUN 丝滑同时访问公司内网、国内网站和海外开发资源。

---

## 四、分流规则编写实战：看懂规则语法，按域名、IP 与进程精准控制流量

搞定 TUN 网卡和内网不冲突之后，真正决定日常体验上限的，是你能不能看懂并按需微调**分流规则（Rules）**。很多人打开配置文件看到几百行规则就头大，其实核心语法翻来覆去就 6 种，花 5 分钟看懂，以后想让哪个软件直连、哪个网站走美国节点、哪个下载器绝不偷跑流量，全都能自己 10 秒搞定。

### 4.1 铁律：自上而下匹配，首次命中即生效

Mihomo（Clash Meta）和 Sing-box 执行分流规则的逻辑非常简单粗暴：**从第一行往下逐条比对，一旦命中某一条，立刻按这条规则指定的策略组发出流量，后面哪怕还有更精确的规则也直接忽略。**

这就是为什么新手经常抱怨“我明明加了 `DOMAIN-SUFFIX,cursor.sh,美国节点`，为什么还是走香港节点报错地区不支持？”。点开日志一看，要么是他把规则加在了最底部的 `MATCH` 后面（永远轮不到执行），要么是机场订阅前面已经有一条 `DOMAIN-KEYWORD,cursor,节点选择` 提前把请求截走了。

**黄金排序原则（从上到下）：**
1. 局域网与私网 IP 直连（`IP-CIDR,192.168.0.0/16,DIRECT,no-resolve` 等）
2. 按进程强制分流（下载器直连、开发工具/AI 客户端走指定节点）
3. 自定义精准域名规则（`DOMAIN`、`DOMAIN-SUFFIX`）
4. 机场或规则集提供的常见服务分流（AI、流媒体、GitHub、Telegram 等）
5. 国内域名与国内 IP 直连（`GEOSITE,cn,DIRECT`、`GEOIP,CN,DIRECT`）
6. 最终兜底规则（`MATCH,节点选择`）

### 4.2 六大核心规则类型逐条拆解（附真实避坑点）

#### 1. `DOMAIN`：精确匹配单个完整域名
- **写法**：`DOMAIN,api.openai.com,AI专线`
- **作用**：只有请求的主机名**一字不差**等于 `api.openai.com` 时才命中，`chatgpt.com` 或 `cdn.openai.com` 都不会命中。
- **适用场景**：某个大网站里只有单独一个子域名需要走代理（或单独一个接口需要直连）。

#### 2. `DOMAIN-SUFFIX`：匹配域名后缀（日常最常用）
- **写法**：`DOMAIN-SUFFIX,anthropic.com,美国节点`
- **作用**：同时匹配 `anthropic.com` 本身，以及它下面所有子域名（如 `claude.ai` 不在此列，但 `api.anthropic.com`、`docs.anthropic.com` 全都命中）。
- **适用场景**：90% 的自定义网站分流都应该用 `DOMAIN-SUFFIX`，既不会漏掉子域名，又不容易误伤无关站点。

#### 3. `DOMAIN-KEYWORD`：关键字模糊匹配（慎用）
- **写法**：`DOMAIN-KEYWORD,cursor,美国节点`
- **作用**：只要域名字符串里包含 `cursor` 这几个字母就命中。
- **避坑点**：千万别图省事写 `DOMAIN-KEYWORD,google` 或 `DOMAIN-KEYWORD,ai`。像 `ai` 这种短关键字会把 `baidu.com` 之外一大堆带 `ai` 字母的国内域名（如 `xiaohongshu` 里的某些静态域、`caijing`、`haier.com`、`zhihu` 相关接口）全拉进代理，直接把国内网速拖垮。只有在明确知道找不到全套子域名且关键字足够独特时才用它。

#### 4. `PROCESS-NAME`：按进程名精准分流（开 TUN 后的桌面端神器）
在 TUN 模式下，Mihomo 可以直接向操作系统查询“发起这个 TCP/UDP 连接的到底是哪个可执行程序”，这就是 `PROCESS-NAME` 规则。它能解决域名规则永远解决不了的两个痛点：

- **痛点一：防止下载器偷跑机场流量。** BT/PT 客户端（qBittorrent、BitComet）、迅雷、百度网盘连的全是全球各地的零散 IP，域名规则根本拦不住，开着 TUN 极易命中底部的 `MATCH` 走代理，一夜烧掉几百 G 流量。用 `PROCESS-NAME` 直接按程序锁死 `DIRECT`，一劳永逸。
- **痛点二：强制指定开发工具或特定客户端走代理。** 像 Cursor、VS Code、Git、Docker、Telegram、Discord 经常会连一堆冷门 CDN 或纯 IP，直接按进程名指定走代理组或 AI 节点，省去一条条抓域名的麻烦。

```yaml
# 真实可用的进程分流示例（Windows 端）
- PROCESS-NAME,qbittorrent.exe,DIRECT
- PROCESS-NAME,Thunder.exe,DIRECT
- PROCESS-NAME,BaiduNetdisk.exe,DIRECT
- PROCESS-NAME,aria2c.exe,DIRECT
- PROCESS-NAME,WeChat.exe,DIRECT
- PROCESS-NAME,WXWork.exe,DIRECT
- PROCESS-NAME,DingTalk.exe,DIRECT
# 开发工具强制走代理组（假设你的策略组叫 节点选择 或 AI节点）
- PROCESS-NAME,Cursor.exe,节点选择
- PROCESS-NAME,git.exe,节点选择
- PROCESS-NAME,ssh.exe,节点选择
```

> **跨平台细节提醒**：Windows 下必须带上 `.exe` 后缀（比如 `Cursor.exe`），大小写建议直接去任务管理器“详细信息”页或 Clash 的“连接”面板里复制实测进程名；macOS 下没有 `.exe`（例如 `WeChat`、`Cursor`、`qbittorrent`），如果遇到套壳 Electron 应用进程名都叫 `Helper`，可以改用 `PROCESS-PATH-REGEX` 按应用安装路径匹配。另外，`PROCESS-NAME` 仅对本机发出的流量有效，局域网其他设备通过你的电脑共享代理时无法识别对方进程名。

#### 5. `IP-CIDR` 与 `no-resolve` 的致命细节
- **写法**：`IP-CIDR,91.108.56.0/22,节点选择,no-resolve`
- **为什么要加 `,no-resolve`？** 这是分流规则里最容易被忽略的性能与隐私大坑。
  假设你访问一个海外域名 `example-blocked.com`，规则引擎从上往下匹配，在碰到你的 `IP-CIDR` 规则时，**如果这条规则没写 `no-resolve`**，代理内核就会停下来，强行发起一次本地 DNS 解析把 `example-blocked.com` 翻译成真实 IP，再去判断它落不落在 `91.108.56.0/22` 网段里。这会导致两个严重后果：
  1. **每次打开未命中的域名都会白白多卡一次 DNS 查询**，拖慢网页首屏打开速度；
  2. **引发 DNS 泄露与污染**，被墙域名在本地做了 DNS 解析，轻则拿到错误 IP 导致打不开，重则暴露访问意图。
- **实操原则**：几乎所有放在规则中前部的 `IP-CIDR`（包括局域网段、Telegram IP 段、游戏服务器 IP 段）都**必须加上 `,no-resolve`**，让它只匹配本来就是纯 IP 发起的连接。只有放在最底部用于判断“到底是不是国内网站”的 `GEOIP,CN,DIRECT` 才需要触发解析（而且现代 Mihomo 推荐在它前面先加一条 `GEOSITE,cn,DIRECT` 提前用域名把 95% 的国内站点截走，进一步减少解析次数）。

#### 6. `GEOIP,CN,DIRECT` 与 `MATCH,节点选择`
这是规则表最底部的两道防线：前面所有精准规则都没命中时，看目标 IP 归属地是不是中国大陆（`GEOIP,CN`），是就直连，不是就全部落入 `MATCH` 走默认代理节点。这就是所谓的“白名单分流模式（国内直连、海外代理）”，既省心又能保证冷门海外小站第一次打开就能直通。

### 4.3 实战模板：用 Clash Verge Rev“全局扩展覆写配置”永久锁定你的规则

千万不要直接点开某个机场订阅的源文件去手改里面的 YAML！因为只要你明天点了一下“更新订阅”，机场远程下发的新文件就会把你辛辛苦苦改的 `fake-ip-filter`、内网排除和进程规则**全部覆盖清零**。

在 **Clash Verge Rev** 里，正确姿势是使用 **全局扩展覆写配置（Merge YAML）**：
1. 点击左侧 **订阅（Profiles）**；
2. 在页面顶部或右侧找到 **全局扩展覆写配置（Global Extend Config）**，右键选择 **编辑文件**；
3. 把下面这份经过实战打磨的完整模板粘贴进去保存（注意把模板里的 `节点选择` 替换为你自己订阅里实际的主代理策略组名称，比如 `Proxy`、`🚀 节点选择` 或 `光年梯`）：

```yaml
# Clash Verge Rev 全局扩展覆写配置（Merge YAML）
# 效果：每次更新任意机场订阅时，自动合并以下 TUN、DNS、内网排除与顶部自定义规则

tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  strict-route: false
  dns-hijack:
    - "any:53"
    - "tcp://any:53"
  route-exclude-address:
    - 10.0.0.0/8
    - 172.16.0.0/12
    - 192.168.0.0/16
    - 100.64.0.0/10
    - 169.254.0.0/16
    - 224.0.0.0/4

dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "ntp.*.com"
    - "stun.*.*"
    - "+.stun.*.*"
    - "+.weixin.qq.com"
    - "+.wx.qq.com"
    - "work.weixin.qq.com"
    - "+.dingtalk.com"
    - "music.163.com"
    - "*.music.163.com"
    - "y.qq.com"
    - "*.y.qq.com"
    - "+.ts.net"

# prepend-rules 会把以下规则强行插入到所有订阅规则的最顶部（优先级最高）
prepend-rules:
  # 1. 局域网与异地组网强制直连
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,100.64.0.0/10,DIRECT,no-resolve
  # 2. 下载器与国内办公通讯进程强制直连（防偷跑流量、防语音卡顿）
  - PROCESS-NAME,qbittorrent.exe,DIRECT
  - PROCESS-NAME,Thunder.exe,DIRECT
  - PROCESS-NAME,BaiduNetdisk.exe,DIRECT
  - PROCESS-NAME,aria2c.exe,DIRECT
  - PROCESS-NAME,WeChat.exe,DIRECT
  - PROCESS-NAME,WXWork.exe,DIRECT
  - PROCESS-NAME,DingTalk.exe,DIRECT
  # 3. 高频海外开发与 AI 服务兜底（请将“节点选择”改为你订阅中实际的策略组名）
  - DOMAIN-SUFFIX,cursor.sh,节点选择
  - DOMAIN-SUFFIX,cursor.com,节点选择
  - DOMAIN-SUFFIX,openai.com,节点选择
  - DOMAIN-SUFFIX,chatgpt.com,节点选择
  - DOMAIN-SUFFIX,anthropic.com,节点选择
  - DOMAIN-SUFFIX,claude.ai,节点选择
  - DOMAIN-SUFFIX,github.com,节点选择
  - DOMAIN-SUFFIX,githubusercontent.com,节点选择
```

> **校验小技巧**：保存覆写配置后，右键当前生效的订阅 -> 选择 **打开运行配置（Runtime Profile）** 或直接看右侧是否有报错红框。只要没有报 `proxy group not found`（通常是策略组名字没对上），就说明覆写已经成功注入内核。

### 4.4 授人以渔：如何 10 秒查清“某个网站/软件到底走了哪条规则”？

以后不管遇到什么网站打不开、或者怀疑某个软件偷偷走了代理耗流量，**千万别盲猜**，直接打开 Clash Verge Rev 左侧的 **连接（Connections）** 面板：

1. 在顶部的搜索框里输入目标域名关键字（例如 `cursor`、`taobao`、`steam`）或进程名（例如 `git.exe`）；
2. 看列表里的三列核心信息：
   - **目标地址 / Host**：显示当前正在连的具体域名或 IP；
   - **规则（Rule）**：直接告诉你命中了哪一条规则，比如 `DOMAIN-SUFFIX(openai.com)`、`GEOIP(CN)` 还是 `MATCH`；
   - **代理链（Chains）**：告诉你最终走了 `DIRECT` 还是某个具体节点（比如 `节点选择 → 日本 01`）。

举个真实排障案例：有读者反馈开着 TUN 刷 Steam 社区能进，但下载游戏速度只有几兆还狂扣机场流量。打开“连接”面板搜索 `steam`，一眼就看到 `steam.exe` 正在连一堆 `steamcontent.com` 的国内 CDN，结果因为机场规则里把 `DOMAIN-SUFFIX,steamcontent.com` 写成了走代理，下载流量全绕去香港了！直接在 `prepend-rules` 里加一条：

```yaml
- DOMAIN-SUFFIX,steamcontent.com,DIRECT
- DOMAIN-SUFFIX,dl.steam.clngaa.com,DIRECT
- DOMAIN-SUFFIX,st.dl.bscstorage.net,DIRECT
```

保存后断开旧连接，Steam 商店和社区继续秒开，游戏下载瞬间跑满千兆本地宽带且一兆代理流量都不扣。如果你在“连接”面板里看到 AI 或流媒体域名明明已经正确命中了海外节点，页面却依然提示地区不支持、403 或连接超时，那说明问题出在节点 IP 质量或浏览器缓存上，可以直接对照 [ChatGPT / Netflix 无法访问与连接超时排障指南](/guide/troubleshooting-chatgpt-netflix-timeout/) 逐项定位。

---

## 五、节点质量与订阅规则对分流体验的影响：为什么配好了规则还是会卡？

本地的 TUN 模式和分流规则再精妙，本质上也只是一个“交通调度员”。调度员能保证国内流量走本地高速路、海外流量走专线高架桥，但前提是：**高架桥本身不能堵死，且机场下发的原始订阅地图不能画错。**

在长期实测中，很多用户把本地配置折腾得天衣无缝，晚高峰打开网页、用 Cursor 写代码、开着 TUN 打游戏还是时不时卡顿掉线，背后通常绕不开机场底层的四个硬伤：

1. **订阅规则陈旧或乱塞国内域名**：有些小机场拿三年前的旧规则模板改都不改，既漏掉了 Claude、Cursor、Perplexity 等新域名，又把一堆国内统计接口或 CDN 塞进了代理组，导致你不得不自己写几十条覆写规则去擦屁股；
2. **UDP 转发阉割或高丢包**：开 TUN 模式后，浏览器的 HTTP/3（QUIC）、游戏联机、Telegram/Discord 语音全走 UDP。如果机场节点不支持 Full Cone NAT 或在晚高峰故意限速 UDP，就会出现“网页能开、语音一直重连、YouTube 4K 掉帧”；
3. **晚高峰（20:00–23:30）过载丢包**：白天测速 500Mbps，一到晚上八点半延迟从 45ms 暴涨到 300ms 甚至丢包 15%，开着 TUN 跑 `git push` 或 SSH 远程服务器直接断连；
4. **客服失联、客户端适配慢**：Mihomo / Sing-box 内核迭代很快，订阅格式一旦出小变动，连个能及时响应的工单客服都找不到。

如果你不想每天把时间浪费在修机场烂摊子上，直接选订阅原生适配 Mihomo / Sing-box、规则下发干净、晚高峰稳定的主力线路，配合本文的 TUN 覆写模板才是最省心的组合。结合我们近期持续追踪的晚高峰实测数据（完整榜单可参考 [2026 稳定 Clash 机场推荐与实测榜](/clash-airport/)），下面两家在 TUN 全流量接管场景下表现最稳：

### 1. 综合榜第 1 名：光年梯（规则干净 + 晚高峰稳 + 客服响应快）

如果你希望导入订阅后几乎不用大改规则、开着 TUN 模式全天候挂着跑开发和流媒体，**光年梯**是目前最省心的第一梯队选择。它的核心优势非常契合 TUN 用户的真实诉求：
- **订阅规则极其干净**：原生提供 Clash Meta（Mihomo）与 Sing-box 规范订阅，AI 服务（ChatGPT、Claude、Gemini、Cursor）、流媒体与国内直连分流清晰，基本不会出现误把国内网站拉进代理的糟心情况；
- **晚高峰稳定且 UDP 完整**：专线承载下，晚高峰 20:00–23:30 丢包率控制得很低，开 TUN 跑终端拉取镜像、SSH 长连接和语音通话都很稳；
- **售后工单响应快**：遇到新设备导入或订阅拉取疑问时，客服回复效率高，对新手和进阶用户都很友好。

详细测速曲线、节点分布与流媒体/AI 解锁实测可以看 [光年梯深度测评](/jichang/guangnian/)；需要注册体验可以直接走 [光年梯官方直达入口](https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu)，结账输入优惠码 **`GNT80`** 可享 8 折。

### 2. 综合榜第 2 名：极连云（高性价比大流量 + 新协议适配及时）

如果你的日常使用习惯是电脑全天开着 TUN 模式，同时跑高清 4K 视频、Docker 镜像拉取、海外云盘同步，或者想给主力机场配一个高性价比备用双保险，**极连云**的综合表现非常能打：
- **协议与客户端跟进及时**：对 Clash Verge Rev（Mihomo 内核）和 Sing-box 新协议支持完善，切换 `mixed` 协议栈跑满本地宽带吞吐表现稳定；
- **套餐性价比高、入口冗余足**：多入口负载均衡设计让单线抖动时的切换成本极低，流量给得大方，开 TUN 跑高频开发和大文件下载不用时刻盯着剩余流量提心吊胆。

完整节点测速与晚高峰表现可以查阅 [极连云深度测评](/jichang/jilian-cloud/)；注册可直达 [极连云官方入口](https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW)，结账使用优惠码 **`JLY888`** 同样可享 8 折优惠。

---

## 六、高频故障速查清单（排坑对照表）

把下面这张表存下来。以后不管是在 Windows、macOS 还是公司办公网环境下遇到 TUN 或分流异常，直接按症状对号入座，基本 1 分钟内就能定位修好：

| 故障症状 | 90% 对应的真实根因 | 1 分钟修复动作 |
| --- | --- | --- |
| 点开 TUN 开关后瞬间自动弹回关闭 | Windows 未装 Service Mode，或杀软拦截了服务进程/Wintun 驱动 | 把客户端目录加入杀软白名单，重新安装 Service Mode 并重启内核 |
| 开启 TUN 后整台电脑国内外全断网 | 开了 `strict-route: true` 与其他虚拟网卡冲突，或系统 DNS 被劫持异常 | 把 `strict-route` 改为 `false`，检查 `dns.default-nameserver` 是否填了国内可用 IP |
| 关闭代理软件后电脑彻底上不了网 | 强杀进程导致系统代理或 `198.18.x.x` DNS 残留未清理 | 打开系统网络设置把代理关掉、DNS 恢复自动获取，或重启一次客户端再正常退出 |
| 淘宝、B 站加载慢，微信图片转圈 | 海外 DoH 抢答导致国内网站被解析到海外 CDN，或缺少 `fake-ip-filter` | 用本文第三章 DNS 模板，确保 `nameserver` 与 `direct-nameserver` 为阿里/腾讯 DoH 并补全白名单 |
| Windows 任务栏右下角出现“无网络小地球” | 微软连通性探测域名被 Fake-IP 接管或超时 | 把 `+.msftconnecttest.com` 和 `+.msftncsi.com` 加入 `fake-ip-filter` |
| 家里 NAS、路由器、局域网打印机连不上 | 私有网段被 TUN 路由吸走 | 在 `tun.route-exclude-address` 和规则顶部同时排除 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12` |
| 公司内网私有域名打不开（IP 能 ping 通） | 公共 DNS 无法解析公司内部私有域名 | 把公司后缀加入 `fake-ip-filter`、规则设为 `DIRECT`，并用 `nameserver-policy` 指定公司内网 DNS |
| 开了 TUN 后 Steam 下载或 BT 疯狂扣机场流量 | 规则里下载域名或纯 IP 命中了底部 `MATCH` 走代理 | 在 `prepend-rules` 顶部加上下载器 `PROCESS-NAME` 直连与 `steamcontent.com` 直连 |
| Cursor / 终端 `git clone` 依然超时不走代理 | 只开了系统代理没开 TUN，或自定义规则写在了 `MATCH` 之后 | 确认 TUN 网卡已生效，去“连接”面板搜索进程名，把对应域名/进程移到 `prepend-rules` 顶部 |
| 连上 Tailscale 或企业 VPN 后互相顶掉断网 | 双虚拟网卡抢路由表与 DNS 控制权 | Tailscale 排除 `100.64.0.0/10` 并关 `strict-route`；霸道型 EasyConnect 建议关 TUN 改浏览器扩展或用 Docker 隔离 |

把这套配置调顺之后，你基本上就不需要再频繁开关代理客户端了。平时保持 **TUN 模式（`mixed` 栈）+ 规则模式 + 全局扩展覆写配置** 常驻后台：国内网站和局域网设备直走物理网卡原速秒开，下载器绝不偷跑流量，浏览器、终端、开发工具和海外服务全自动分流走高速专线，真正做到“开机即无感，干活不卡壳”。
