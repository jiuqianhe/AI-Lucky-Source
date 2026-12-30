# AI 适配器

浏览器默认走 chat-service.js 的 LuckyChat.send(request, onStage)。它在本地产生确定性模拟回复，并回调三个加载阶段。替换前端调用为 LuckyChat.sendRemote(request) 可走同源 POST /api/chat。

## 请求

~~~json
{
  "message": "推荐人气新品",
  "retry": false,
  "history": [{ "role": "user", "content": "我想喝冰的" }],
  "context": {
    "cart": [{ "id": "banana", "selections": [1, 0, 2, 0, 0], "qty": 1, "key": 3 }],
    "mode": "pickup",
    "store": 0,
    "lastRecommendations": [],
    "lastOrder": null
  }
}
~~~

message 最多 160 字。history 最多 12 条，role 为 user 或 assistant。selections 与 data.js 中对应商品的规格分组顺序一致，数组值为该组的选项下标。qty 范围为 1–20。金额统一使用分。购物车 key 供本次会话识别购物车行。

## 成功响应

~~~json
{
  "message": "给你推荐一杯香蕉可可奶。",
  "products": [{ "id": "banana", "selections": [1, 0, 2, 0, 0], "qty": 1 }],
  "actions": [],
  "offers": true,
  "suggestions": ["再要一杯清新的"]
}
~~~

| actions[].type | 可选负载与用途 |
| --- | --- |
| add_items | items 为饮品规格数组 |
| set_quantities | items 为数量调整后的购物车行，已有行携带 key |
| show_cart | 返回当前模拟购物车 |
| show_offers | 显示优惠信息入口 |
| checkout | 打开当前篮子的订单确认 |

模型返回的金额不参与结算。将未来的模型回复接入前，请在私有服务端适配器中校验商品是否存在、规格是否可用、数量范围、动作白名单及同一请求重放规则。现在提供的路由仅做通用请求和返回结构校验。支付始终由用户在原型里手动触发。

## 错误与启用

错误体形如 {"error":{"code":"DEMO_ONLY","message":"此项目默认使用本地模拟对话。"}}。代理关闭时返回 503，参数错误返回 400 / 413 / 415，上游失败或结构错误返回 502。客户端保留失败气泡，重试只重跑该轮，不重复发送用户消息。

部署默认保持 AI_PROXY_ENABLED=0。未来接入时，先在外部服务实现此页协议，再在 Vercel 项目环境变量中写入私有 HTTPS 地址与令牌，接好身份验证和请求限额后启用代理。环境变量只在服务端读取。不要往静态目录、HTML、本地源文件或 Git 提交中放令牌。
