# 甜品盒

[在线试玩](https://dessert-box.pages.dev/) · Cloudflare Pages 固定生产地址。当前为手动发布。运行 `npm test` 后，将 `dist/site/` 中的 index.html、它引用的 game-*.js 和 _headers 一并用 Wrangler Pages 部署到 `dessert-box` 项目的 `main` 分支。不要上传整个 dist。

从 GitHub 协作时先看 [AI Studio 入口](GEMINI.md)、[项目规则](docs/game.md) 和对应任务。不需要单独的 UI 压缩包。local-history 只存本机历史资料，不参与构建。
独立网页项目。Node 22+，运行 `npm ci` 和 `npm run build`，浏览器打开 dist/甜品盒.html 或 dist/图鉴.html。安装 Chrome 后运行 `npm test`。生成的 HTML 离线可用，无需上传 dist。

先读 [计划](todo/README.md) 与 [最近变更](todo/CHANGELOG.md)。单做界面只需 [UI 交接](ui/README.md) 和两个 UI 文件。游戏试玩默认 20 款共 240 件，8 分钟，第七件先消再判，模拟广告不代表商业接入。

| 任务 | 入口 |
|---|---|
| UI、图标 | ui/layout.html、ui/theme.css |
| 点击、槽位、计时、道具 | src/play.ts、src/flight.ts |
| 几何与材质 | src/desserts.ts、assets.ts、src/materials.ts |
| 容器与光源 | src/scene.ts |
| 碰撞与开局 | src/physics.ts、points.json、drop1.json、drop2.json |
| 配置、音轨、图鉴 | config.json、src/music.ts、src/gallery.ts |

GitHub 只以本目录作为仓库根。保留锁文件、两份第三方许可、凸包与开局数据。忽略缓存、生成物、私有笔记与环境文件。新文件若不在白名单，先审查再放行。发布前检查 git status --ignored、git diff --cached，排查绝对路径、令牌、私钥和素材授权，干净目录执行构建。不要把上级游戏工作区一起提交。
