---
title: "Subconverter订阅转换与多机场主备自动切换教程2026：防泄露自建与双订阅零断网｜机场检测"
description: "2026订阅转换与双机场容灾实战指南：揭秘公开在线转换站的订阅泄露风险，教你Docker本地自建Subconverter，并用Mihomo proxy-providers实现主力+不限时备用机场无缝Fallback切换。"
h1: "Subconverter 订阅转换与多机场主备自动切换教程 2026：安全自建与零断网方案"
summary: "把订阅链接粘贴进陌生在线转换网站存在极高的流量被盗风险。更稳妥的做法是优先选用原生多格式机场，或用 Docker 在本地自建 Subconverter，再借助 proxy-providers 搭建“主力+不限时备用”无缝故障转移。"
lastmod: "2026-12-21"
pubDate: "2026-12-21"
keywords: ["Subconverter教程", "订阅转换安全", "多机场合并", "Clash Fallback故障转移", "双机场备用方案"]
category: "使用教程"
platform: "订阅转换 / 容灾"
order: 10
faq:
  - q: "把机场订阅链接粘贴到网上的免费在线订阅转换站，真的会被盗流量吗？"
    a: "风险非常真实。绝大多数机场的订阅链接都直接包含明文 Token，不需要账号密码和二次验证就能拉取你的全部节点信息。当你把订阅交给第三方在线转换后端时，对方服务器必须完整接收并请求这条链接，只要后端开启访问日志或被植入窃取脚本，你的节点密码就会被直接收割，轻则流量被挂机刷光，重则被用来发垃圾流量导致机场封号。"
  - q: "2026 年主流机场都已经支持多客户端了，我还需要用 Subconverter 吗？"
    a: "对 80% 以上的普通用户来说完全不需要。现在像光年梯、极连云这类主流机场都在服务端内置了 UA 自动识别，直接把订阅复制进 Clash Verge Rev、Shadowrocket 或 Sing-box 就能拿到原生配置。只有当你使用只提供 Base64 通用订阅的老机场、需要自定义极客分流模板，或者客户端不支持 proxy-providers 时，才需要本地自建 Subconverter。"
  - q: "用 Clash 的 fallback 故障转移组做双机场主备，平时会悄悄消耗备用机场的流量吗？"
    a: "只要配置正确，日常几乎零消耗。关键在于两点：第一，绝对不要把主力和备用节点混在同一个 url-test 组里，而是用 fallback 把主力池排在顺位 1、备用池排在顺位 2；第二，给 proxy-providers 的健康检查开启 lazy: true，并将探活间隔设置在 180～300 秒左右。这样平时真实业务流量 100% 走主力，备用池仅在极低频探活时消耗几 KB 级连通性测试流量。"
  - q: "用 Docker 在本地 127.0.0.1:25500 自建 Subconverter，关掉电脑后手机还能更新订阅吗？"
    a: "不能。本地回环地址 127.0.0.1 仅供你本机临时转换使用，适合在电脑上生成好配置或本地客户端转换。如果你希望手机、平板在外面也能随时远程拉取转换后的订阅，可以把 Subconverter 部署到自己的轻量 VPS 上，但务必配合 Nginx/Caddy 隐藏路径或加上认证，或者走 Tailscale 内网调用，切忌把 25500 端口直接暴露在公网上。"
  - q: "两家机场合并到一个 Clash 配置里，节点都叫“香港 01”导致报错怎么办？"
    a: "Mihomo 内核要求全局代理节点名称必须唯一，重名会导致配置解析失败或节点被覆盖。在使用 proxy-providers 引入多家机场时，直接给每个 provider 加上 override 下的 additional-prefix 字段（例如主力加 [主力] 、备用加 [备用] ），内核拉取时会自动在所有节点名前面拼上前缀，彻底杜绝重名冲突。"
  - q: "主力机场突然波动，fallback 需要多久才能切到备用？会影响正在进行的 AI 对话或远程连接吗？"
    a: "这取决于故障类型和探活参数。如果是节点直接拒绝连接或超时，配合较短的 timeout（例如 2500～3000ms）和 max-failed-times: 1～2，通常在数秒内即可触发切换，刷新网页或重新发送 ChatGPT 请求就能无缝恢复。需要注意的是，正在进行中的长连接（如 SSH 会话或大文件下载）在切换出口 IP 时本身就会断开重连，这属于代理协议层面的正常现象。"
---

折腾代理工具超过半年的人，大概率都踩过两个让人血压飙升的坑。

第一个坑叫“订阅莫名其妙被刷干”。刚买的月付 200G 流量，自己平时也就查查资料、用用 ChatGPT，结果月中打开机场面板一看，流量条已经红了，在线设备数莫名其妙多出七八个陌生 IP。查来查去账号密码没泄露，唯一做过的危险操作，就是半个月前为了把一条通用订阅转成 Clash 格式，在搜索引擎里随手点开排第一的“免费在线订阅转换”，把订阅链接直接粘了进去。

第二个坑叫“关键时刻单点断网”。平时用着顺风顺水的机场，偏偏赶上你要开跨国视频会议、交论文查文献、或者正跟 Claude 改到最关键的一段代码时，入口中转突然抽风维护，节点全红。临时再去翻另一家机场、切配置、重新测速，折腾十来分钟，心态早就崩了。

这篇文章专门把这两件烦心事一次解决透。前半部分我们把 **Subconverter 订阅转换** 的底层逻辑和安全隐患摊开讲清楚：告诉你什么时候压根别去瞎转、公共在线转换站到底是怎么偷走你流量的，以及怎么在 3 分钟内用 Docker 在本机或自有 VPS 搭一套绝对私密的转换环境；后半部分直接上硬菜——教你抛开第三方转换，用 Mihomo（Clash Verge Rev）原生的 `proxy-providers` 和 Shadowrocket 策略组，把**主力机场 + 不限时备用机场**组合成一套“平时零偷跑、主力一抖秒切备用”的零断网容灾系统。

---

## 一、先泼一盆冷水：什么时候真的需要订阅转换，什么时候千万别瞎转？

很多新手有个根深蒂固的误解，觉得买完机场拿到订阅链接，第一步必须先找个转换网站“洗一遍”，转换成 Clash 或小火箭格式才能导入软件。这个习惯放在 2020 年是对的，但放到 2026 年，不仅多此一举，还经常好心办坏事。

### 1. Subconverter 订阅转换的本质到底是什么？

所谓订阅转换（Subconverter），说白了就是一个**中间翻译加套壳工具**。它的工作流程非常简单粗暴：

1. 接收你提交的原始机场订阅链接；
2. 转换后端替你去请求机场服务器，把里面所有节点的 IP、端口、加密方式、密码或 UUID 拉下来；
3. 按照你选定的外部规则模板（比如经典的 ACL4SSR 规则集），把这堆裸节点重新分类打包，塞进“自动选择”“流媒体”“AI 专属”“国内外分流”等策略组；
4. 最后重新拼装成 Clash YAML、Surge CONF、Quantumult X 或 Sing-box JSON 格式，吐给你的客户端。

看明白这个流程，你就能一眼看穿它的定位：**它只负责格式翻译和规则重排，它既不能给节点提速，也不能让垃圾线路变稳。**

### 2. 80% 的日常场景，根本不需要订阅转换

2026 年稍微成熟一点的机场面板（如 Xboard、V2Board 新版、SSPanel 魔改版），服务端早就内置了 **User-Agent 智能识别** 和多客户端原生下发能力。比如我们长期实测稳居前列的[光年梯](/jichang/guangnian/)和[极连云](/jichang/jilian-cloud/)，你在后台点“一键导入 Clash”或直接复制通用订阅链接粘贴进 Clash Verge Rev、Shadowrocket、v2rayN、Sing-box，机场服务端会自动识别客户端身份，直接吐出带完整分流规则、适配最新协议的原生配置文件。

如果你明明用的是原生支持多客户端的机场，却非要绕一圈去过第三方订阅转换，通常会白白吃下四个哑巴亏：

- **新协议字段丢失或直接解析失败**：现在头部机场为了扛晚高峰封锁和弱网丢包，广泛部署了 **VLESS-Reality**、**Hysteria2**（带端口跳跃 `ports` 参数）、**TUIC v5** 甚至 **AnyTLS**。网上大量老旧的公开转换后端还停留在两三年前的旧版内核，根本不认这些新字段，转完之后要么直接报错，要么把你套餐里最贵的专线节点直接吞掉，只剩几个老协议普通节点。
- **丢失机场维护的动态规则**：一线机场的运维团队会根据近期流媒体封锁和 AI 域名变动，直接在原生订阅里下发最新的分流策略。你强行套用一套三年没更新的外部模板，反而容易把 ChatGPT、Claude 或银行 App 分流错地方。
- **平白多出一层单点故障**：原生订阅是“你的设备 -> 机场”，过转换站变成“你的设备 -> 转换后端 -> GitHub 规则源 -> 机场”。只要转换后端宕机、域名被墙或者 GitHub Raw 拉取超时，你的客户端更新订阅就会直接报 `502` 或 `timeout`。
- **把私密凭证暴露给陌生人**：这也是最致命的一点，下一章我们会专门拆解。

### 3. 真正值得动用订阅转换的四种场景

话虽如此，Subconverter 并不是彻底过时的工具。遇到下面这四种刚需场景，你确实需要它（但前提是**自己部署**，绝不用野站）：

1. **老派机场或自建节点只给 Base64 裸订阅**：有些小众自建合租车或极简机场只吐出一串 Base64 编码的 `vmess://`、`ss://`、`trojan://` 链接，没有任何分流规则，直接导进 Clash 会报错，这时候必须转成带规则的格式。
2. **重度规则洁癖患者**：你对机场自带的分流规则不满意（比如机场把某些国外开发文档、网盘或游戏平台塞进了直连或错误分组），想统一套用自己长期维护的规则模板。
3. **非 Mihomo 系客户端需要统一托管**：比如 iOS 上的 Surge、Loon、Quantumult X，或者某些只吃单链接的路由器轻量插件，需要把不同格式的订阅和规则揉成一个静态远程配置。
4. **需要把多条老旧订阅强行压成单条链接**：如果你的客户端不支持多订阅合并（例如部分旧版移动端工具），只能借助转换后端把 A 机场 + B 机场的链接用 `|` 拼接后统一输出。

### 4. 四种订阅管理方案横向对比

动手之前，先看清四种方案的优缺点，按自己的实际需求对号入座：

| 方案类型 | 安全等级 | 新协议兼容性（Reality/Hy2） | 多机场合并能力 | 维护成本 | 适用人群 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **机场原生订阅直连** | 高（无第三方经手） | 极佳（机场原厂下发） | 弱（单配置仅一家） | 几乎为零 | 绝大多数单机场日常用户 |
| **公共在线转换站** | **极低（明文 Token 泄露）** | 差（大量后端年久失修） | 中（支持 `|` 拼接） | 低 | **强烈不推荐任何人使用** |
| **本地/自建 Docker Subconverter** | 极高（数据不出自控环境） | 良（需选对新内核镜像） | 强（支持多链接+自定义规则） | 中（首次 3 分钟部署） | Surge/QX/Loon 用户、老旧 Base64 订阅用户 |
| **Mihomo 原生 `proxy-providers`** | **极高（客户端直连各机场）** | **极佳（原生内核全支持）** | **极强（支持主备 Fallback）** | 低（写好一次长期复用） | **2026 年双机场主备容灾与 PC/软路由首选** |

---

## 二、公共在线订阅转换后端的真实安全隐患：把订阅发过去等于交出账号密码

很多人觉得：“我只是用在线转换网站转换一下格式，又没在上面登录我的机场账号和密码，能有什么危险？”

这种想法之所以危险，是因为你低估了一串**订阅链接**本身的含金量。

### 1. 拆解一条标准机场订阅链接

把你手头的机场订阅链接复制出来放到记事本里仔细看，它大概率长成下面这样：

```text
https://sub.example-airport.com/api/v1/client/subscribe?token=9f8e7d6c5b4a3210fedcba9876543210
```

注意问号后面那一串 32 位随机字符 `token=9f8e7d6c...`。在绝大多数机场的认证体系里，这条链接采用的是**无状态长期凭证机制**：

- 请求这条链接不需要输入你的注册邮箱；
- 不需要输入你的登录密码；
- 不需要短信或邮箱二次验证码；
- 只要网络上任何一台机器拿到了这条完整的 URL，发一个最普通的 `GET` 请求，机场服务器就会乖乖把你账户下**所有节点的真实 IP/域名、端口、连接密码、UUID、传输层参数**全盘托出。

换句话说，**在代理世界里，你的订阅链接本身就等同于“免密登录的通行证 + 节点密码本”。**

### 2. 公共在线转换站的链路为什么天然不安全？

有些在线转换网页会贴一行免责声明：“本站纯前端运行，不保存任何用户数据，请放心使用。”

**千万别信这句话。** 哪怕它的网页前端（Sub-Web）确实是纯静态 HTML/JS，你点击“生成订阅链接”之后，它吐给你的那条新链接一定是长这样的：

```text
https://api.unknown-sub.com/sub?target=clash&url=https%3A%2F%2Fsub.example-airport.com%2Fapi%2Fv1%2Fclient%2Fsubscribe%3Ftoken%3D9f8e7d6c...&config=...
```

当你把这条新链接粘贴进 Clash 或 Shadowrocket 并点击“更新订阅”时，真正干活的是 `api.unknown-sub.com` 这台陌生人的后端服务器。你的客户端把完整的原始订阅链接（带着明文 `token`）通过 HTTPS 发给这台后端服务器，后端服务器**必须先在内存里解密拿到你的原始链接**，然后用它自己的服务器去请求你的机场，拿到你的全部节点密码，再拼装返回给你。

就算全程走了 HTTPS 加密，HTTPS 保护的是“你和转换后端之间的传输过程不被运营商窃听”，**它根本防不住转换后端服务器本身就是恶意的，或者后端服务器被黑客攻破。**

### 3. 恶意或被黑后端的三种真实作案手法

在安全圈和机场运维圈里，由公共在线转换站引发的事故早已不是都市传说，常见的坑法主要有三种：

1. **Access Log 自动留存与黑产收割**
   Nginx、Caddy、Traefik 等常见 Web 服务器默认都会记录完整的访问日志（`access.log`），而订阅转换后端的原始订阅地址恰恰放在 URL 的查询参数（Query String）里。哪怕站长原本只是好心搭了个公益转换站，只要他忘了关闭查询参数日志，服务器上就明文躺着成千上万条用户的真实机场订阅。一旦站长起了歹心、或者服务器因为弱口令/旧漏洞被黑客拿了权限，脚本一跑正则筛选 `token=`，所有人的付费订阅瞬间就会被打包卖进黑产频道，或者直接丢进免费公益节点爬虫池。接下来你就会发现自己的流量半夜莫名暴涨、同时在线设备数爆表。
2. **节点投毒与规则劫持（中间人攻击）**
   恶意转换后端在把配置吐给你之前，完全可以神不知鬼不觉地动点手脚。比如在你的节点列表里悄悄混入一个由攻击者控制的恶意节点，再在 `rules` 分流规则最顶部插两条隐蔽规则，把特定加密货币交易所、网银、邮箱或者软件更新域名强行定向到那个恶意节点上，或者篡改 DNS 配置指向恶意解析服务器。普通用户几百行 YAML 根本不会逐行检查，用起来网速一切正常，但关键流量已经绕经了攻击者的机器。
3. **后端跑路、限流或连带封号**
   大量公益转换后端为了省钱，只租用一台廉价海外小鸡。所有使用该后端的用户更新订阅时，请求全部从这同一个 IP 发往机场面板。很多机场的防爬防火墙（WAF）看到同一个海外 IP 一分钟内拉取了几百个不同账号的订阅，会直接把这个 IP 拉黑，甚至顺藤摸瓜把通过该 IP 频繁拉取的账号标记为“异常共享/爬虫”进行临时风控。

### 4. 怀疑订阅已经泄露，如何第一时间止损？

如果你以前确实把订阅链接粘贴进过来源不明的在线转换网站，别心存侥幸，现在花 30 秒做完下面三件事就能彻底切断隐患：

1. 登录机场官网用户面板，在首页或“个人中心 / 订阅设置”里找到 **“重置订阅链接”（Reset Subscription URL / Reset Token）** 按钮，立刻点击重置。重置后，旧的 `token` 和旧节点的 UUID/密码会全部作废，别人就算手握旧链接也再也连不上。
2. 回到你自己的电脑、手机、路由器客户端，删掉旧的转换订阅，重新导入重置后的原生订阅（或者用下文教你的本地自建转换 / `proxy-providers` 重新配置）。
3. 如果你对机场使用过程中的账号安全、日志留存、防关联和跑路止损还想做更系统的排查，建议顺手读一下我们之前整理的[机场安全、隐私保护与跑路风险完全指南](/knowledge/security-privacy-shutdown-risks/)。

---

## 三、安全姿势一：3 分钟用 Docker 在本机 `127.0.0.1:25500` 或自有 VPS 自建 Subconverter + Sub-Web

如果你确实属于前面说的那 20% 刚需人群（手头有只给 Base64 的老订阅、或者用 Surge/Loon/Quantumult X 想套用自定义规则模板），最稳妥、最省心的解法就是**用 Docker 自己跑一套私有 Subconverter**。

只要把端口绑定在 `127.0.0.1:25500`，整个转换过程完全发生在你自己的电脑内存里，订阅 Token 绝不经过任何第三方服务器，用完随时关掉容器，零成本、零泄露。

### 1. 镜像避坑：2026 年别再拉旧版镜像

很多老教程还在让你拉 `tindy2013/subconverter:latest`。原版仓库长期处于低频维护状态，对 2026 年主流的 **VLESS + Reality**、**Hysteria2**、**TUIC**、**AnyTLS** 以及新版 Sing-box 格式支持很不完善，拉下来转换经常把新协议节点直接丢弃。

现在推荐改用社区持续跟进 Mihomo/Sing-box 新协议的维护分支镜像（例如 `metacubex/subconverter:latest`）。如果你的机器在国内拉取 Docker Hub 较慢，记得先给 Docker Desktop 或 Docker Daemon 配置可用的镜像加速，或者临时走本机代理拉取镜像。

### 2. 本地 3 分钟一键部署（Windows / macOS / Linux 通用）

先确保本机已经安装了 Docker（Windows/macOS 装 Docker Desktop 即可，Linux 装 Docker Engine）。

#### 方式 A：单行命令极速启动后端（最轻量）

如果你习惯直接拼 URL 参数，不需要图形化网页界面，在终端（PowerShell 或 Bash）里执行这一行命令，5 秒钟就跑起来了：

```bash
docker run -d \
  --name subconverter \
  --restart unless-stopped \
  -p 127.0.0.1:25500:25500 \
  metacubex/subconverter:latest
```

注意端口映射里的 **`127.0.0.1:25500:25500`**！前面加上 `127.0.0.1:` 非常关键，它强制规定只有你本机可以访问这个 25500 端口，局域网里的其他设备或者公网 IP 都连不进来。

启动后，用命令验证一下服务是否活了：

```bash
curl http://127.0.0.1:25500/version
```

如果终端返回类似 `subconverter v0.9.x backend` 的版本号字样，说明你的私有后端已经就绪。

#### 方式 B：Docker Compose 同时启动后端 + 图形化网页前端（推荐新手）

如果你不想手敲 URL 参数，想在浏览器里像在线网站那样粘贴订阅、下拉选客户端、点按钮生成链接，建一个文件夹（比如 `D:\docker\subconverter` 或 `~/docker/subconverter`），在里面新建一个 `docker-compose.yml` 文件，写入以下内容：

```yaml
version: "3.8"

services:
  subconverter:
    image: metacubex/subconverter:latest
    container_name: subconverter
    restart: unless-stopped
    ports:
      - "127.0.0.1:25500:25500"
    environment:
      - TZ=Asia/Shanghai

  subweb:
    image: careywong/subweb:latest
    container_name: subweb
    restart: unless-stopped
    ports:
      - "127.0.0.1:58080:80"
    depends_on:
      - subconverter
```

在同级目录下打开终端运行：

```bash
docker compose up -d
```

等待容器拉取并启动完成后，打开浏览器访问 `http://127.0.0.1:58080`，你就能看到熟悉的订阅转换可视化界面。在界面的 **“后端地址”** 一栏里，手动填入：

```text
http://127.0.0.1:25500/sub?
```

然后把你的原始订阅（支持多条订阅按回车换行拼接）、目标客户端（Clash / Surge / Quantumult X / Sing-box）和远程规则配置选好，点击生成，得到的就是一条完全指向你本机 `127.0.0.1:25500` 的转换链接。

> **小提示**：如果你的电脑本身正在开代理，Subconverter 容器在转换时需要去拉取 GitHub 上的远程规则模板（如 ACL4SSR）和境外机场订阅。如果遇到“拉取远程配置超时”，可以在 `docker-compose.yml` 的 `subconverter` 环境变量里临时加上本机代理地址（例如 Windows/macOS Docker Desktop 可用 `HTTP_PROXY=http://host.docker.internal:7897` 和 `HTTPS_PROXY=http://host.docker.internal:7897`，端口替换成你客户端的实际混合端口），转换拉取速度会瞬间起飞。

### 3. 进阶：把 Subconverter 部署在自有 VPS 上给手机远程用，千万别裸奔端口！

本地 `127.0.0.1` 的唯一局限在于：电脑关机后，你的 iPhone 或 iPad 在外面切 5G 网络时就没法刷新这条转换链接了。如果你手头正好有一台自己的海外轻量 VPS（哪怕 1 核 512M 内存都绰绰有余），可以把 Subconverter 部署在 VPS 上。

但**绝对不要**直接把 `-p 25500:25500` 暴露在 VPS 的公网上！公网端口扫描器每天都在扫 `25500`，不出三天你的 VPS 就会被别人抓去当免费公共后端，流量跑爆还是小事，万一有人拿你的后端去转换违规内容还会连累机器。

VPS 自建必须做好下面三道安全锁中的至少一道：

1. **最优雅方案：Tailscale / WireGuard 组内网**
   VPS 上依然只监听 `127.0.0.1:25500` 或 Tailscale 分配的 `100.x.y.z:25500` 内网 IP，防火墙完全封死公网 25500 端口。手机和电脑连上同一个 Tailscale 网络后，只有你自己的设备能调这个后端，外网根本搜不到。
2. **HTTPS 反向代理 + 隐藏长路径**
   如果手机端不方便常驻 Tailscale，可以用 Caddy 或 Nginx 做反代，绑定自己的域名开启 HTTPS，把转换入口藏在一个极长的随机路径下（例如 `https://sub.yourdomain.com/k9x2m7q4p8/sub`），并在反代配置里关闭访问日志（`access_log off;`），防止自己服务器硬盘上残留明文 Token。
   一个极简的 Caddyfile 参考写法如下：
   ```caddyfile
   sub.yourdomain.com {
       log {
           output discard
       }
       handle_path /k9x2m7q4p8/* {
           reverse_proxy 127.0.0.1:25500
       }
       respond 404
   }
   ```
   这样外人访问你的域名根路径或者默认 `/sub` 全都直接返回 `404`，只有知道你专属路径的设备才能调用。
3. **规则模板本地化（彻底告别 GitHub 超时）**
   把常用的 ACL4SSR 或自改 `.ini` 规则文件直接下载到 VPS 的 `/opt/subconverter/config/` 目录，通过 Docker Volume 挂载进容器里的 `/base/config/`，生成订阅时参数直接写 `config=config/my_rules.ini`，转换响应速度可以从 5 秒压缩到 200 毫秒以内。

---

## 四、安全姿势二（2026 最推荐）：完全免转换！用 Clash Verge Rev / Mihomo 原生 `proxy-providers` 合并多机场

看完上一章你可能会想：“我只是想把两家机场合并在一起用、顺便做个主备切换，既不想折腾 Docker，也不想专门买台 VPS，有没有更干脆的办法？”

有，而且这是 **2026 年在 Windows、macOS、Linux、Android（Clash Meta for Android）和 OpenWrt（OpenClash/Nikki）上最推荐的终极方案**——直接利用 Mihomo（原 Clash.Meta）内核原生内置的 **`proxy-providers`（外部代理集合）** 机制。

### 1. 为什么 `proxy-providers` 能彻底干掉 Subconverter？

以前大家用 Subconverter 合并两家机场，是因为老版 Clash 配置文件要求把所有节点死板地写死在同一个 `proxies:` 列表里，想合并不借助后端根本办不到。

而 Mihomo 内核的 `proxy-providers` 允许你在本地写一份极简的“骨架配置”，在骨架里分别填上 A 机场的原生订阅地址和 B 机场的原生订阅地址。每次启动或定时刷新时：

- **客户端直接分别联系 A 机场和 B 机场**，零中间商，Token 永远留在你自己的设备硬盘里；
- 两家机场各自更新各自的节点，互不干扰——A 机场换了新域名或新上了两条日本专线，B 机场挂了维护，都不会牵连另一边更新失败；
- 内核自动在本地内存里给两家节点打前缀、剔除垃圾信息节点、按地区正则表达式自动归类、再塞进 `fallback` 故障转移组；
- 原生支持 VLESS-Reality、Hysteria2、TUIC、AnyTLS 等全部新协议，完全不存在转换丢字段的问题。

### 2. 读懂 `proxy-providers` 的 7 个核心字段

在动手复制完整配置之前，花两分钟看懂下面这 7 个核心参数，以后你想加第三家机场、或者自定义过滤规则，自己随手就能改：

```yaml
proxy-providers:
  Main_Airport:
    type: http
    url: "https://你的主力机场原生Clash订阅链接"
    interval: 43200          # 每 12 小时自动后台更新一次节点列表（单位：秒）
    path: ./proxies/main.yaml # 本地缓存路径，防止断网重启时节点丢失
    proxy: DIRECT            # 拉取订阅时走直连（若订阅域名被墙可改成对应代理组名）
    header:
      User-Agent:
        - "clash-verge/v2.2.3" # 模拟主流客户端 UA，确保机场下发完整的 Mihomo 原生节点
    override:
      additional-prefix: "[主力] " # 核心防冲突参数：给该机场所有节点统一加前缀
      skip-cert-verify: false
    exclude-filter: "(?i)剩余|流量|到期|过期|重置|官网|套餐|群组|通知|测试|倍率:5|倍率:10"
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 240          # 每 4 分钟做一次轻量延迟检测
      timeout: 3000          # 超过 3 秒无响应判定超时
      lazy: true             # 极度重要！只有当策略组实际用到时才探活，省流量防风控
```

这几个参数里，有两个细节新手最容易忽略，但实战中决定成败：

- **`override.additional-prefix`**：两家机场几乎一定会撞名（比如大家都有 `香港 01`、`日本 01`、`新加坡 02`）。不加前缀，Mihomo 启动时会直接报节点重名错误。加上 `[主力] ` 和 `[备用] ` 之后，你在界面里一眼就能分清当前流量走的是哪家机场，排查问题极度清爽。
- **`exclude-filter`**：绝大多数机场会在订阅开头塞两条假节点，比如 `剩余流量：186.5 GB`、`套餐到期：2027-01-15`。如果不把它们过滤掉，它们就会混进测速组或故障转移组里捣乱。上面那条正则 `(?i)剩余|流量|到期|过期|重置|官网|套餐|群组|通知` 可以在拉取阶段直接把这些伪节点清洗干净。

### 3. 在 Clash Verge Rev 里怎么优雅地落地？

如果你在 Windows 或 macOS 上用的是 Clash Verge Rev（还没装好的朋友可以先参考我们写好的[Clash Verge Rev Windows 保姆级安装教程](/guide/clash-verge-rev-windows-tutorial-2026/)），落地 `proxy-providers` 非常简单，完全不用去改软件底层目录：

1. 打开 Clash Verge Rev，点击左侧菜单栏的 **“订阅（Profiles）”**；
2. 点击右上角的 **“新建（New）”**，类型选择 **“Local（本地配置）”**；
3. 名称填成 `双机场主备容灾`，点击保存；
4. 在新建好的这张配置卡片上右键，选择 **“编辑文件（Edit File）”**，把我们第六章准备好的完整双机场 YAML 粘贴进去，只改两条订阅 URL 即可保存；
5. 单击选中这张本地配置，右侧代理面板里就会自动拉取两家机场的所有节点，并按照主备容灾结构排列整齐。

之后你日常使用甚至不需要手动点“更新配置”——因为 `proxy-providers` 会按照 `interval: 43200`（12 小时）自己在后台静默拉取各家机场的最新节点列表；如果你刚在机场后台重置了订阅，或者想立刻刷新某家机场节点，在 Clash Verge Rev 的“代理”页面右上角展开“代理提供者（Proxy Providers）”面板，点一下对应机场旁边的刷新图标就行，连内核都不用重启。

搞定了“安全不泄露”的底座，接下来我们正式进入整篇文章最核心的实战部分：怎么选出性价比最高的主备套餐组合，并写出真正能做到“5 秒无感切备用、平时零消耗备用流量”的容灾配置。

---

## 五、双机场“主力 + 备用”零断网 Fallback 实战：架构设计与套餐搭配

在开始贴 YAML 代码之前，先把架构逻辑和钱花在刀刃上的套餐组合讲透。很多人的双机场方案之所以半途而废，要么是花钱买重了（两家都买高价月付，一个月白烧七八十块），要么是策略组写错了（把备用不限时套餐和主力混在同一个测速组里，结果一个月不到把备用流量全烧光了）。

### 1. 为什么“单机场重仓”永远不如“主力 + 不限时备用”？

哪怕一家机场平时表现再稳、用的是顶级 IEPL/IPLC 专线，在真实的国内网络环境下，依然存在三个无法靠单家供应商彻底消除的外部变量：

1. **国内中转入口例行维护或局部地区拔线**：专线机场的国内入口通常托管在广州、深圳、上海、北京等几个核心 IDC 机房。一旦某个机房遭遇合规排查、线路割接或者运营商局部 QoS 限速，这家机场的所有节点可能会同时出现高丢包甚至短暂失联 10～60 分钟。
2. **上游落地故障与晚高峰突发拥塞**：遇到重大节日、国际赛事或者特定敏感时期，单一上游的专线出口容易拥挤，此时哪怕延迟没断，带宽也会跌到连 1080P 视频或代码仓库都拉不动。
3. **面板被攻击或临时失联**：偶尔遇到 DDoS 攻击订阅域名，恰逢节点端口轮换，如果没有第二家独立线路顶着，你连上官网查公告或者换新订阅的梯子都没有。

解决办法不是花双倍预算去买两家一模一样的高价月付，而是**把鸡蛋放进两个不同结构、不同计费周期的篮子里**：一家负责扛 99% 的日常流量，另一家按量不限时常驻在备用池里，平时一滴流量不流，主力一抽风 5 秒内自动接管。

### 2. 2026 高性价比双机场“主力 + 备用”黄金组合

结合我们近期的长期实测和不同预算人群的真实用法，下面两套组合的性价比和容灾覆盖面最均衡：

#### 组合一：长期省心版（专线主力 + 大包不限时备用，最推荐）

- **主力机场（二选一，负责 99% 日常高强度访问）**：
  - **[光年梯](/jichang/guangnian/)**：轻中度办公/AI 用户直接上 **89 元限时年付小包**，或者流量需求大一点的选 **18 元基础档**，下单记得用优惠码 `GNT80` 享折上减；晚高峰专线延迟稳、原生订阅对 Mihomo 支持极佳。
  - **[极连云](/jichang/jilian-cloud/)**：偏爱长期年付一步到位的话，可以直接入 **96 元限时年付** 套餐（下单填优惠码 `JLY888`），日均不到三毛钱，流媒体和开发文档拉取非常顺滑。
- **备用机场（平时零消耗，关键时刻秒顶上）**：
  - 首选按量不限时套餐，比如 **[光年梯](/jichang/guangnian/)的 89 元 200G 不限时套餐**（如果你主力选了极连云，备用配光年梯不限时，正好实现完全异构的双厂商主备容灾！想横向对比更多不限时套餐，可以参考我们的[不限时按量计费机场选购指南](/pay-as-you-go-airport/)）。200G 流量不过期，放在备用池里只扛应急流量，正常能稳稳用上一两年，算下来备用成本几乎可以忽略不计。

#### 组合二：极致低预算版（主力年付/月付 + 低价月付兜底）

- 如果你暂时不想一次性掏八九十块买大包不限时流量，想先花十几块、几块钱把双机场容灾架构跑通，备用槽位完全可以接一家高性价比的低价月付机场当应急替补：
  - **快狸**（下单优惠码 `kl888`）
  - **速界**（下单优惠码 `sujie888`）
  - **边缘节点**（下单优惠码 `xk808`）
- 这种搭配特别适合学生党或者刚上手多机场容灾的新手：主力依然用光年梯（`GNT80`）或极连云（`JLY888`）保日常体验，副槽位花一杯奶茶钱挂一家低价月付兜底，就算遇到极端晚高峰或主力临时维护，照样稳稳在线不断联。

### 3. 核心架构解密：为什么必须用 `fallback` 嵌套 `url-test`？

Mihomo / Clash 提供了三种常见的自动策略组，很多人分不清它们在双机场场景下的本质区别，一旦选错，备用流量就会像漏水一样哗哗往下掉：

| 策略组类型 | 工作逻辑 | 放进双机场会发生什么？ | 适用定位 |
| :--- | :--- | :--- | :--- |
| **`url-test`（自动测速）** | 定时对组内所有节点测速，**谁延迟最低就切谁** | **千万别把主备混放这里！** 只要备用机场某个节点偶尔比主力低 5ms，你的 4K 视频和大文件下载就会立刻切去烧昂贵的不限时备用流量 | 仅用于**单家机场内部**自动挑最快的节点 |
| **`load-balance`（负载均衡）** | 按散列或轮询把请求分散到组内多个节点 | 同时消耗主备两家流量，而且不同网站会话出口 IP 来回横跳，极易触发 ChatGPT、银行和游戏账号风控 | 仅适合爬虫或大并发下载，**绝不适合日常上网与容灾** |
| **`fallback`（故障转移）** | **严格按书写顺序排队**！永远优先用排第 1 的组/节点；只有第 1 个完全不可用（超时或状态码异常）时，才切到第 2 个；第 1 个恢复后自动切回 | **主备容灾的唯一正解！** 顺位 1 放主力池，顺位 2 放备用池。只要主力活着，哪怕备用延迟再低，真实业务流量也 100% 走主力，备用零消耗 | **顶层主备自动容灾核心引擎** |

把这张表看懂，整套零断网架构的设计图就呼之欲出了——它是一个**两层嵌套的漏斗结构**：

1. **底层（各自择优）**：
   - `⚡ 主力自动池`（类型 `url-test`）：只包含 `[主力]` 机场的优质节点，内部自动选延迟最低、最稳的一条；
   - `🛟 备用应急池`（类型 `url-test`）：只包含 `[备用]` 机场的可用节点，平时处于待命状态。
2. **中层（核心容灾开关）**：
   - `🛡️ 主备自动容灾`（类型 `fallback`）：成员严格按顺序写成两项——第 1 位 `⚡ 主力自动池`，第 2 位 `🛟 备用应急池`。
3. **顶层（用户操作入口）**：
   - `🚀 节点选择`（类型 `select`）：默认选中 `🛡️ 主备自动容灾`，同时把 `⚡ 主力自动池`、`🛟 备用应急池` 以及手动节点列表放进去，方便你随时查看或临时手切。

这套嵌套结构最妙的地方在于双重保险：**如果主力机场只是某一条香港节点挂了**，`⚡ 主力自动池` 会在主力内部自动换一条活着的香港/新加坡节点，根本不用惊动备用机场；**只有当主力机场整片入口维护、全部节点集体超时时**，顶层的 `🛡️ 主备自动容灾` 才会瞬间把流量切到顺位 2 的 `🛟 备用应急池`。等主力机房维护结束恢复连通，下一次探活通过后，流量又会自动切回主力，全程你不需要碰一下鼠标。

---

## 六、手把手配置：Clash Verge Rev（Mihomo）与 Shadowrocket 双端无感 Fallback 完整方案

下面直接上可以直接跑的生产级配置，桌面端（Clash Verge Rev / Mihomo / OpenClash）和 iOS 移动端（Shadowrocket 小火箭）全覆盖。

### 1. Clash Verge Rev / Mihomo 完整双机场 Fallback YAML（直接复制改两行即用）

按照第四章的步骤，在 Clash Verge Rev 里新建一个名为 `双机场主备容灾` 的 Local 本地配置，右键“编辑文件”，把下面整段 YAML 完整粘贴进去。你**只需要修改 `proxy-providers` 里的两条 `url`**（分别换成你的主力机场和备用机场的原生 Clash 订阅链接），保存即可生效。

```yaml
# ============================================================
# 2026 双机场“主力 + 备用”零断网 Fallback 容灾配置（Mihomo 内核）
# 适用客户端：Clash Verge Rev / Clash Meta for Android / OpenClash(Meta)
# 使用方法：仅需替换下方 Main_Airport 和 Backup_Airport 的 url 字段
# ============================================================

mixed-port: 7897
allow-lan: false
bind-address: 127.0.0.1
mode: rule
log-level: info
ipv6: false
unified-delay: true
tcp-concurrent: true
find-process-mode: strict
global-client-fingerprint: chrome

# 开启本地配置持久化，重启客户端记住你手动选过的分组
profile:
  store-selected: true
  store-fake-ip: true

# 现代 DNS 防泄露与高速解析配置（Fake-IP 模式）
dns:
  enable: true
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "ntp.*.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  proxy-server-nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query

# ============================================================
# 一、双机场原生订阅拉取区（全程本地直连，零第三方转换泄露）
# ============================================================
proxy-providers:
  # 主力机场：推荐光年梯(GNT80) 或 极连云(JLY888) 原生 Clash 订阅
  Main_Airport:
    type: http
    url: "https://请替换为你的主力机场原生Clash订阅链接"
    interval: 43200
    path: ./proxies/main_airport.yaml
    proxy: DIRECT
    header:
      User-Agent:
        - "clash-verge/v2.2.3"
    override:
      additional-prefix: "[主力] "
    exclude-filter: "(?i)剩余|流量|到期|过期|重置|官网|套餐|群组|通知|测试|维护|倍率:5|倍率:10"
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 180
      timeout: 2500
      lazy: true
      expected-status: 204

  # 备用机场：推荐光年梯200G不限时套餐 或 快狸/速界/边缘节点低价月付
  Backup_Airport:
    type: http
    url: "https://请替换为你的备用机场原生Clash订阅链接"
    interval: 43200
    path: ./proxies/backup_airport.yaml
    proxy: DIRECT
    header:
      User-Agent:
        - "clash-verge/v2.2.3"
    override:
      additional-prefix: "[备用] "
    exclude-filter: "(?i)剩余|流量|到期|过期|重置|官网|套餐|群组|通知|测试|维护"
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300        # 备用池探活间隔拉长到 5 分钟
      timeout: 3000
      lazy: true           # 开启惰性探活，平时几乎零流量消耗
      expected-status: 204

# ============================================================
# 二、核心策略组：严格主备分级 + 5 秒无感 Fallback 容灾
# ============================================================
proxy-groups:
  # 1. 全局总入口（默认锁定主备自动容灾）
  - name: "🚀 节点选择"
    type: select
    proxies:
      - "🛡️ 主备自动容灾"
      - "⚡ 主力自动池"
      - "🛟 备用应急池"
      - "🖐️ 主力手选"
      - "🖐️ 备用手选"
      - DIRECT

  # 2. 核心故障转移引擎：顺位 1 主力，顺位 2 备用
  - name: "🛡️ 主备自动容灾"
    type: fallback
    url: https://www.gstatic.com/generate_204
    interval: 120
    timeout: 2500          # 单次探活超过 2.5 秒直接判超时
    max-failed-times: 2    # 连续失败 2 次（约 5 秒内）立刻无缝切备用
    lazy: true
    expected-status: 204
    proxies:
      - "⚡ 主力自动池"
      - "🛟 备用应急池"

  # 3. 主力机场内部自动择优（优先低延迟，防抖容差 50ms）
  - name: "⚡ 主力自动池"
    type: url-test
    use:
      - Main_Airport
    url: https://www.gstatic.com/generate_204
    interval: 180
    timeout: 2500
    tolerance: 50
    lazy: true
    expected-status: 204

  # 4. 备用机场内部自动择优（平时待命，不参与主力测速竞争）
  - name: "🛟 备用应急池"
    type: url-test
    use:
      - Backup_Airport
    url: https://www.gstatic.com/generate_204
    interval: 300
    timeout: 3000
    tolerance: 80
    lazy: true
    expected-status: 204

  # 5. AI 专属容灾分组（只挑日本/新加坡/美国节点，避开香港防止 ChatGPT/Claude 拒访）
  - name: "🤖 AI 专属容灾"
    type: fallback
    url: https://www.gstatic.com/generate_204
    interval: 180
    timeout: 3000
    max-failed-times: 2
    lazy: true
    proxies:
      - "🤖 主力 AI 节点"
      - "🤖 备用 AI 节点"
      - "🛡️ 主备自动容灾"

  - name: "🤖 主力 AI 节点"
    type: url-test
    use:
      - Main_Airport
    filter: "(?i)日本|JP|新加坡|SG|美国|US|台湾|TW"
    url: https://www.gstatic.com/generate_204
    interval: 240
    tolerance: 60
    lazy: true

  - name: "🤖 备用 AI 节点"
    type: url-test
    use:
      - Backup_Airport
    filter: "(?i)日本|JP|新加坡|SG|美国|US|台湾|TW"
    url: https://www.gstatic.com/generate_204
    interval: 300
    tolerance: 80
    lazy: true

  # 6. 手动调试与兜底分组
  - name: "🖐️ 主力手选"
    type: select
    use:
      - Main_Airport

  - name: "🖐️ 备用手选"
    type: select
    use:
      - Backup_Airport

  - name: "🐟 漏网之鱼"
    type: select
    proxies:
      - "🚀 节点选择"
      - DIRECT

# ============================================================
# 三、现代规则集（Mihomo 原生 MRS 二进制格式，加载快、内存极低）
# ============================================================
rule-providers:
  ai_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.mrs"
    path: ./ruleset/ai.mrs
    interval: 86400

  gfw_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gfw.mrs"
    path: ./ruleset/gfw.mrs
    interval: 86400

  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs"
    path: ./ruleset/cn.mrs
    interval: 86400

  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs"
    path: ./ruleset/cn_ip.mrs
    interval: 86400

  private_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/private.mrs"
    path: ./ruleset/private_ip.mrs
    interval: 86400

# ============================================================
# 四、分流规则路由表
# ============================================================
rules:
  - RULE-SET,private_ip,DIRECT,no-resolve
  - RULE-SET,ai_domain,🤖 AI 专属容灾
  - RULE-SET,gfw_domain,🚀 节点选择
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  - MATCH,🐟 漏网之鱼
```

#### 关键参数调校说明：为什么能做到“5 秒内无感切备用，且平时零偷跑”？

很多人看上面的配置可能会疑惑：“`interval: 120` 明明是 2 分钟探活一次，怎么做到 5 秒内切备用？”

这里藏着 Mihomo 内核 `fallback` 组的两个核心触发机制：

1. **短超时 + 低容错（`timeout: 2500` + `max-failed-times: 2`）**：一旦触发探活或者当前主链连接发生异常重测，单次探活最多等 2.5 秒；连续两次探活未返回 HTTP `204`（总耗时不超过 5 秒），内核立即判定 `⚡ 主力自动池` 离线，瞬间将所有新建连接切换到顺位 2 的 `🛟 备用应急池`。
2. **`lazy: true` 惰性探活 + `expected-status: 204` 精准验活**：
   - `lazy: true` 保证只有当你真正在上网、该策略组有流量经过时才在后台按周期探活；夜间电脑休眠或者不用代理时，对备用机场的请求次数为 **0**。
   - `expected-status: 204` 非常关键：有些机场节点过期或者欠费后，中转服务器并没有断 TCP，而是把所有请求劫持返回一个 `302` 跳转提示页或 `403` 报错页。如果不写 `expected-status: 204`，普通测速会误以为节点还“活着”导致死活不切备用；加上这行后，只要返回的不是 Google 的标准 `204 No Content`，哪怕延迟只有 20ms 也会被立刻判死并触发切换。

---

### 2. iOS Shadowrocket（小火箭）双机场主备 Fallback 实战配置

电脑端搞定了，手机端出门在外用 5G 同样不能断网。iOS 上用得最多的 **Shadowrocket（小火箭）** 原生支持同时订阅多家机场，并且自带完整的 `fallback`（故障转移）与正则筛选策略组，完全不需要经过任何在线订阅转换。

按下面 4 个步骤操作，5 分钟就能在 iPhone 上搭出和电脑端一模一样的双机场容灾：

#### 第 1 步：分别导入主力与备用两条原生订阅

1. 打开 Shadowrocket，点击首页右上角 `+` 号，类型选 **Subscribe（订阅）**；
2. 填入主力机场的原生订阅链接，**备注（Remarks）** 务必清晰写上 `主力`（例如 `主力-光年梯` 或 `主力-极连云`），点击保存；
3. 重复上述操作，再添加备用机场的原生订阅链接，**备注** 写上 `备用`（例如 `备用-不限时` 或 `备用-快狸`）。
4. 此时在首页节点列表里，你会看到两个折叠好的订阅分组，所有节点都已经本地拉取完毕。

#### 第 2 步：利用远程/本地配置文件添加双机场 Fallback 策略组

Shadowrocket 的核心分流和故障转移是通过底部的 **“配置（Config）”** 标签页实现的：

1. 点击底部导航栏的 **“配置”**；
2. 选中你当前正在使用的配置文件（如果是默认的 `default.conf`，建议先点它后面的 `i` 图标 -> “复制”一份命名为 `dual-fallback.conf`，免得改乱了不好还原）；
3. 点击 `dual-fallback.conf` -> 选择 **“编辑纯文本”**；
4. 滑动找到 `[Proxy Group]` 段落（如果没有就在 `[Rule]` 上面手动加上 `[Proxy Group]`），写入下面这几行策略组定义：

```ini
[Proxy Group]
# 1. 顶层总开关：默认选中主备自动容灾
Proxy = select, Auto-Fallback, Main-Auto, Backup-Auto, DIRECT

# 2. 核心故障转移组：严格按顺序，先走 Main-Auto，挂了 3 秒超时立刻切 Backup-Auto
Auto-Fallback = fallback, Main-Auto, Backup-Auto, url=http://www.gstatic.com/generate_204, interval=180, timeout=3

# 3. 主力机场内部自动测速（通过 policy-regex-filter 正则匹配主力机场节点）
# 注意：把下方“光年|极连”替换成你主力机场节点名字里独有的关键词，或用订阅备注筛选
Main-Auto = url-test, policy-regex-filter=(?i)(主力|光年|极连|IEPL), url=http://www.gstatic.com/generate_204, interval=180, tolerance=50, timeout=3

# 4. 备用机场内部自动测速（只匹配备用机场节点）
Backup-Auto = url-test, policy-regex-filter=(?i)(备用|不限时|快狸|速界|边缘), url=http://www.gstatic.com/generate_204, interval=300, tolerance=80, timeout=3

# 5. AI 专属主备容灾（剔除香港节点，只用日/美/新/台）
AI-Fallback = fallback, AI-Main, AI-Backup, url=http://www.gstatic.com/generate_204, interval=240, timeout=3
AI-Main = url-test, policy-regex-filter=(?i)(?=.*(主力|光年|极连))(?=.*(日本|JP|美国|US|新加坡|SG|台湾|TW)), url=http://www.gstatic.com/generate_204, interval=240, tolerance=60
AI-Backup = url-test, policy-regex-filter=(?i)(?=.*(备用|不限时|快狸|速界|边缘))(?=.*(日本|JP|美国|US|新加坡|SG|台湾|TW)), url=http://www.gstatic.com/generate_204, interval=300, tolerance=80
```

> **实操小技巧**：如果你主力机场和备用机场的节点名字里都没有带品牌名（比如两家都只叫 `香港 01`、`日本 02`），怎么让 Shadowrocket 精准区分哪批节点属于主力、哪批属于备用？非常简单：在 Shadowrocket 首页长按对应订阅分组标题 -> 编辑 -> 打开 **“使用备注作为前缀”**（或在订阅设置里开启前缀选项），这样主力订阅下所有节点会自动变成 `主力 香港 01`，备用订阅自动变成 `备用 香港 01`，上面的正则 `(?i)主力` 和 `(?i)备用` 就能 100% 精准命中！

#### 第 3 步：确认 `[Rule]` 规则指向 `Proxy` 和 `AI-Fallback`

在同一个配置文件的 `[Rule]` 区域里，确认国外代理规则和兜底规则指向的是上面新建的 `Proxy` 组，AI 域名指向 `AI-Fallback` 组，例如：

```ini
[Rule]
DOMAIN-SUFFIX,openai.com,AI-Fallback
DOMAIN-SUFFIX,chatgpt.com,AI-Fallback
DOMAIN-SUFFIX,anthropic.com,AI-Fallback
DOMAIN-SUFFIX,claude.ai,AI-Fallback
GEOIP,CN,DIRECT
FINAL,Proxy
```

#### 第 4 步：切换全局路由模式并启用配置

1. 点击右上角 **“保存”**，然后点击 `dual-fallback.conf` -> 选择 **“使用配置”**；
2. 回到 Shadowrocket 首页，把 **“全局路由”** 设置为 **“配置（Config）”**（千万别选“代理”全局模式，否则分流和策略组不生效）；
3. 打开顶部连接开关。此时你点击 `Proxy` 策略组点进去看，会发现它牢牢锁定在 `Auto-Fallback -> Main-Auto` 上；平时刷网页、看视频全走主力，备用机场流量纹丝不动；一旦在地铁或晚高峰主力入口抽风，小火箭会自动切进 `Backup-Auto` 顶住，完全不用切回 App 手动换节点。

---

## 七、实战演练与避坑清单：双机场容灾最容易踩的 6 个坑

配置写完、能连上网，不代表容灾机制真的生效了。强烈建议你在正式投入日常使用前，花 1 分钟做一个**真实故障演练**，再对照下面 6 个高频坑点自检一遍。

### 1. 怎么亲手验证你的 Fallback 真的能 5 秒切备用？

别等哪天开会断网了才发现备用组没配对。在 Clash Verge Rev 里做个零风险的断网模拟：

1. 打开 Clash Verge Rev 的 **“代理”** 页面，展开 `🛡️ 主备自动容灾`，确认当前亮绿灯选中项是 `⚡ 主力自动池`；
2. 点击顶部菜单里的 **“连接（Connections）”**，随便打开一个国外网页（比如 GitHub），观察当前连接的节点链条，应该显示 `🛡️ 主备自动容灾 -> ⚡ 主力自动池 -> [主力] xxx`；
3. 现在故意制造一次“主力全挂”：在本地配置文件的 `Main_Airport` 里，临时把 `url` 改错或者把主力组里加一条 `filter: "不存在的节点名"` 模拟主力无可用节点（或者在测试环境断开主力节点），重载配置或手动点一下 `🛡️ 主备自动容灾` 的测速图标；
4. 观察右侧状态，不到 3～5 秒，`🛡️ 主备自动容灾` 的当前生效项会自动跳到 `🛟 备用应急池`，刷新 GitHub 页面秒开，连接列表里显示 `[备用] xxx`。
5. 演练通过后，把刚才测试改动的配置还原保存，你会看到下一次探活后它又乖乖切回了 `[主力]`。亲手验证过一次，以后遇到主力波动心里才真有底。

### 2. 双机场主备容灾最容易踩的 6 个坑

| 坑点编号 | 常见错误操作 | 导致的惨痛后果 | 正确解法 |
| :--- | :--- | :--- | :--- |
| **坑 1** | 把主力和备用节点全塞进同一个 `url-test` 组 | 备用不限时流量在不知不觉中被高频偷跑，一觉醒来少了几十 GB | 必须用 `fallback` 严格排顺位：`主力池` 在前、`备用池` 在后 |
| **坑 2** | 把 `health-check.interval` 设成 `10` 秒并关闭 `lazy` | 24 小时高频向两三百个节点发请求，手机发烫掉电、触发机场防扫描风控封号，还白耗备用流量 | `interval` 设为 `180～300` 秒，务必开启 `lazy: true` 惰性探活 |
| **坑 3** | 不加节点前缀直接合并两家机场 | 两家机场都有 `香港 01`、`日本 01`，导致 Mihomo 报重名错误无法启动或节点互相覆盖 | 在 `proxy-providers` 里用 `override.additional-prefix` 强制加上 `[主力] ` 与 `[备用] ` |
| **坑 4** | 不清洗订阅里的信息提示伪节点 | `剩余流量：150G`、`官网地址` 混进测速/容灾组，拉高误判率甚至被选为出口导致断网 | 用 `exclude-filter` 正则一键剔除 `剩余\|流量\|到期\|官网\|群组\|通知` |
| **坑 5** | 强风控账号跟着全局主备频繁横跳 IP | ChatGPT、Claude、PayPal、海外券商短时间内在港/日/美多国 IP 间反复切换，触发二次验证或封号 | 给 AI 和金融业务建独立的 `🤖 AI 专属容灾` 分组，限定在相同国家/地区（如只限日本或美国）内主备切换，平时尽量稳在主力固定区域 |
| **坑 6** | 主力机场订阅域名被污染导致配置更新死锁 | `proxy-providers` 默认直连拉取订阅，域名被墙后拉不到新节点，客户端一直报更新失败 | 优先使用机场提供的国内直连防失联订阅域名；如果确实需要走代理更新，把该 provider 的 `proxy: DIRECT` 改成 `proxy: "🛟 备用应急池"`（用备用通道去救活主力订阅！） |

注意看**坑 6 的高阶技巧**：当你拥有双机场之后，不仅上网流量可以互为备份，连**订阅更新通道**都能互相救活！平时两家机场都设 `proxy: DIRECT` 直连拉取；哪天万一主力机场的国内订阅域名临时被拦截，你直接把 `Main_Airport` 的 `proxy` 临时改成 `"🛟 备用应急池"` 点一下刷新，瞬间就能借备用的梯子把主力的新节点拉回来。

---

## 总结：2026 订阅管理与高可用代理的三条铁律

折腾代理工具到最后，拼的从来不是谁的规则写了五千行，而是**安全、省心、关键时刻不断链**。把今天整篇文章浓缩成三条可以直接照抄执行的铁律：

1. **能原生直连就不转换，非要转换就本地 Docker 自建**：把带明文 Token 的机场订阅粘贴进野站在线转换，等于把家门钥匙复印给陌生人。优先选原生支持 Clash/Mihomo、Shadowrocket、Sing-box 的靠谱机场；真有老订阅转换需求，3 分钟在 `127.0.0.1:25500` 起一个 Docker 容器自己转。
2. **用 Mihomo `proxy-providers` 替代传统静态合并**：彻底告别中间商和老旧转换后端的协议残缺，本地直连多机场、自动加前缀、自动洗垃圾节点，新协议 100% 原生满血支持。
3. **“主力专线 + 不限时备用” + `fallback` 嵌套 `url-test`**：主力选[光年梯](/jichang/guangnian/)（89 元限时年付小包或 18 元基础档，优惠码 `GNT80`）或[极连云](/jichang/jilian-cloud/)（96 元限时年付，优惠码 `JLY888`）扛日常流量，备用配光年梯 89 元 200G 不限时套餐（或快狸 `kl888` / 速界 `sujie888` / 边缘节点 `xk808` 低价月付兜底），严守 `fallback` 顺位与 `lazy: true` 惰性探活。

照着上面的配置花十分钟搭好这套架构，未来一整年无论晚高峰怎么拥挤、单家机房怎么维护，你的浏览器、终端和 AI 工具都能稳稳在线，彻底告别“临时到处找梯子救火”的狼狈。
