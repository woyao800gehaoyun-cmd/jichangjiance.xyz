---
title: "Clash Verge Rev进阶教程2026：覆写脚本、Mihomo内核调优与多机场故障转移｜机场检测"
description: "2026 Clash Verge Rev深度专篇教程：详解Merge覆写配置、JavaScript扩展脚本自动锁定AI规则、Mihomo内核DNS防泄露调优、Fallback故障转移策略组与高频报错修复。"
h1: "Clash Verge Rev 2026 深度进阶教程：覆写脚本、DNS 调优与多策略组实战"
summary: "只会点开 Clash Verge Rev 连节点只发挥了它 30% 的功力。学会 Merge 覆写、JS 扩展脚本自动保留分流规则、Mihomo DNS 分流与 Fallback 自动切备用，才能真正做到一次配置、全年免折腾。"
lastmod: "2026-12-21"
pubDate: "2026-12-21"
keywords: ["Clash Verge Rev教程", "Clash Verge覆写脚本", "Mihomo内核调优", "Clash自动切换节点", "Clash DNS设置"]
category: "使用教程"
platform: "Clash Verge Rev"
order: 7
faq:
  - q: "机场更新订阅后，我手动修改的 Clash 分流规则为什么全丢了？"
    a: "机场每次拉取订阅都会用远程 YAML 文件整体覆盖本地旧配置。要永久保留自定义规则，不能直接编辑订阅原文件，而应该在 Clash Verge Rev 的“全局扩展配置（Merge）”或“全局扩展脚本（Script）”里编写覆写逻辑，这样每次更新订阅后客户端都会自动重新注入你的规则。"
  - q: "Clash Verge Rev 里的 Mihomo 稳定版内核和 Alpha 内核有什么区别？"
    a: "稳定版内核经过完整回归测试，内存占用平稳、极少崩溃，适合日常办公、开发与长期挂机；Alpha 内核会第一时间跟进新协议（如 AnyTLS、新版本 Hysteria2 特性）和实验性规则语法，只有在机场启用了稳定版尚未支持的新协议时才需要切换过去。"
  - q: "开启 Fake-IP 模式后，公司内网网站打不开、微信语音偶尔连不上怎么办？"
    a: "这是因为这些域名被分配了 198.18.x.x 段的虚拟 IP，绕过了局域网直连或干扰了客户端的 STUN 探测。在 Merge 配置的 dns.fake-ip-filter 列表里把公司内网域名后缀、微信与国内常见直连域名加进去，让它们返回真实 IP 即可彻底解决。"
  - q: "策略组里的 url-test、fallback 和 load-balance 分别该怎么选？"
    a: "日常刷网页和看视频用 url-test（记得把 tolerance 设为 50~100ms 防止频繁抖动切换）；使用 ChatGPT、Claude、SSH 远程登录或金融后台用 fallback（主节点正常时不乱换 IP，主节点彻底断连才自动切备用）；load-balance 仅适合多线程下载或爬虫，普通账号登录场景千万别开轮询模式。"
  - q: "如何在 Clash Verge Rev 里同时合并两个机场的订阅做主备容灾？"
    a: "可以新建一个本地空配置（Local Profile），在其中使用 Mihomo 原生的 proxy-providers 字段同时引入主机场和备用机场的订阅地址，再用 fallback 策略组将主机场节点排在前面、备用机场排在后面。主线出现晚高峰波动或断流时，内核会在几秒内无缝切换到备用线路。"
  - q: "Clash Verge Rev 报错端口 7897 被占用或退出后电脑彻底断网怎么修复？"
    a: "端口占用通常是因为后台残留了旧版内核进程或同时开了其他代理工具，在设置里把混合端口改成 17897 或用任务管理器结束残留 mihomo 进程即可；退出后断网则是系统代理开关未自动还原，打开 Windows 设置 -> 网络和 Internet -> 代理，手动关闭“使用代理服务器”即可立刻恢复。"
---

如果你刚接触桌面端代理工具，想了解 Clash Verge Rev、v2rayN 与 sing-box 的基础安装与初次导入流程，可以先阅读我们的 [Windows 全平台客户端安装与入门指南](/guide/windows-clash-verge-v2rayn-singbox/)；如果你更关心虚拟网卡（TUN 模式）底层原理与通用分流概念，可以参考 [TUN 模式与分流规则核心教程](/guide/tun-mode-and-routing-rules-tutorial/)。

而本文是一篇专门写给进阶用户的 **Clash Verge Rev 2026 深度实战专篇**。绝大多数人装好 Clash Verge Rev 后，每天做的事情就是“导入订阅 -> 开系统代理 -> 点一下测速 -> 手动选个节点”。这种用法只发挥了它不到 30% 的能力，而且很快就会遇到一堆让人烦躁的痛点：机场一更新订阅，自己辛辛苦苦加的 OpenAI 锁定规则和公司内网直连规则瞬间清空；某个节点明明测速只有 40ms，打开网页却转圈半天；Claude 聊到一半因为自动测速切了 IP 直接触发风控登出；晚高峰主机场偶尔抖动，还得切出窗口手动换备用节点。

这篇文章会把 Clash Verge Rev 最硬核的五个模块彻底拆开讲透：**Merge 全局覆写配置、JavaScript 扩展脚本自动化、Mihomo 内核与 DNS 深度防泄露调优、多策略组与多机场双活容灾，以及桌面端生产力细节与高频报错排错**。所有代码片段均经过 2026 年最新 Mihomo 内核实测，直接复制微调就能长期稳定服役。

## 一、为什么 2026 年 Clash Verge Rev 成为桌面端事实标准

把时间拨回 2023 年底，原版 Clash 内核与 Clash for Windows（CFW）相继删库归档，桌面端代理客户端一度陷入碎片化。经过两年多的社区迭代与大浪淘沙，到了 2026 年，**Clash Verge Rev + Mihomo（原 Clash.Meta）内核** 已经成为 Windows、macOS 与 Linux 桌面端无可争议的事实标准。这并不是靠情怀堆出来的，而是架构、协议生态与工程细节共同决定的结果。

### 1.1 Tauri 2.0 + Rust 带来的轻量级体验
老一代客户端如 Clash for Windows 基于 Electron 构建，本质上是在后台常驻了一个完整的 Chromium 浏览器。哪怕你什么都不干，光把软件最小化挂在系统托盘里，内存占用就动辄 250MB 到 400MB，开机自启还会明显拖慢桌面响应速度。

Clash Verge Rev 全面转向 Rust 编写的 Tauri 框架，前端直接复用操作系统自带的 WebView2（Windows）或 WKWebView（macOS），核心调度层与托盘守护进程全部跑在原生二进制代码里。实测在 2026 年的 Windows 11 24H2 环境下，Clash Verge Rev 挂在后台处理日常几千条分流规则时，界面进程与 Mihomo 内核加起来的内存占用通常只有 **45MB～75MB**，CPU 闲置占用几乎为 0%。对于 16GB 内存还要同时开浏览器、IDE 和本地文档的办公电脑来说，这种轻盈感差距非常直观。

### 1.2 Mihomo 内核对 2026 新协议的完整覆盖
原版 Clash 内核早已停止维护，根本无法解析如今主流机场大规模部署的新一代抗封锁协议。而 Clash Verge Rev 默认内置的 **Mihomo 内核** 是目前社区最活跃的代理引擎之一，原生支持：
- **VLESS + XTLS-Vision + Reality**：无需自备域名与证书，直接偷取高信誉网站 TLS 指纹，对抗主动探测能力极强；
- **Hysteria2 与 TUIC v5**：基于 QUIC/UDP 传输，具备暴力发包与拥塞控制优化，在晚高峰跨网丢包严重的宽带环境下依然能跑满带宽；
- **Shadowsocks 2022（SS2022）与 AnyTLS**：在轻量加密与低延迟握手上表现突出，被大量中转专线机场采用；
- **GEOSITE / GEOIP / MRS 二进制规则集**：相比传统明文 YAML 动辄上万行的域名列表，Mihomo 的 `.mrs` 二进制规则集加载速度提升了一个数量级，内存占用直接砍半。

### 1.3 真正让老手离不开的“非侵入式覆写体系”
如果仅仅是长得好看、内存小、协议全，Clash Verge Rev 顶多算一个合格的启动器。它真正拉开与同类工具代差的地方，在于内置了极其完善的 **全局扩展配置（Merge）** 与 **全局扩展脚本（JavaScript Script）** 引擎。

你可以把机场提供的订阅理解成“原材料”，里面装满了节点和机场主预设的粗放规则；而 Clash Verge Rev 的覆写体系相当于一条自动化加工流水线——每次机场更新订阅，流水线会自动帮你剔除过期节点、重新归类地区、锁定 AI 与流媒体出口、注入 DNS 分流与内网白名单，然后再把成品喂给 Mihomo 内核。你再也不用看机场主脸色，也再也不用每次更新订阅后重头配置。

---

## 二、核心进阶一：全局扩展配置（Merge）详解与实战模板

很多新手踩过的第一个大坑，是在 Clash Verge Rev 的“订阅”页面右键点击自己的机场订阅，选择“编辑文件”，然后兴冲冲地在 YAML 源码里加了几十条自己的直连或代理规则。刚开始用得好好的，结果过两天手贱点了一下“更新订阅”，或者软件到了自动更新周期，自己写的所有规则瞬间灰飞烟灭。

原因很简单：订阅 YAML 文件本质上是机场服务器下发的快照，每次同步都会全量覆盖本地文件。正确的做法是把所有个人定制项写进 **Merge（合并覆写配置）** 里。

### 2.1 Merge 覆写的工作机制与优先级
在 Clash Verge Rev 左侧导航栏点击 **订阅（Profiles）**，顶部可以看到两个固定卡片：**全局扩展覆写配置（Merge）** 和 **全局扩展覆写脚本（Script）**。同时，你也可以右键某一个单独的订阅，点击“编辑扩展覆写配置”来给特定机场单独生效。

它们的执行顺序非常清晰：
1. 读取原始机场订阅 YAML；
2. 应用 **全局 Merge**（按字段层级进行合并，同名标量字段直接覆盖原配置）；
3. 应用 **当前订阅的局部 Merge**；
4. 运行 **全局 Script**，最后运行 **局部 Script**；
5. 将最终生成的配置文件（可在订阅卡片右键“查看当前生效配置”预览）交给 Mihomo 内核加载。

对于数组类型的字段（比如 `rules` 分流规则），直接写 `rules:` 会把机场原有的几百条规则全部清空替换，这通常不是我们想要的。Mihomo 与 Clash Verge Rev 为此专门提供了三个专用前缀关键字：
- **`prepend-rules`**：把你的自定义规则插到机场原规则的**最前面**（优先级最高，用来强制接管特定域名）；
- **`append-rules`**：把规则追加到末尾（注意：如果原订阅最后一条是 `MATCH`，追加在它后面永远不会被命中，因此日常几乎只用 `prepend-rules`）；
- **`prepend-proxies` / `prepend-proxy-groups`**：在最前面插入自定义节点或策略组。

### 2.2 一套拿来即用的生产级全局 Merge 模板
右键点击“全局扩展覆写配置”，选择“编辑”，填入以下经过实战验证的 YAML 模板（请根据你机场实际的策略组名称微调 `DIRECT` 或代理组名，下面代码里的基础性能参数对所有机场通用）：

```yaml
# 1. 核心连接与测速调优
unified-delay: true          # 开启统一延迟测速，消除不同协议握手差异带来的虚低延迟
tcp-concurrent: true         # 开启 TCP 并发连接，同时向多个解析出的 IP 发起握手，取最快者
find-process-mode: strict    # 严格进程匹配，让按进程分流更精准
keep-alive-interval: 15      # 保持 TCP 长连接心跳，减少移动端切换网络或休眠后断流
global-client-fingerprint: chrome  # 统一模拟 Chrome 浏览器 TLS 指纹，降低被网站风控的概率

# 2. 域名嗅探精细化控制（避免误伤本地服务与 PT/BT）
sniffer:
  enable: true
  force-dns-mapping: true
  parse-pure-ip: true
  override-destination: false # 关键：设为 false 可防止部分游戏、SSH 或直连 IP 服务被强制改写目标地址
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
    - "+.wechat.com"
    - "+.qpic.cn"

# 3. 置顶自定义分流规则（优先级最高，永远不会被订阅更新冲掉）
prepend-rules:
  # 公司内网与本地开发域名强制直连
  - DOMAIN-SUFFIX,corp.internal,DIRECT
  - DOMAIN-SUFFIX,local.dev,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 屏蔽国内常见软件静默更新或遥测上报
  - DOMAIN-SUFFIX,telemetry.microsoft.com,REJECT
  # 强制指定部分开发与文档站直连或走默认代理（请把 PROXY 替换为你机场的主策略组名）
  - DOMAIN-SUFFIX,github.com,PROXY
  - DOMAIN-SUFFIX,githubusercontent.com,PROXY
```

这里有三个参数最容易被忽略，但开启后体感提升极大：
- **`unified-delay: true`**：如果不开启这项，Mihomo 测速默认只算到代理服务器的 TCP 握手时间。很多中转机场虽然国内入口节点延迟只有 18ms，但落地机到目标网站绕路严重，导致测速看着很美、实际刷网页卡成 PPT。开启统一延迟后，内核会计算“建立连接 + 通过代理访问测速 URL 返回首字节”的完整往返耗时，测出来的数值才真正反映节点快慢。
- **`tcp-concurrent: true`**：大型网站（如 YouTube、GitHub、Cloudflare 托管站点）通常通过 DNS 返回多个 IPv4/IPv6 地址。开启并发后，内核会同时向所有 IP 发起连接，谁最先响应就用谁，哪怕其中一个 IP 被丢包或限速也能瞬间无感绕过，网页首屏打开速度明显变快。
- **`override-destination: false`**：很多教程无脑让人把嗅探里的 `override-destination` 设成 `true`，结果导致用内网 IP 连 NAS、连数据库，或者某些自签证书的开发者工具全部报错。把全局设为 `false`，只在 HTTP 端口单独开启，既能保证规则按域名精准命中，又不会破坏纯 IP 业务。

### 2.3 全局 Merge 与局部 Merge 的使用边界
如果你的 Clash Verge Rev 里同时存了 2～3 家不同机场的订阅，**策略组名字往往不一样**（比如 A 机场主组叫 `🚀 节点选择`，B 机场叫 `PROXY`，C 机场叫 `光年梯`）。如果在“全局 Merge”里硬编码写死了 `DOMAIN-SUFFIX,openai.com,🚀 节点选择`，当你切换到 B 机场时，Mihomo 内核会直接报错 `Proxy group 🚀 节点选择 not found` 导致无法启动。

因此一条铁律是：**全局 Merge 只写与策略组名无关的通用调优项（如 DNS、Sniffer、TCP 并发、DIRECT/REJECT 规则）**；凡是涉及到引用具体代理组、或者想彻底跨机场统一策略组名字的需求，全部交给下一节的 **JavaScript 扩展脚本（Script）** 来动态接管。

---

## 三、核心进阶二：JavaScript 扩展脚本（Script）深度实战

Merge 覆写擅长“静态加减”，但面对动态逻辑它就无能为力了。举几个高频刚需场景：
1. 机场订阅里混杂了一堆“剩余流量：48GB”“官网地址”“低倍率下载”“俄罗斯”“印度”节点，每次测速都在白白浪费时间，你想**按关键词正则表达式自动剔除它们**；
2. 不同机场的策略组命名五花八门，你想不管导入哪家机场的订阅，客户端都能**自动把日本、美国、新加坡、台湾、香港节点按地区分组**，并自动生成一个统一的 `🤖 AI 专用` 策略组；
3. 你想把 OpenAI、Claude、Gemini、Perplexity、Cursor、Copilot 的域名全部锁定到 `🤖 AI 专用`（而且排除香港节点，因为香港 IP 访问 ChatGPT 和 Claude 会直接被封号或拦截），同时让这个组内部具备**自动故障转移（fallback）**能力；
4. 你想在所有规则最前面自动插入公司内网域名和国内网银直连，防止误走代理触发银行风控。

这些需求用 Clash Verge Rev 的 **全局扩展覆写脚本（JavaScript）** 只需要一百行左右代码就能一劳永逸解决。每次机场更新订阅，脚本会自动把原始 YAML 解析成 JS 对象 `config`，按你的逻辑洗牌重组后再输出给内核。

### 3.1 完整生产级 `script.js` 源码（可直接复制使用）
在 Clash Verge Rev 左侧进入 **订阅** -> 右键顶部的 **全局扩展覆写脚本** -> 选择 **编辑**，将下面的完整代码粘贴进去保存：

```javascript
/**
 * Clash Verge Rev 2026 生产级全局扩展脚本
 * 功能：自动过滤垃圾/高倍率节点、按地区重组策略组、锁定 AI 专属出口（排除香港）、
 *      置顶公司内网与开发直连规则、统一注入高性能 DNS 与规则集
 */

// 1. 定义需要直接剔除的节点关键词正则（按需增删）
const EXCLUDE_NODE_REGEX = /官网|剩余|流量|过期|到期|重置|通知|群组|频道|测试|维护|倍率\s*[3-9]x|10x|俄罗斯|印度|土耳其|阿根廷|尼日利亚|巴西/i;

// 2. 定义地区匹配正则（用于自动归类节点）
const REGION_CONFIG = [
  { name: "🇭🇰 香港节点", regex: /香港|HK|Hong\s*Kong|港/i },
  { name: "🇯🇵 日本节点", regex: /日本|JP|Japan|东京|大阪|日/i },
  { name: "🇺🇸 美国节点", regex: /美国|US|United\s*States|洛杉矶|硅谷|圣何塞|西雅图|纽约|美/i },
  { name: "🇸🇬 新加坡节点", regex: /新加坡|狮城|SG|Singapore|坡/i },
  { name: "🇹🇼 台湾节点", regex: /台湾|TW|Taiwan|台北|台/i },
];

// 3. 置顶自定义直连规则（公司内网、本地开发、网银）
const CUSTOM_DIRECT_RULES = [
  "DOMAIN-SUFFIX,corp.internal,DIRECT",
  "DOMAIN-SUFFIX,company-sso.com,DIRECT",
  "DOMAIN-SUFFIX,icbc.com.cn,DIRECT",
  "DOMAIN-SUFFIX,cmbchina.com,DIRECT",
  "DOMAIN-SUFFIX,ccb.com,DIRECT",
  "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
  "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
  "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
];

// 4. 置顶 AI 专属锁定规则（覆盖 2026 主流大模型与编程助手）
const AI_RULES = [
  "DOMAIN-SUFFIX,openai.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,chatgpt.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,oaistatic.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,oaiusercontent.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,anthropic.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,claude.ai,🤖 AI 专用",
  "DOMAIN-SUFFIX,claude.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,gemini.google.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,generativelanguage.googleapis.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,aistudio.google.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,perplexity.ai,🤖 AI 专用",
  "DOMAIN-SUFFIX,cursor.sh,🤖 AI 专用",
  "DOMAIN-SUFFIX,cursor.com,🤖 AI 专用",
  "DOMAIN-SUFFIX,githubcopilot.com,🤖 AI 专用",
  "DOMAIN-KEYWORD,openai,🤖 AI 专用",
  "DOMAIN-KEYWORD,anthropic,🤖 AI 专用",
];

// 5. 流媒体专属规则
const STREAMING_RULES = [
  "DOMAIN-SUFFIX,netflix.com,🎬 国际流媒体",
  "DOMAIN-SUFFIX,netflix.net,🎬 国际流媒体",
  "DOMAIN-SUFFIX,nflxvideo.net,🎬 国际流媒体",
  "DOMAIN-SUFFIX,disneyplus.com,🎬 国际流媒体",
  "DOMAIN-SUFFIX,youtube.com,🎬 国际流媒体",
  "DOMAIN-SUFFIX,googlevideo.com,🎬 国际流媒体",
];

function main(config, profileName) {
  // 安全兜底：如果没有节点列表，直接返回原配置避免报错
  if (!config || !Array.isArray(config.proxies) || config.proxies.length === 0) {
    return config;
  }

  // 第一步：过滤垃圾信息节点、超高倍率节点与极冷门地区
  const validProxies = config.proxies.filter((p) => {
    if (!p || !p.name) return false;
    return !EXCLUDE_NODE_REGEX.test(p.name);
  });

  // 如果过滤完竟然一个不剩（极端情况），保留原节点防止崩溃
  config.proxies = validProxies.length > 0 ? validProxies : config.proxies;
  const allProxyNames = config.proxies.map((p) => p.name);

  // 第二步：按地区自动提取节点并生成自动测速组
  const regionGroups = [];
  const availableRegionNames = [];

  for (const region of REGION_CONFIG) {
    const matched = allProxyNames.filter((name) => region.regex.test(name));
    if (matched.length > 0) {
      availableRegionNames.push(region.name);
      regionGroups.push({
        name: region.name,
        type: "url-test",
        proxies: matched,
        url: "https://www.gstatic.com/generate_204",
        interval: 300,
        tolerance: 80, // 80ms 容差，避免延迟微小波动导致频繁切线
        lazy: true,
      });
    }
  }

  // 第三步：组装 AI 专用节点池（严格排除香港与澳门，优先美/日/新/台）
  const aiCandidates = allProxyNames.filter(
    (name) =>
      !/香港|HK|Hong\s*Kong|澳门|MO|Macau/i.test(name) &&
      /日本|JP|美国|US|新加坡|SG|台湾|TW|狮城|东京|洛杉矶|硅谷/i.test(name)
  );
  const aiProxies = aiCandidates.length > 0 ? aiCandidates : allProxyNames;

  // 第四步：构建结构清晰的新策略组体系
  const newProxyGroups = [
    {
      name: "🚀 节点选择",
      type: "select",
      proxies: [
        "⚡ 自动选优",
        "🛡️ 故障转移",
        ...availableRegionNames,
        "DIRECT",
        ...allProxyNames,
      ],
    },
    {
      name: "🤖 AI 专用",
      type: "fallback", // 关键：使用 fallback 而不是 url-test，防止聊天中途切 IP 触发风控
      proxies: aiProxies,
      url: "https://api.openai.com/v1/models",
      interval: 300,
      timeout: 3000,
      lazy: true,
    },
    {
      name: "🎬 国际流媒体",
      type: "select",
      proxies: [
        ...availableRegionNames.filter((n) => !n.includes("香港")),
        "🚀 节点选择",
        ...availableRegionNames,
      ],
    },
    {
      name: "⚡ 自动选优",
      type: "url-test",
      proxies: allProxyNames,
      url: "https://www.gstatic.com/generate_204",
      interval: 300,
      tolerance: 80,
      lazy: true,
    },
    {
      name: "🛡️ 故障转移",
      type: "fallback",
      proxies: allProxyNames,
      url: "https://www.gstatic.com/generate_204",
      interval: 180,
      timeout: 3000,
      lazy: true,
    },
    ...regionGroups,
    {
      name: "🐟 漏网之鱼",
      type: "select",
      proxies: ["🚀 节点选择", "DIRECT", "⚡ 自动选优"],
    },
  ];

  config["proxy-groups"] = newProxyGroups;

  // 第五步：重写与清洗原有规则，防止旧规则引用已经被替换掉的策略组名
  const originalRules = Array.isArray(config.rules) ? config.rules : [];
  const cleanedOriginalRules = originalRules.map((rule) => {
    if (typeof rule !== "string") return rule;
    const parts = rule.split(",");
    if (parts.length < 2) return rule;
    // 获取规则目标策略（处理末尾带 no-resolve 的情况）
    const lastIdx = parts[parts.length - 1].trim() === "no-resolve" ? parts.length - 2 : parts.length - 1;
    const target = parts[lastIdx].trim();
    if (target === "DIRECT" || target === "REJECT") {
      return rule;
    }
    // 将原订阅中指向其他代理组的规则统一映射到新的“🚀 节点选择”
    parts[lastIdx] = "🚀 节点选择";
    return parts.join(",");
  });

  // 确保末尾兜底规则存在且指向“🐟 漏网之鱼”
  const finalRules = [
    ...CUSTOM_DIRECT_RULES,
    ...AI_RULES,
    ...STREAMING_RULES,
    ...cleanedOriginalRules.filter((r) => !r.startsWith("MATCH,")),
    "GEOIP,CN,DIRECT,no-resolve",
    "MATCH,🐟 漏网之鱼",
  ];

  config.rules = finalRules;

  return config;
}
```

### 3.2 脚本拆解与避坑指南
上面这段脚本有几个非常实用的工程细节，理解了它们你就能自己举一反三：
1. **为什么要清洗 `originalRules` 里的目标策略组？**
   很多人在网上抄来的脚本直接替换了 `config["proxy-groups"]`，却忘了机场原订阅的 `config.rules` 里还留着诸如 `DOMAIN-SUFFIX,twitter.com,🔰 国外流量` 这样的旧规则。一旦旧策略组名被删掉，Mihomo 内核校验就会直接报错拒绝启动。上面第五步的映射逻辑会把所有非 `DIRECT/REJECT` 的原有规则安全重写到 `🚀 节点选择`，彻底杜绝“换一家机场脚本就报错”的尴尬。
2. **为什么 `🤖 AI 专用` 组一定要用 `fallback` 而不是 `url-test`？**
   ChatGPT、Claude、Gemini 对出口 IP 稳定性极其敏感。如果用 `url-test`，每隔 5 分钟日本节点延迟从 65ms 涨到 150ms、美国节点降到 120ms，客户端就会悄悄把你从日本切到美国。正在写代码或连续对话的会话突然跨国变 IP，轻则弹窗要求重新做人机验证，重则直接封号。改用 `fallback` 后，只要排在第一位的节点能连通，不管后面节点延迟多低都不会切换；只有当第一个节点彻底超时断开时，才会在几秒内自动顶上第二个节点。
3. **如何排查脚本语法错误与查看实时生效结果？**
   在 Clash Verge Rev 里保存脚本后，**一定要注意观察界面右上角是否弹出红色报错提示**。如果没有报错，右键你当前正在使用的机场订阅卡片，点击 **查看运行时配置（Runtime Config）**，就能看到经过 Merge 和 Script 加工后的最终完整 YAML。你可以按 `Ctrl+F` 搜索 `🤖 AI 专用` 或 `corp.internal`，确认节点列表没有出现空数组 `proxies: []`。如果脚本里不小心写了语法错误（比如少了个逗号），在脚本编辑页面点击“日志/输出”或者去“日志”面板切到 `info/debug` 级别，就能直接看到具体报错行号。
4. **多订阅区分处理小技巧**：
   注意 `main(config, profileName)` 的第二个参数 `profileName` 会传入当前订阅的名称。如果你有两家机场，想只在名为“主用机场”的订阅里生效某段逻辑，只要在函数开头加一句 `if (profileName === "主用机场") { ... }` 即可实现精准条件控制，完全不需要为每个订阅单独复制维护好几份脚本。

---

## 四、核心进阶三：Mihomo 内核切换与 DNS 深度调优

很多人把 Clash Verge Rev 装好后，感觉“能打开 Google 了”就万事大吉，其实默认的粗放 DNS 配置往往暗藏三个隐患：访问国内网站（比如淘宝、B站、百度网盘）时被解析到了海外 CDN 节点导致图片加载极慢；访问海外敏感站点时遭遇本地运营商 DNS 抢答污染，白白卡顿好几秒；开启 TUN 模式后本地软件或微信语音间歇性抽风。要彻底解决这些问题，必须把 **Mihomo 内核版本选择** 和 **DNS 分流策略** 调教到位。

### 4.1 Mihomo 稳定版（Release）与 Alpha 内核怎么选
打开 Clash Verge Rev 左侧 **设置 -> Clash 内核（Core）**，你会看到至少两个内核选项：`Clash Meta (Mihomo)` 与 `Clash Meta Alpha (Mihomo Alpha)`。
- **Mihomo 稳定版（默认推荐）**：适合 95% 的日常用户。经过社区长时间验证，内存回收稳定，连续挂机一周不会出现句柄泄露或莫名重启。
- **Mihomo Alpha 版**：每次提交新特性都会编译发布。当你发现机场刚上线了最新的实验性协议（例如新版 AnyTLS、特定参数的 Reality 或最新的 Smart 策略组语法），而稳定版导入订阅时提示 `unsupported proxy type` 或解析异常时，再点击内核右侧的更新按钮并切换到 Alpha 版即可。平时没有新协议刚需，不要为了追新频繁切 Alpha，因为个别测试版偶尔会引入 TUN 网卡断流 Bug。

### 4.2 Fake-IP 与 Redir-Host 的底层差异与真实取舍
在 Mihomo 的 `dns.enhanced-mode` 配置中，存在两种运行模式：`fake-ip` 和 `redir-host`。网上争论极多，这里用最直白的方式把底层逻辑讲清楚：

- **Redir-Host 模式**：应用程序请求域名 `google.com` 时，Clash 内核必须先去上游 DNS 服务器把真实的 IP 地址查出来，再还给应用程序；紧接着应用程序拿着这个真实 IP 发起连接，Clash 再根据域名映射表决定走直连还是走代理。弊端很明显：**每一次访问都多了一次真实 DNS 往返等待**，而且只要本地 DNS 稍有污染，就容易拿错 IP 导致规则误判或连接超时。
- **Fake-IP 模式（2026 年绝对主流）**：应用程序请求 `google.com` 时，Mihomo 根本不等上游 DNS 回复，**在 0.1 毫秒内直接塞给系统一个保留段虚拟 IP（通常是 `198.18.0.1/16`）**。应用程序立刻拿着这个虚拟 IP 发起数据包，数据包进入 Clash 后，内核直接反查映射表拿到原始域名 `google.com`，如果是代理域名，直接把域名原封不动交给远端机场服务器去解析（远端解析天然无污染、且自动匹配落地机最近的 CDN）。

结论非常明确：**日常桌面端（特别是开启了 TUN 模式时）首选 `fake-ip`**，网页响应速度和防 DNS 泄露效果远胜 `redir-host`。唯一需要补齐的短板是——某些局域网设备、内网 SSO 认证、微信/QQ 语音通话（依赖 STUN 获取真实公网映射）以及部分游戏反作弊程序，一旦拿到 `198.18.x.x` 虚拟 IP 就会报错。解决方式不是退回 `redir-host`，而是把这些特殊域名加入 `fake-ip-filter` 白名单，让它们例外返回真实 IP。

### 4.3 2026 生产级 Mihomo DNS 分流配置（直接写入全局 Merge）
下面这份 DNS 配置可以直接合并进前面第二节的 **全局扩展覆写配置（Merge）** 里，它实现了四个核心目标：**节点域名解析防死循环、国内外 DNS 精准分流（`nameserver-policy`）、全链路加密 DoH 防运营商劫持、完善的 `fake-ip-filter` 白名单防内网/语音抽风**。

```yaml
dns:
  enable: true
  listen: 0.0.0.0:1053
  ipv6: false                  # 若本地宽带未完整部署 IPv6，强烈建议关闭，减少双栈回退卡顿
  prefer-h3: false
  respect-rules: true          # 关键：让 DNS 查询本身也遵守分流规则，防止国外 DNS 走直连被墙
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16

  # 1. 解析“机场节点服务器自身域名”专用的 DNS（必须填纯 IP，防止鸡生蛋死循环）
  proxy-server-nameserver:
    - 223.5.5.5
    - 119.29.29.29

  # 2. 仅用于解析下方 DoH 域名（如 dns.alidns.com）的引导 DNS（必须是纯 IP）
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29

  # 3. 主 DNS 池：用于解析海外或未命中 policy 的域名（搭配 respect-rules 自动走代理防污染）
  nameserver:
    - https://cloudflare-dns.com/dns-query
    - https://dns.google/dns-query

  # 4. 精准分流策略：国内域名与常见国内服务强制走国内加密 DoH，保证国内 CDN 满速直连
  nameserver-policy:
    "geosite:cn,private":
      - https://223.5.5.5/dns-query
      - https://doh.pub/dns-query
    "+.corp.internal":
      - system                 # 公司内网域名直接交给系统默认 DNS（通常是公司内网 DNS 服务器）

  # 5. Fake-IP 白名单：列表内的域名始终返回真实 IP，彻底解决内网、语音与联机异常
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.localdomain"
    - "*.corp.internal"
    - "localhost.ptlogin2.qq.com"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "ntp.*.com"
    - "+.wechat.com"
    - "+.qpic.cn"
    - "+.battlenet.com.cn"
    - "+.steamcontent.com"
    - "lens.l.google.com"
```

### 4.4 配置完 DNS 后必须验证的两个细节
1. **检查 `proxy-server-nameserver` 是否生效**：很多人在开启 `respect-rules: true` 后发现彻底断网了，原因就是漏写了 `proxy-server-nameserver`。当内核启动想要连接机场节点 `hk01.example.com` 时，如果它试图通过代理去解析 `hk01.example.com` 的 IP，就会陷入“连代理前要先解析节点域名、解析节点域名又想走代理”的死锁。加上国内纯 IP DNS 专门负责节点域名解析后，死锁迎刃而解。
2. **配合 TUN 模式验证 DNS 是否泄露**：打开 Clash Verge Rev 的 TUN 模式（关于 TUN 网卡安装与服务模式细节可参考 [TUN 模式与分流规则核心教程](/guide/tun-mode-and-routing-rules-tutorial/)），用浏览器访问 `ipleak.net` 或 `browserleaks.com/dns`。正常调优后的结果应当只显示你当前所选海外节点所在地区（或 Cloudflare/Google 对应落地机房）的 DNS 服务器，绝不会出现你本地省份电信/联通/移动的运营商 DNS 地址。

---

## 五、核心进阶四：策略组进阶实战与多机场双活容灾

调好了内核与 DNS，接下来决定你全年网络体验上限的，是 **策略组（Proxy Groups）设计** 和 **上游线路容灾架构**。很多用户以为策略组只是用来分类装节点的文件夹，实际上四种核心策略组的调度算法截然不同，选错了轻则掉线，重则封号。

### 5.1 四大策略组底层逻辑与适用场景对比

| 策略组类型 | 底层调度机制 | 核心优缺点 | 最佳适用场景 |
| :--- | :--- | :--- | :--- |
| **`select`（手动选择）** | 完全由你手工点选，除非手动切换，否则永不自动变更节点 | 100% 可控，但节点挂了不会自动切，需人工介入 | 总开关（`🚀 节点选择`）、流媒体手动切地区（`🎬 国际流媒体`） |
| **`url-test`（自动选优）** | 定时向测速地址发请求，自动切换到延迟最低的节点 | 随时保持最低延迟；但如果不设 `tolerance`，抖动时会频繁乱跳 IP | 日常网页浏览、看 YouTube、查技术文档、按地区自动选最优节点 |
| **`fallback`（故障转移）** | 严格按列表顺序使用第一个可用节点；只要首节点能通，绝不切换；首节点彻底超时才秒切第二个 | **IP 极其稳定且具备断线自愈能力**，兼顾稳与不断 | **ChatGPT / Claude / Gemini、Cursor、SSH 终端、外贸店铺与金融后台** |
| **`load-balance`（负载均衡）** | 把不同连接分散到多个节点同时并发跑 | 能叠加多节点出口带宽，但极易触发网站异常多 IP 登录风控 | **仅限**多线程大文件下载（IDM/aria2）、公开数据抓取，**严禁用于普通登录站点** |

这里特别强调两个实战细节：
- **`url-test` 必须配 `tolerance`（容差值）与 `lazy: true`**：如果不写 `tolerance`，节点 A 延迟 50ms、节点 B 延迟 48ms，内核就会每隔几分钟在 A 和 B 之间反复横跳，导致网页长连接频繁重置。把 `tolerance` 设为 `50`～`100`（毫秒），意味着只有当新节点比当前节点快出 80ms 以上时才触发切换，稳定性立竿见影。而 `lazy: true` 表示只有当你实际用到这个策略组时才触发后台测速，避免电脑闲置时白白消耗机场流量。
- **`load-balance` 的两种策略别混用**：如果你确实需要跑多线程下载，负载均衡默认策略建议选 `strategy: consistent-hashing`（一致性哈希，同一目标域名尽量落到同一个节点），千万不要随便用 `round-robin`（逐请求轮询）去刷日常网页，否则同一个网页的 HTML 走日本、图片走美国、登录校验 Token 走新加坡，几乎所有带风控的网站都会瞬间把你踢出登录。

### 5.2 终极容灾架构：用 `proxy-providers` 合并多机场实现自动主备切换
再稳定的单家机场，一年三百六十五天里也难免遇到海底光缆检修、入口 IP 被精准打击或者晚高峰某条专线临时波动的极端时刻。如果你正在开跨国视频会议、赶项目代码或者跑 AI Agent 任务，手动切订阅太打断节奏了。

Mihomo 内核原生支持的 **`proxy-providers`（代理集合）** 功能，允许我们在 Clash Verge Rev 里新建一个 **本地空配置（Local Profile）**，把两家不同线路架构的机场同时拉取进来，再用 `fallback` 策略组串联成“主用线 + 备用线”双活容灾架构：平时流量 100% 走主机场的优质低延迟节点，一旦主机场全线波动或断连，3 秒内无缝自动接管到备用机场，等主机场恢复后再自动切回。

在 Clash Verge Rev 左侧点击 **订阅 -> 新建 -> 类型选择 Local（本地）**，命名为“多机场双活容灾”，编辑文件并填入以下骨架：

```yaml
mixed-port: 7897
allow-lan: false
mode: rule
log-level: warning
unified-delay: true
tcp-concurrent: true

# 同时引入两家独立架构机场的 Clash/Mihomo 原生订阅
proxy-providers:
  Airport_Main:
    type: http
    url: "这里替换为你的主机场 Clash 订阅链接"
    interval: 86400            # 每 24 小时自动静默更新一次节点列表
    path: ./providers/main.yaml
    health-check:
      enable: true
      interval: 300
      url: https://www.gstatic.com/generate_204
      lazy: true
    exclude-filter: "官网|剩余|流量|过期|到期|通知"

  Airport_Backup:
    type: http
    url: "这里替换为你的备用机场 Clash 订阅链接"
    interval: 86400
    path: ./providers/backup.yaml
    health-check:
      enable: true
      interval: 600
      url: https://www.gstatic.com/generate_204
      lazy: true
    exclude-filter: "官网|剩余|流量|过期|到期|通知"

proxy-groups:
  # 总调度组：优先走主机场自动选优，主线故障秒切备用机场
  - name: "🚀 节点选择"
    type: fallback
    proxies:
      - "🥇 主用专线-自动"
      - "🥈 备用兜底-自动"
    url: https://www.gstatic.com/generate_204
    interval: 120
    timeout: 3000

  - name: "🥇 主用专线-自动"
    type: url-test
    use:
      - Airport_Main
    tolerance: 80
    interval: 300
    lazy: true

  - name: "🥈 备用兜底-自动"
    type: url-test
    use:
      - Airport_Backup
    tolerance: 100
    interval: 600
    lazy: true

  # AI 专用同样享受双机场主备保护，且仅挑非香港的日/美/新节点
  - name: "🤖 AI 专用"
    type: fallback
    use:
      - Airport_Main
      - Airport_Backup
    filter: "(?i)日本|JP|美国|US|新加坡|SG"
    exclude-filter: "(?i)香港|HK"
    url: https://api.openai.com/v1/models
    interval: 300
    timeout: 3000
    lazy: true

rules:
  - DOMAIN-SUFFIX,openai.com,🤖 AI 专用
  - DOMAIN-SUFFIX,chatgpt.com,🤖 AI 专用
  - DOMAIN-SUFFIX,claude.ai,🤖 AI 专用
  - DOMAIN-SUFFIX,anthropic.com,🤖 AI 专用
  - DOMAIN-SUFFIX,gemini.google.com,🤖 AI 专用
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT,no-resolve
  - MATCH,🚀 节点选择
```

### 5.3 适合搭配 Clash Verge Rev 双活架构的高性价比原生机场推荐
上面这套 `proxy-providers` 架构对机场有两个硬门槛：一是**必须原生支持标准 Clash / Mihomo YAML 订阅**（拉取下来直接是干净的节点列表，不需要额外通过不安全的第三方在线订阅转换）；二是**主备两家最好具备高稳定性与灵活的套餐形态**（比如主用按年包月、备用按量不限时，这样一年下来成本极低却能换来全年不断线）。

结合我们长期对主流线路的晚高峰测速与实际运维观察（完整横评可查阅 [Clash 专用高稳定机场推荐榜单](/clash-airport/)），2026 年最省心的黄金主备组合推荐如下：

1. **首选主力 / 全能标杆：[光年梯](/jichang/guangnian/)**
   - **核心优势**：原生完美适配 Clash Verge Rev 与 Mihomo 内核，节点命名规范，可以直接无缝套用本文第三节的 JS 扩展脚本。在我们持续监测的晚高峰 20:00～23:00 时段里，光年梯的 IEPL/中转专线丢包率极低，日本、美国、新加坡节点解锁 ChatGPT、Claude 和 Netflix 表现非常扎实。更难得的是它的**工单与在线客服响应速度在同梯队里排第一**，遇到订阅或客户端疑问几分钟内就能拿到有效答复，非常适合作为第一主力。
   - **高性价比套餐建议**：日常重度办公、写代码和刷流媒体主推 **89 元/年（每月 50GB 流量）**，折算下来每个月不到 7.5 元；如果你已经有主力机场，单纯想买一条常年放进 `Airport_Backup` 里兜底的备用线，直接入手它的 **89 元 200GB 不限时套餐**，只要不用完就永远不过期，放进 `fallback` 组里能安心兜底一两年。
   - **直达通道**：前往 [光年梯官网注册](https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu)，结账时记得使用专属优惠码 **`GNT80`** 享受折扣。

2. **高性价比副线 / 流量搭档：[极连云](/jichang/jilian-cloud/)**
   - **核心优势**：同样原生输出标准的 Clash/Mihomo 订阅格式，节点地区覆盖面广，在跨网兼容性与晚高峰吞吐速度上表现稳健，与光年梯分属不同的上游线路体系，拿来做主备双活互补性极佳。
   - **高性价比套餐建议**：首推 **96 元/年（每月 60GB 流量）** 套餐，月均 8 元就能拿到每月 60GB 的宽裕额度，无论是当作日常主力还是拿来与光年梯组成双机场容灾池，性价比都非常能打。
   - **直达通道**：前往 [极连云官网注册](https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW)，下单输入优惠码 **`JLY888`** 即可立减。

把这两家放进上面的 `proxy-providers` 模板里，一年总预算不到两百块，就能拥有一套比绝大多数个人自建 VPS 还要稳、还要省心的桌面级双活网络环境。

---

## 六、桌面生产力细节：外观、热键、静默自启与局域网共享

内核与规则配顺手之后，花五分钟把 Clash Verge Rev 的桌面交互细节调好，每天能少点几十次鼠标，还能顺手把家里的手机和游戏机一并带飞。

### 6.1 外观精简与自定义 CSS 注入
进入左侧 **设置 -> Verge 设置 -> 主题设置**，除了常规的跟随系统自动切换浅色/深色模式外，最实用的是底部的 **CSS Injection（自定义样式注入）**。如果你觉得默认的节点卡片太大、一屏只能显示寥寥几个节点，可以填入几行轻量 CSS 把节点列表压成紧凑布局：

```css
/* 缩小节点卡片内边距，单屏多显示约 40% 的节点 */
.proxy-item {
  padding: 4px 8px !important;
  min-height: 36px !important;
}
```
同时在 **布局设置** 里，建议把左侧导航栏里平时几乎不看的“测试（Test）”“规则（Rules）”隐藏掉（保留代理、订阅、连接、日志、设置即可），整个界面会清爽很多。

### 6.2 全局热键（Hotkeys）配置建议
在 **设置 -> Verge 设置 -> 热键设置** 里，建议至少绑定三个最常用的组合键，全程不用切回软件窗口：
- **切换系统代理（Toggle System Proxy）**：`Ctrl + Alt + P` —— 偶尔遇到某个国内网银控件或特定本地软件不兼容代理时，一键秒关、办完事一键秒开；
- **切换规则/全局模式**：`Ctrl + Alt + G`（全局）与 `Ctrl + Alt + R`（规则）—— 遇到冷门国外小众站点没被规则集收录时，临时切全局刷完立刻切回规则；
- **呼出/隐藏主窗口**：`Ctrl + Alt + V` —— 需要临时手动切地区节点时随叫随到。

### 6.3 开机静默自启 + 服务模式（Service Mode）无感运行
很多 Windows 用户抱怨“勾选了开机自启，但每次开机还是会在桌面弹出一整个大窗口，或者每次开 TUN 模式都要弹一次黑屏 UAC 管理员确认框”。彻底实现开机无感静默运行的正确步骤只有两步：
1. 在 **设置 -> 系统设置** 中，同时打开 **开机自启（Auto Launch）** 和 **静默启动（Silent Start）**。开启静默启动后，电脑开机时 Clash Verge Rev 会直接安静地缩进右下角系统托盘，不会在桌面弹窗打断你。
2. 如果你日常需要长期开启 TUN 模式，务必在 **设置 -> 系统设置 -> 服务模式（Service Mode）** 右侧点击盾牌图标完成系统服务安装（安装完成后盾牌会变成绿色或实心状态）。服务模式注册为 Windows 底层系统服务后，TUN 虚拟网卡由系统级权限直接拉起，**不再需要你以管理员身份运行主程序，也彻底告别烦人的 UAC 弹窗**。

### 6.4 局域网共享（Allow LAN）：一台电脑带动手机、iPad 与 Switch
家里如果买了 Nintendo Switch、PS5 或者不想在平板、备用机上折腾客户端，可以直接把正在运行 Clash Verge Rev 的 Windows 电脑变成一台局域网透明代理网关：
1. 在 Clash Verge Rev 的 **设置 -> Clash 设置** 中，打开 **允许局域网连接（Allow LAN）**，记下当前的 **混合端口（Mixed Port）**，默认是 `7897`。
2. 鼠标悬停或点击“允许局域网连接”旁边的网络信息图标，查看你这台电脑当前在局域网里的 IPv4 地址（通常是 `192.168.1.x` 或 `192.168.31.x`）。为了防止路由器重启后电脑 IP 变化，建议顺手在路由器后台给这台电脑绑定一个静态 DHCP 地址。
3. **关键一步（90% 的人连不上都卡在这里）**：Windows 防火墙默认会拦截外部设备访问本机的 `7897` 端口。以管理员身份打开 PowerShell，运行下面这一行命令放行局域网入站流量：
   ```powershell
   New-NetFirewallRule -DisplayName "Clash Verge Rev LAN 7897" -Direction Inbound -Protocol TCP -LocalPort 7897 -Action Allow -Profile Private
   ```
4. 拿起你的手机、iPad 或 Switch，连上同一个 Wi-Fi，进入当前 Wi-Fi 的详情设置 -> 代理选择 **手动** -> 服务器填电脑的局域网 IP（如 `192.168.1.105`），端口填 `7897`，保存即可生效。Switch 的 eShop 下载游戏和联机更新立刻就能跑满电脑端的代理带宽。

### 6.5 终端代理联动：让 PowerShell、Git 与包管理器丝滑走代理
如果你平时写代码、跑 Python 脚本或者拉取 GitHub 仓库，会发现一个很经典的“幽灵现象”：明明 Clash Verge Rev 开了系统代理，浏览器刷 GitHub 飞快，但一到 PowerShell 里执行 `git clone`、`pip install`、`npm install` 或 `curl`，速度还是卡死甚至直接超时。这是因为绝大多数命令行工具默认**不读取 Windows 的系统代理开关**，只认环境变量或者虚拟网卡（TUN）。

除了直接开启 TUN 模式一刀切接管所有底层流量之外，如果你习惯只开系统代理、按需让终端走代理，可以在 PowerShell 配置文件（`$PROFILE`）里加上下面两个轻量快捷函数，以后敲 `proxyon` 秒开终端代理，敲 `proxyoff` 秒关：

```powershell
function proxyon {
    $env:HTTP_PROXY="http://127.0.0.1:7897"
    $env:HTTPS_PROXY="http://127.0.0.1:7897"
    $env:ALL_PROXY="socks5://127.0.0.1:7897"
    Write-Host "终端代理已开启 (127.0.0.1:7897)" -ForegroundColor Green
}

function proxyoff {
    Remove-Item Env:HTTP_PROXY -ErrorAction SilentlyContinue
    Remove-Item Env:HTTPS_PROXY -ErrorAction SilentlyContinue
    Remove-Item Env:ALL_PROXY -ErrorAction SilentlyContinue
    Write-Host "终端代理已关闭" -ForegroundColor Yellow
}
```

对于 Git 的 SSH 协议（例如 `git@github.com:user/repo.git`），环境变量对 22 端口是无效的。经常遇到公司宽带屏蔽 22 端口或拉取超时，可以在 `C:\Users\<你的用户名>\.ssh\config` 里追加一段通过 Clash Verge Rev 本地 SOCKS5 端口转发的配置：

```sshconfig
Host github.com
    HostName ssh.github.com
    User git
    Port 443
    ProxyCommand connect -S 127.0.0.1:7897 %h %p
```

这样一来，哪怕不开 TUN 模式，Git 推送代码、拉取大型依赖包、以及各类本地 AI 命令行工具（CLI）都能稳定跑在你的主备高速专线上。同时需要注意一点：如果你使用 `pip` 安装包时碰到 `SSLEOFError` 或 `ProxyError`，通常是因为旧版 `urllib3` 不兼容 HTTPS 代理环境变量前缀，只需把 `HTTPS_PROXY` 也写成 `http://127.0.0.1:7897`（注意协议头是 `http` 而不是 `https`）即可立刻恢复。

---

## 七、高频故障排查手册：崩溃、端口占用、内核报错与断网急救

软件跑久了难免碰到系统更新、杀毒软件误杀或配置手滑导致的异常。遇到报错别急着重装系统或换软件，按下面五个最高频的场景对号入座，基本两分钟内都能定位根因。

### 7.1 报错 `bind: Only one usage of each socket address`（端口被占用）
- **典型表现**：软件启动后右下角弹窗提示端口监听失败，所有代理无法连接，日志里出现 `7897` 或 `9097`（外部控制端口）被占用。
- **常见元凶**：后台残留了一个上次异常退出没杀干净的 `verge-mihomo.exe` 进程，或者电脑里同时开着 v2rayN、旧版 Clash for Windows、网易 UU 加速器等抢占了同一端口。
- **修复步骤**：
  1. 在 PowerShell 里执行命令查出到底是谁占了 7897 端口：
     ```powershell
     Get-NetTCPConnection -LocalPort 7897 | Select-Object LocalAddress,LocalPort,State,OwningProcess
     ```
  2. 记下输出的 `OwningProcess`（PID），执行 `Get-Process -Id <PID>` 确认进程名；如果是残留的旧内核，直接 `Stop-Process -Id <PID> -Force` 干掉。
  3. 如果是其他常用软件占用了 7897，直接在 Clash Verge Rev 的 **设置 -> Clash 设置 -> 端口设置** 里把混合端口改成 `17897`（外部控制端口改为 `19097`），重启内核立刻解决。

### 7.2 服务模式（Service Mode）安装失败或一直显示未运行
- **典型表现**：点击安装服务模式无反应、报错权限不足，或者装完后打开 TUN 模式开关立刻自己弹回关闭状态。
- **常见元凶**：360 安全卫士、火绒、迈克菲或 Windows Defender 悄悄把 `clash-verge-service.exe` 隔离拦截了；或者之前装过旧版 Clash Verge 未卸载服务导致服务注册表路径指向了已经删除的旧目录。
- **修复步骤**：
  1. 先把 Clash Verge Rev 的安装目录（以及 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`）加入杀毒软件与 Windows Defender 的排除项；
  2. 右键 Clash Verge Rev 图标，选择“以管理员身份运行”，进入 **设置 -> 系统设置 -> 服务模式**，先点击 **卸载（Uninstall）** 清理旧服务残留，等待 3 秒后再点击 **重新安装（Install）**；
  3. 如果依然卡住，打开管理员 PowerShell 手动清理旧服务：`sc.exe stop clash_verge_service; sc.exe delete clash_verge_service`，再回软件里重装即可恢复绿标。

### 7.3 导入订阅失败或提示 `yaml: line xx: did not find expected key`
- **典型表现**：粘贴机场链接点击导入后报错，或者更新完订阅后内核报错无法启动。
- **排查顺序**：
  1. **看链接本身**：确认你复制的是机场后台的 **Clash 专用订阅链接**，而不是 V2Ray/Base64 通用链接，也不要手滑带进前后空格或中文换行符；
  2. **看网络环境**：部分机场的订阅域名在国内直连环境下会被阻断。如果拉取超时，先在订阅右键选择 **编辑信息**，勾选 **通过系统代理更新**（前提是当前有可用节点），或者在机场官网获取备用防封订阅域名；
  3. **看覆写脚本与 Merge 缩进**：如果原始订阅能导进去、但一启用就报 `yaml: line xx` 错误，99% 是你在 **全局 Merge** 里多敲了 Tab 键（YAML 严禁使用 Tab，必须用两个空格缩进），或者 JS 扩展脚本里引用了不存在的策略组名。先临时关闭全局 Merge 与 Script 测试能否启动，就能一秒锁定是不是自己写的代码出了毛病。

### 7.4 关闭 Clash Verge Rev 后浏览器彻底上不了网（断网急救）
- **典型表现**：软件强制结束进程、电脑蓝屏重启或卸载 Clash Verge Rev 后，浏览器打开任何国内网站（包括百度、微信网页版）全部提示 `ERR_PROXY_CONNECTION_FAILED`。
- **根因**：Windows 的系统代理注册表项还停留在 `127.0.0.1:7897`，而后台已经没有程序在监听这个端口了，浏览器把所有流量都发往了一个黑洞。
- **十秒急救**：按下 `Win + I` 打开 Windows 设置 -> **网络和 Internet** -> **代理** -> 点击“手动设置代理”右侧的 **编辑** -> 把 **使用代理服务器** 开关关掉并保存，网页瞬间恢复正常。日常退出软件时，尽量右键右下角托盘图标点击正常 **退出（Quit）**，不要直接从任务管理器强杀，Clash Verge Rev 正常退出时会自动帮你把系统代理还原干净。

### 7.5 挂机久了内存暴涨或日志疯狂刷屏
- **排查与根治**：进入 **设置 -> Clash 设置 -> 日志等级（Log Level）**，确认它处于 **`warning`** 或 **`error`** 级别。很多用户排查完问题忘了把 `debug` 级别切回来，会导致高并发下载时硬盘和内存被海量连接日志塞满。此外，如果发现更新 GeoIP/GeoSite 数据库时卡死导致内核崩溃，可以点击 **设置 -> Clash 设置 -> 外部资源** 手动更新 `geoip.dat`、`geosite.dat` 和 `country.mmdb`，或者在配置目录删除损坏的 0KB 数据库文件后重启客户端重新拉取。

把上面这套从 **Merge 覆写 -> JS 脚本自动化 -> Mihomo DNS 防泄露 -> 多机场 Fallback 容灾 -> 桌面交互与排错** 的完整工作流跑通之后，Clash Verge Rev 就不再是一个需要你每天盯着测速、手动切节点的“半自动工具”，而是一套真正隐形于后台、全年免折腾的桌面网络基础设施。
