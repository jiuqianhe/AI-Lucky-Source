# AI Lucky 移动端交互原型

这是以 AI Lucky 为研究对象的课程用 Web 原型。打开即进入助手首页。饮品及交易数据用于演示，可体验推荐、规格、加购、订单和模拟支付。

## 打开原型

- 解压后双击 index.html，即可在 Chrome、Edge 或 Safari 打开。源码版图像位于 assets/，请保留项目结构。
- 单文件 HTML 已内嵌 CSS、JavaScript 和所有图片，可单独使用。打开地址后加上 ?components=1 可查看组件预览。
- 桌面以 390 × 844 为基准居中，手机随实际视口调整。本地双击可体验文字和示例语音。真实麦克风权限由浏览器决定，受文件来源和浏览器策略影响，可在 localhost 或 HTTPS 下测试。

## 推荐的演示路径

1. 首页点击「推荐人气新品」，或点底部键盘，在搜索页关闭「问 Lucky」体验普通搜索，再打开进入对话。
2. 找到「香蕉可可奶」，点规格编辑，选大杯、热并加一杯。确认金额后加入购物车。
3. 在对话卡片改数量、改规格或选择外送。点击「去下单」，核对门店/模拟地址、优惠及应付金额。
4. 在订单中切换支付方式，可用余额不足的选项查看禁用态。选择支付宝 AI 付后可体验勾选授权的演示。
5. 点击支付，体验失败、重试和成功。订单信息保留在回复区。
6. 可以试「一共五杯咖啡，三冷两热」「不喜欢橙子，还有别的推荐吗」「再要一杯清新的」。输入「测试失败」可演示生成失败和重试。长按语音按钮体验波形与上滑取消，松开后可选示例话术发送。

## 项目结构

| 文件 | 用途 |
| --- | --- |
| index.html / styles.css | 移动端入口、响应式布局和组件样式 |
| assets/ / assets.js | 本地图片与别名 |
| data.js | 演示目录、规格、金额、门店地址和渠道 |
| app.js | 界面、共享交互状态和模拟订单 |
| chat-service.js | 本地回复和远程适配器入口 |
| api/chat.mjs / .env.example | 默认关闭的 Vercel 服务端代理示例 |
| docs/ | 研究、素材、接口和验证记录 |

## GitHub 和 Vercel

将项目 ZIP 解压，把其中包含 index.html 和 api/ 的同一层内容放到 GitHub 仓库根目录，保留 .gitignore、.env.example 与 vercel.json。Vercel 导入该仓库，Framework Preset 选择 Other。项目无构建命令和安装依赖，输出目录使用根目录（默认）。部署后打开首页和组件预览，按上面的路径走一遍。

静态模式无需任何环境变量。未来可按 [API 说明](docs/API.md) 接入私有服务端适配器。Vercel 相关行为见 [Node.js Runtime](https://vercel.com/docs/functions/runtimes/node-js) 和 [Configuring a Build](https://vercel.com/docs/builds/configure-a-build)。

[研究记录](docs/RESEARCH.md) · [素材与组件](docs/ASSETS.md) · [API 接口](docs/API.md) · [验证记录](docs/VALIDATION.md)
