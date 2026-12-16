# 蚂蚁搬家 · 甜品盒

[在线试玩](https://dessert-box.pages.dev/) · Cloudflare Pages 固定生产地址。当前为手动发布。运行 `npm test` 后，将整个 `dist/site/` 目录（包含大厅、关卡、图片和缓存规则）用 Wrangler Pages 部署到 `dessert-box` 项目的 `main` 分支。不要上传整个 dist。

从 GitHub 协作时先看 [AI Studio 入口](GEMINI.md)、[项目规则](docs/game.md) 和对应任务。不需要单独的 UI 压缩包。local-history 只存本机历史资料，不参与构建。
独立网页项目。Node 22+，运行 `npm ci` 和 `npm run build`，从项目根运行 `python3 -m http.server 8080 --directory dist/site`，访问 `http://localhost:8080/` 体验完整游戏。dist/甜品盒.html 和 dist/图鉴.html 用于单独调试关卡和模型。安装 Chrome 后运行 `npm test`。生成的 HTML 离线可用，无需上传 dist。

大厅与进度见 [ui/forest](ui/forest)，关卡接口见 src/play.ts。新用户初始零工蚁、零卡片，每种道具一件。教学免费，正式开局扣一次，退出不退，重开另扣。挑战机会按设备日期每日恢复三次。数据仅存当前浏览器，无云同步，建议单标签页游玩。通关根据剩余时间获得工蚁，达到 60 和 120 秒分别升至 2 和 3 只。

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
