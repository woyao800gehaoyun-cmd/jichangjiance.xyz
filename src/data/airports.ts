export interface PlanItem {
  name: string;
  price: string;
  traffic: string;
  cycle: string;
  highlight?: boolean;
  note?: string;
}

export interface AirportItem {
  rank: number;
  slug: string;
  name: string;
  shortName: string;
  enName: string;
  affiliateUrl: string;
  promoCode: string;
  promoNote: string;
  monthlyStartPrice: number;
  monthlyStartTraffic: string;
  annualStartPrice?: number;
  annualStartTraffic?: string;
  paygPrice?: number;
  paygTraffic?: string;
  featuredPick: string;
  tagline: string;
  rankingReason: string;
  scores: {
    stability: number;
    lineQuality: number;
    peakSpeed: number;
    supportSpeed: number;
    value: number;
    overall: number;
  };
  pros: string[];
  cons: string[];
  bestFor: string[];
  plans: PlanItem[];
}

export const AIRPORTS: AirportItem[] = [
  {
    rank: 1,
    slug: 'guangnian',
    name: '光年梯机场',
    shortName: '光年梯',
    enName: 'GuangNianTi',
    affiliateUrl: 'https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu',
    promoCode: 'GNT80',
    promoNote: '结算页面输入优惠码 GNT80 可享折扣（具体适用档位与折扣比例以官网结算页为准）',
    monthlyStartPrice: 18,
    monthlyStartTraffic: '120G/月',
    annualStartPrice: 89,
    annualStartTraffic: '50G/月（年付）',
    paygPrice: 89,
    paygTraffic: '200G 不限时',
    featuredPick: '主推：限时年付小包（89元/年，每月50G）& 不限时套餐（89元/200G用完为止）',
    tagline: '综合第一：晚高峰稳如老狗、线路冗余足、客服工单响应极快，年付小包与不限时流量包双王牌',
    rankingReason:
      '排第一绝对不是因为最便宜，而是把“晚高峰不掉链子、专线延迟稳、4K与AI响应快、遇到问题找客服能秒回并真解决”这四件事同时做到最均衡。再加上 89 元限时年付小包和 89 元 200G 不限时套餐两个极其贴合普通消费者的拳头档位，无论主力还是备用都很省心。',
    scores: {
      stability: 9.7,
      lineQuality: 9.6,
      peakSpeed: 9.5,
      supportSpeed: 9.8,
      value: 9.6,
      overall: 9.6,
    },
    pros: [
      '晚高峰（20:00-23:30）表现极稳，很少出现断流、大面积超时或剧烈波动',
      '线路质量扎实，多入口冗余切换顺滑，日常刷 YouTube 4K、用 ChatGPT/Claude 响应干脆',
      '客服处理速度在五家里最省心，工单回复快、能直接定位节点与账单问题不敷衍',
      '套餐设计非常懂用户：主推 89元/年（每月50G）限时年付小包，以及 89元/200G 不限时套餐（用完为止），月付基础档 18元/120G 也很抗打',
    ],
    cons: [
      '月付基础档 18 元起步，比 15 元档位的快狸、速界略贵 3 元（但换来的是明显更高的稳定性与多 70G 流量）',
      '热门高性价比活动包（如限时年付小包、不限时包）偶有库存或规则调整，下手前需在结算页核对优惠码 GNT80 是否适用',
    ],
    bestFor: [
      '最看重晚高峰稳定、不想隔三差五切节点折腾的主力用户',
      '想花不到 90 块一年省心用 ChatGPT、查资料、轻度看视频的用户（首选 89 元限时年付小包）',
      '每月用量不固定、需要一条高可靠备用线路的用户（首选 89 元 200G 不限时套餐）',
      '新手小白或怕出问题没人理的用户（客服响应速度快、排查友好）',
    ],
    plans: [
      {
        name: '限时年付小包（主推）',
        price: '¥89 / 年',
        traffic: '每月 50G 流量',
        cycle: '年付（折合约 ¥7.4/月）',
        highlight: true,
        note: '轻量主力与学生/办公党首推',
      },
      {
        name: '不限时套餐（主推）',
        price: '¥89 / 一次性',
        traffic: '200G 总流量（用完为止）',
        cycle: '不限时不过期',
        highlight: true,
        note: '出差备用、用量波动人群首推',
      },
      {
        name: '基础套餐',
        price: '¥18 / 月',
        traffic: '120G / 月',
        cycle: '月付（打折前）',
        note: '月付试水首选，可叠优惠码 GNT80 核验',
      },
      {
        name: '晋级版',
        price: '¥34 / 月',
        traffic: '220G / 月',
        cycle: '月付（打折前）',
        note: '日常追剧与高频办公',
      },
      {
        name: '专业版',
        price: '¥68 / 月',
        traffic: '450G / 月',
        cycle: '月付（打折前）',
        note: '4K 重度流媒体与多设备家庭',
      },
      {
        name: '至尊版',
        price: '¥130 / 月',
        traffic: '大流量月包（以官网最新标示为准，参考 900G/月）',
        cycle: '月付（打折前）',
        note: '工作室或重度下载/同步需求',
      },
    ],
  },
  {
    rank: 2,
    slug: 'jilian-cloud',
    name: '极连云机场',
    shortName: '极连云',
    enName: 'JiLian Cloud',
    affiliateUrl: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW',
    promoCode: 'JLY888',
    promoNote: '结算页面输入优惠码 JLY888 可享折扣（具体折扣力度以官网结算页显示为准）',
    monthlyStartPrice: 18,
    monthlyStartTraffic: '100G/月',
    annualStartPrice: 96,
    annualStartTraffic: '60G/月（年付）',
    paygPrice: 399,
    paygTraffic: '600G 不限时',
    featuredPick: '首推：限时年付套餐（96元/年，每月60G流量）',
    tagline: '综合第二：线路扎实、晚高峰抗压与流媒体/AI解锁俱佳、客服处理利落，96元/年每月60G极香',
    rankingReason:
      '排第二同样赢在硬实力而非单纯卷低价：线路架构稳、港日新美常用地区晚高峰速度扎实、流媒体和 AI 解锁维护勤快，而且客服工单处理速度紧咬第一名光年梯。首推的 96 元限时年付套餐每月给到 60G，折合每月仅 8 元，比光年梯年付小包多 10G 月流量；之所以屈居第二，主要是在低门槛不限时流量包灵活性（光年梯 89 元即可入手 200G，极连云不限时为 399 元 600G）以及极端晚高峰细微波动控制上略逊光年梯半分。',
    scores: {
      stability: 9.5,
      lineQuality: 9.4,
      peakSpeed: 9.4,
      supportSpeed: 9.5,
      value: 9.4,
      overall: 9.4,
    },
    pros: [
      '稳定性非常靠前，日常办公、远程会议、AI 对话与晚高峰 4K 播放都很流畅',
      '线路分布与入口调度成熟，节点维护公告及时，很少“悄无声息挂一片”',
      '客服处理速度快、沟通态度务实，新手订阅导入或支付异常能迅速响应',
      '首推限时年付套餐 96元/年（每月60G），折合 8 元/月兼顾高稳线路与实用流量；月付档位从 100G 到 1T 全覆盖',
    ],
    cons: [
      '不限时套餐为 399 元 600G，单次投入门槛高于光年梯的 89 元 200G，不适合只想几十块买个备用包的人',
      '月付基础档 18 元 100G 比光年梯同价位少 20G（但年付 96 元档每月反超 10G）',
    ],
    bestFor: [
      '打算一步到位买高性价比年付、每月 60G 刚好够用的办公与学习人群（首推 96 元限时年付套餐）',
      '需要稳定线路长期使用 ChatGPT、Claude、Netflix、YouTube 的主力用户',
      '重度流量用户（旗舰 500G / 尊享 1T 档位齐全）或大额不限时需求（399 元 600G）',
    ],
    plans: [
      {
        name: '限时年付套餐（首推）',
        price: '¥96 / 年',
        traffic: '每月 60G 流量',
        cycle: '年付（折合约 ¥8.0/月）',
        highlight: true,
        note: '全站最值得入手的百元内年付高稳方案之一',
      },
      {
        name: '基础套餐',
        price: '¥18 / 月',
        traffic: '100G / 月',
        cycle: '月付（打折前）',
        note: '适合先月付体验线路和晚高峰速度',
      },
      {
        name: '进阶套餐',
        price: '¥32 / 月',
        traffic: '200G / 月',
        cycle: '月付（打折前）',
        note: '日常刷剧与多终端主力',
      },
      {
        name: '旗舰套餐',
        price: '¥60 / 月',
        traffic: '500G / 月',
        cycle: '月付（打折前）',
        note: '4K 高码率视频与重度用户',
      },
      {
        name: '尊享套餐',
        price: '¥122 / 月',
        traffic: '1T / 月',
        cycle: '月付（打折前）',
        note: '大流量团队/家庭共享',
      },
      {
        name: '不限时套餐',
        price: '¥399 / 一次性',
        traffic: '600G 总流量（用完为止）',
        cycle: '不限时不过期',
        note: '适合长期大流量储备，不按月清零',
      },
    ],
  },
  {
    rank: 3,
    slug: 'kuaili',
    name: '快狸机场',
    shortName: '快狸',
    enName: 'KuaiLi',
    affiliateUrl: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY',
    promoCode: 'kl888',
    promoNote: '结算页面输入优惠码 kl888 可享折扣（具体适用套餐以官网结算页为准）',
    monthlyStartPrice: 15,
    monthlyStartTraffic: '50G/月',
    featuredPick: '推荐：基础套餐（15元/月50G试水）或 灵狸套餐（35元/月250G）',
    tagline: '综合第三：15元低门槛月付起跳、五档流量梯度清晰，适合轻度试水与按月灵活升级',
    rankingReason:
      '快狸排在第三，优势在于入门门槛低（打折前 15 元/月 50G 就能上车）以及从 50G、100G、250G、500G 到 1T 的五档阶梯非常清晰，日常使用体验中规中矩。但它没有光年梯和极连云那种极具杀伤力的百元内年付小包或低门槛不限时包，且在晚高峰重负载抗压和客服响应节奏上，相比前两名还有一定差距。',
    scores: {
      stability: 8.7,
      lineQuality: 8.6,
      peakSpeed: 8.7,
      supportSpeed: 8.5,
      value: 8.8,
      overall: 8.7,
    },
    pros: [
      '15 元月付起步，想花最少钱按月试水门槛低',
      '套餐梯度命名清晰（基础/小狸/灵狸/夜狸/天狸），覆盖 50G 到 1T 全区间',
      '中档灵狸（35元 250G）在月付大中流量区间单价表现不错',
    ],
    cons: [
      '缺少类似光年梯 89 元不限时或百元内年付小包这类超省心长周期轻量档位',
      '晚高峰个别热门地区节点波动比前两名更明显，偶尔需要手动切一下备用节点',
      '大流量高档位（夜狸 95元/500G、天狸 180元/1T）相比极连云同流量档位价格偏高',
    ],
    bestFor: [
      '只想先花 15 元左右按月试水、不打算一次付一年的新手用户',
      '每月用量在 100G-250G 左右、偏好按月灵活续费的用户',
    ],
    plans: [
      {
        name: '基础套餐',
        price: '¥15 / 月',
        traffic: '50G / 月',
        cycle: '月付（打折前）',
        highlight: true,
        note: '低门槛入门试水',
      },
      {
        name: '小狸套餐',
        price: '¥22 / 月',
        traffic: '100G / 月',
        cycle: '月付（打折前）',
        note: '日常网页浏览与轻度视频',
      },
      {
        name: '灵狸套餐',
        price: '¥35 / 月',
        traffic: '250G / 月',
        cycle: '月付（打折前）',
        highlight: true,
        note: '快狸月付性价比甜点档',
      },
      {
        name: '夜狸套餐',
        price: '¥95 / 月',
        traffic: '500G / 月',
        cycle: '月付（打折前）',
        note: '重度流媒体用户',
      },
      {
        name: '天狸套餐',
        price: '¥180 / 月',
        traffic: '1T / 月',
        cycle: '月付（打折前）',
        note: '超大流量需求',
      },
    ],
  },
  {
    rank: 4,
    slug: 'sujie',
    name: '速界机场',
    shortName: '速界',
    enName: 'SuJie / SpeedWorld',
    affiliateUrl: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w',
    promoCode: 'sujie888',
    promoNote: '结算页面输入优惠码 sujie888 可享折扣（具体适用套餐以官网结算页为准）',
    monthlyStartPrice: 15,
    monthlyStartTraffic: '50G/月',
    featuredPick: '推荐：基础套餐（15元/月50G）或 极速版（25元/月130G）',
    tagline: '综合第四：15元月付起步、中档130G/260G流量够用，适合作为低成本备用或月付备选',
    rankingReason:
      '速界排在第四，同样具备 15 元月付起步的优势，极速版（25元 130G）和超速版（50元 260G）的流量配置也很直观。但横向对比下来，同价位段它的每 GB 成本与高档位定价（光速版 99元 550G、跃迁版 200元 1T）竞争力弱于前三名，同时晚高峰速度一致性与工单处理效率不及光年梯、极连云，因此放在第四位更客观。',
    scores: {
      stability: 8.4,
      lineQuality: 8.3,
      peakSpeed: 8.5,
      supportSpeed: 8.2,
      value: 8.4,
      overall: 8.4,
    },
    pros: [
      '基础套餐 15 元/月 50G，初次尝试经济压力小',
      '极速版 25 元给到 130G，比常见 100G 档多出 30G 缓冲空间',
      '常规白天及非高峰时段速度表现尚可，适合作为第二条备用订阅',
    ],
    cons: [
      '中高端大流量套餐价格偏高（50元 260G、99元 550G、200元 1T），不如极连云和光年梯划算',
      '晚高峰高峰期部分节点负载偏高，稳定度与客服响应速度弱于前二',
    ],
    bestFor: [
      '预算 15-25 元/月、想多备一家机场防止单一线路故障的用户',
      '日常白天使用为主、晚高峰重度 4K 需求不高的用户',
    ],
    plans: [
      {
        name: '基础套餐',
        price: '¥15 / 月',
        traffic: '50G / 月',
        cycle: '月付（打折前）',
        highlight: true,
        note: '15元低门槛试用档',
      },
      {
        name: '极速版',
        price: '¥25 / 月',
        traffic: '130G / 月',
        cycle: '月付（打折前）',
        highlight: true,
        note: '日常主力适中档位',
      },
      {
        name: '超速版',
        price: '¥50 / 月',
        traffic: '260G / 月',
        cycle: '月付（打折前）',
        note: '中重度月付用户',
      },
      {
        name: '光速版',
        price: '¥99 / 月',
        traffic: '550G / 月',
        cycle: '月付（打折前）',
        note: '大流量月付',
      },
      {
        name: '跃迁版',
        price: '¥200 / 月',
        traffic: '1T / 月',
        cycle: '月付（打折前）',
        note: '重度大流量档位',
      },
    ],
  },
  {
    rank: 5,
    slug: 'edgenova',
    name: '边缘节点机场',
    shortName: '边缘节点',
    enName: 'EdgeNova',
    affiliateUrl: 'https://wep.edgenovaaff.com/#/?code=usOeYuIj',
    promoCode: 'xk808',
    promoNote: '结算页面输入优惠码 xk808 可享折扣（具体适用套餐以官网结算页为准）',
    monthlyStartPrice: 25,
    monthlyStartTraffic: '100G/月',
    featuredPick: '基础套餐：25元/月 100G流量（配合优惠码 xk808 核验折扣）',
    tagline: '综合第五：地区覆盖面广，但25元月付入门门槛最高，更适合进阶用户补充备用',
    rankingReason:
      '边缘节点（EdgeNova）排在第五，并不是说它不能用，而是站在普通消费者掏钱的角度，它打折前基础套餐就要 25 元/月 100G——同样的预算在光年梯（18元 120G）或极连云（18元 100G）不仅更便宜，还能拿到更稳的晚高峰表现和更快的客服支持。边缘节点更适合看重其特定地区节点补充、预算相对宽裕的进阶用户。',
    scores: {
      stability: 8.2,
      lineQuality: 8.3,
      peakSpeed: 8.2,
      supportSpeed: 8.0,
      value: 7.9,
      overall: 8.1,
    },
    pros: [
      '基础套餐直接 100G 起步，省去小流量不够用的烦恼',
      '多地区节点覆盖较全，适合有特定冷门或欧洲地区切换需求的用户',
      '支持优惠码 xk808，下单前可叠加核验折后价',
    ],
    cons: [
      '打折前月付入门价 25 元在五家中最高，对新手试水不够友好',
      '横向对比同价位，单位流量价格、晚高峰一致性与售后响应均不如排名靠前的光年梯和极连云',
    ],
    bestFor: [
      '已经有一家主力机场（如光年梯/极连云），想再添一家不同上游线路做容灾备份的用户',
      '对特定地区节点有补充需求、不介意 25 元起步价的进阶用户',
    ],
    plans: [
      {
        name: '基础套餐',
        price: '¥25 / 月',
        traffic: '100G / 月',
        cycle: '月付（打折前）',
        highlight: true,
        note: '标准入门档，下单可试填优惠码 xk808',
      },
    ],
  },
];

export function getAirportBySlug(slug: string): AirportItem | undefined {
  return AIRPORTS.find((a) => a.slug === slug);
}
