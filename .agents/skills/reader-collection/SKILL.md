---
name: reader-collection
description: 犬笠工作室公开正文中显式收集设定集的统一维护流程。
---
# 阅读器设定集收集
- 唯一实现：`public/js/reader-collect-{core,account,ui}.js`、`public/css/reader-collect.css`、`src/components/ReaderPipeline.astro`；不复制阅读器页。
- 正文从作者批准公开的 R2 JSON 加载，`src/data/books.ts` 的 readerSource 指定地址。无地址继续只显示封面。第一季目前尚无正文地址。
- 作者标注收集位置：在 `src/data/reader-collections.json` 对应季中填写 sourceVersion（必须与正文 JSON 完全相同）、collectibles:[{entryId,chapterId,paragraphIndex,start,end,expectedText}]，偏移为 JS UTF-16 的零起始区间，end 不包含末字符。每次正文更新须重新校验。只登记作者批准公开的、真实设定集 ID；不能靠全文搜关键词、猜测首次出现，也不能把私有正文/未来剧透推入前端。全部核验完成且账号接口已部署测试后才能 enabled:true。
- 目标 30，不因已发布词条不足而降低；重复点击不会计数。首次收集原版完整卡片（游客才提示登录），后续仅一行当前/总数与还差数量，1.9s 自退；轻弹簧入场与淡出，减少动效静止；金光固定词语两端、已收集不闪。合书/翻页立即撤提示，点击不误翻页。
- 游客本机独立存储；真实账号只使用经过服务端 Bearer 验证的 UID，GET 拉取，POST Redis SADD 幂等合并，拒绝未开放名单。账号收藏页显示同一 store 进度，徽章授予/活动资格须独立服务端校验，不由客户端收集数量发奖。账号同步接口部署不可用时不得宣称同步成功。实验命名空间永远不并入正式。
- 上线前执行 `node scripts/test-reader-collection.mjs`、`npm run build`；实机 iOS/Android 首次、重复、第二次、翻页、合书、登录账号切换、离线与服务端确认；缺正式数据时不得伪造收集。实验页验收后从公开路径移除，Git 历史保留。

- 阅读位置跨设备同步是独立功能，本次仅实现收藏集合同步，尚须生产端真实账号联调，不能把阅读位置同步写成已完成。
