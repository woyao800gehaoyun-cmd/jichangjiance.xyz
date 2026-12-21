# Bing 抓取与索引状态记录（jichangjiance.xyz）

> 重要原则（遵循 Bing Webmaster Guidelines）：
> 1. IndexNow 提交返回 HTTP 200 / 202 **仅代表接收通知，不代表页面已经被 Bing 收录**。
> 2. Sitemap 存在且无报错 **不代表页面已经获得排名或流量**。
> 3. 本站不做任何排名与流量承诺，持续通过 Bing Webmaster Tools（URL Inspection、Sitemaps、IndexNow、Crawl Control）追踪真实索引进展。

## 上线前 Bing Webmaster Tools 接入步骤

1. 登录 [Bing Webmaster Tools](https://www.bing.com/webmasters/)，添加站点 `https://jichangjiance.xyz/`。
2. 将 Bing 提供的验证码替换到两处：
   - `public/BingSiteAuth.xml` 中的 `REPLACE_WITH_YOUR_BING_VERIFICATION_CODE`
   - `src/data/site.ts` 中的 `bingVerifyCode`
3. 重新执行 `npm run build` 并将 `dist/` 部署到线上域名。
4. 在 Bing Webmaster Tools 中提交 Sitemap：`https://jichangjiance.xyz/sitemap-index.xml`。
5. 确认 `https://jichangjiance.xyz/7f4a9c2e8b1d4065a3e9f0c2d8b41a7e.txt` 可公网访问后，运行 `npm run indexnow` 推送全站 URL。

## 抓取与索引状态日志

| 时间 (UTC) | 操作类型 | 涉及范围 | 返回状态 | 备注（需在 BWT 复核真实收录状态） |
| --- | --- | --- | --- | --- |
| 2026-12-21T08:55:00Z | 初始化基建 | Sitemap / Robots / IndexNow Key / BingSiteAuth | 本地就绪 | 待域名部署后完成 BWT 验证与首次 Sitemap 提交 |

| 2026-12-21T10:00:30.913Z | IndexNow 批量提交 | 50 URLs | HTTP 202 | 提交成功仅代表接口接收，不代表 Bing 已收录，需在 Bing Webmaster Tools 持续复核 |