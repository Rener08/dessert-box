# 修改记录

## 蚂蚁搬家 · 绿色森林网页版

ui/forest 维护等比大厅、每日签到、背包、九张卡及心愿、任务、树屋和本地存档。src/play.ts 负责教学、正式开局、重开确认、库存同步与结算。src/build.cjs 分离首页和关卡，发布 dist/site。src/forest-test.cjs 验证四种视口、挑战次数和奖励接口。未接云存档或真实广告，手机真机待验。

## 第一关 · 六种十八件

config.json 与 src/tutorial.ts 更新为每种 3 件，共 6 组。src/play.ts、ui/theme.css 启用 120 秒倒计时。教学关接受甜甜圈中心点击，五种单件时提醒先配对，防止最末格无解。首组后主要自主操作，拥挤时再次引导。教学标记更新到 v2。src/check.cjs 验证暂停、重开、完整通关和第二关衔接。另以触屏模拟验证混选保护、跳过与回访。

## 第一关 · 轻量教学

config.json、src/tutorial.ts、physics.ts、play.ts、ui/layout.html、theme.css 增加无计时单层 9 件教学。前 3 件跟随实际选择引导，之后放手。通关或跳过后按浏览器记忆，第二关保持原布局。src/perf.cjs 固定测第二关。npm test 通过，src/check.cjs 新增第一关重开、消除和切关。另测 390×844 触屏首选橙片、跳过与重载。未实机验证。

## 2026-12-16 入盘后消除与网页首屏

src/play.ts、flight.ts 先渲染三件完整落槽，再停留 75 ms，播放三件缩小、音效和加分。连点排队，重开清理。src/check.cjs 覆盖第三件飞行、七格和结算。src/build.cjs 与 ui/loading.html 增加在线独立首页、缓存脚本和重试入口，保留本地单文件。npm test 通过，延后加载脚本时首屏可见，触屏凑齐通过。待真机弱网验证。

## 2026-12-16 网页五轮优化

1. src/scene.ts、play.ts、flight.ts、ui/theme.css 按变化更新阴影和实例，共用坐标，短屏保留道具及末格提示。
2. src/desserts.ts、waffle.ts 批绘饼干纹理，src/perf.cjs、check.cjs 增加微基准与短屏和重开回归。
3. src/build.cjs、mesh-test.cjs 分开图鉴与局内精度，保留高光与关键轮廓。局内 392232 面。
4. src/physics.ts、physics-test.cjs 增加接触方向、摩擦夹持休眠和抽走布丁支撑测试。
5. tsconfig.json、assets.ts、src 下模型、类型、图鉴及交互模块启用严格检查，模型轴按 ID 映射，偏好本地保存，3.5 秒内连消逐级升调。

各轮回归通过。交替复测脚本初始化仍略慢，真机待测，详见[性能对照](五轮性能对照.md)。

## 2026-12-15 甜品造型与渲染预算

assets.ts、src/desserts.ts、src/surface.ts、src/waffle.ts、src/materials.ts 调整甜筒、巧克力整块网格、淋面、褶皱、糖霜和高光。图集按格裁切，草莓籽和气孔用纹理。保留星形饼干。未调整碰撞和玩法。
npm test 通过。local-history/精修评审 下 render.cjs 输出双角度图，measure.cjs 对比同一 240 件静态场景，M4 Chrome 393×852，预热 8 帧后测 30 帧含读回。三角形 471096 → 463128，绘制 31 → 31，中位 3.10 → 2.35 ms。单轮有波动，待真机动态发热验证。果冻仍偏实，甜甜圈淋面边缘可再细化。

## 24 原味华夫饼
src/waffle.ts、desserts.ts、materials.ts 和 config.json 去除顶饰，增加双面九格与烘烤纹理。npm test 通过，未测手机性能。
## 2026-12-15 · 阶段二微信前置与渲染/物理/架构解耦（REND-01/04、PHYS-01、ARCH-03、UX-01、ENG-01）
- **改动文件**：`points.json`、`src/build.cjs`、`src/scene.ts`、`src/flight.ts`、`src/play.ts`、`src/rules.ts`、`src/rules-test.cjs`、`src/physics.ts`、`src/physics-test.cjs`、`src/desserts.ts`、`assets.ts`、`package.json`。
- **改动内容与理由**：
  - `ENG-01`：`points.json` 量化为千分比整数（105,133B → 25,451B）；`src/build.cjs` 仅向 `甜品盒` 注入 `LAYOUTS`，图鉴页不再内联无关开局数据。
  - `REND-01`：合并 `scene.ts` 与 `flight.ts` 为单一全屏 `WebGLRenderer`，通过 scissor/viewport 分两遍渲染盒内场景与飞入/暂存盘；`flight.ts` 改用 12 槽位 `Mesh` 对象池，消除每帧 `clone()` 与双上下文显存开销。
  - `REND-04`：`scene.ts` 按粗指针设备分档阴影（512/1024）；`desserts.ts` 提升 `finish()` 颜色复用并压减 `02`/`04`/`08`/`12`/`42` 过度细分；`assets.ts` 移除未使用的 `map` 纹理。
  - `PHYS-01`：`physics.ts` 缓存单帧速度并新增 `hasSupport()` 支撑校验，禁止无固定支撑时悬空锁死；`physics-test.cjs` 新增高空掉落防早锁断言。
  - `ARCH-03` & `UX-01`：抽离零 DOM 依赖的 `src/rules.ts` 与 `src/rules-test.cjs`；`play.ts` 复用 7 个 `.slot` 节点避免重建，并支持触控 `pointerdown` 按下高亮与滑开取消。
- **验证**：`npm test` 全部通过（`tsc --noEmit`、`build`、`rules-test.cjs`、`mesh-test.cjs`、`physics-test.cjs`、`check.cjs`）。
- **未完成**：阶段三（`axes` ID 键控、偏好持久化、`check.cjs` 探针化）及正式微信小游戏工程迁移。

## 2026-12-15 · 阶段一止血与类型门禁（REND-02/03、PHYS-02、ARCH-01/02/04）
- **改动文件**：`tsconfig.json`、`package.json`、`src/types.ts`、`src/play.ts`、`src/music.ts`、`ui/theme.css`、`assets.ts`、`src/desserts.ts`、`src/gallery.ts`。
- **改动内容与理由**：
  - 建立 TypeScript 门禁（`npm run typecheck` 并串联至 `npm test`），补充 `src/types.ts` 领域类型与少量类型注解，提前拦截接口与空值错误。
  - 消除 `draw()` 每帧创建 240 个 `THREE.Color` 及清空 `boundingSphere`，改用静态实例与 `computeBoundingSphere()`；`hit()` 复用 `Vector2`。
  - 钳制 `advance()` 单帧 `dt`（上限 `0.1s`）与物理最大子步（上限 `2` 步），防止低帧率物理雪崩与切后台扣时。
  - 合并 `src/play.ts` 与 `src/music.ts` 的双 `AudioContext` 为单上下文，BGM 定时器改为按需启停并在解锁后移除 `pointerdown` 监听。
  - 清理 `ui/theme.css` 前 42 行被覆写的旧版横屏及废弃 `footer` 规则，移除 `#cv` 的双层 CSS `drop-shadow` 卷积滤镜，回收底部 `4%` 网格空间。
- **验证**：`npm test` 全部通过（含 `tsc --noEmit` 零错误、`npm run build`、`mesh-test.cjs`、`physics-test.cjs` 与 `check.cjs` 浏览器回归）。
- **未完成**：阶段二（合并单 `WebGLRenderer`、物理冻结支撑校验、`play.ts` 纯规则拆离、`points.json` 量化等）与阶段三待后续推进。

## 甜品盒 · 目录与暂停菜单修订
移除局内底栏，暂停菜单三个带状态图标的等宽开关，双操作按钮。12 号泡芙去除两端浅色装饰。加入仓库协作入口，历史目录不入库。
## 2026-12-15 · 协作版 01–06
从实时试玩独立出网页项目，保留两套开局的最终姿态。UI 模板和样式分离，加入图鉴、分类材质、六款细节、手机竖版、合成音乐与双布丁高度断言。构建产物不入库。后续逐项验收见 README.md。

## 继承的试玩基线
旧版先后修复糖霜管开口、紫薯卷双壳、焦糖贴图、飞入白边。第八件判负已废弃。移除主动弹跳，局部唤醒后稳定锁姿态。成品仅网页，广告为模拟。
验证记录：npm test 通过，含网格、正反布丁六种姿态、两布局、Chrome 桌面和 390×844 视口、图鉴与音乐开关。未做手机真机、真实广告或完整通关验收。
验证通过：npm test 网格、物理、三消、模拟广告、暂停开关与底栏移除，截图见本地 dist/pause.png。尚未手机真机复测。

## 蚂蚁搬家局外文字原型
独立 docs/蚂蚁搬家-交互原型.html，模拟结算、套卡、派驻、兑换和每日物资。390×844 浏览器点击通关与领取，测试兑换及三次发现保底。演示数据刷新重置，不接真实游戏。

## 游戏大厅原型重排
原型改为甜品山丘单屏，入口只弹一层，任务直接领，去除底栏与目录。Chrome 390×844 模拟通关、领奖、集卡和建仓通过。

## 树根搬运站概念稿
docs/搬运站/index.html 与同目录大厅.png 为独立互动样稿。常驻家园、每周目的地、签到与卡册，Chrome 390×844 已走通签到、模拟通关、建仓、任务与领奖。非实时3D，奖励未接正式游戏。

## 蚂蚁搬家大厅 · 甜品车
甜品盒 docs/搬运站/index.html 使用甜品车.png 和控件.png，旧大厅.png 停用。场景无文字，数字与红点由试玩状态生成。Chrome 三种视口验证七日签到、防重领、任务、补给站、心愿和补卡。仅模拟结算，刷新清空，暂未接关卡或发布。

## 搬运站卡通风格
甜品盒 docs/搬运站/index.html、甜品车.png、控件.png 更新。保留蚂蚁主题，五款货物居中，两只工蚁前拉后推，统一柔和圆润高光。Chrome 三种视口回归七日奖励，390×844 目检。未改局内。

## 搬运站三版选稿
甜品盒 docs/搬运站/对比.html 切换 index.html 和 theme.css 的晴日、花园、月夜。去掉周主题牌，星标移至工蚁栏。Chrome 验证切换保留工蚁数、三尺寸签到回归及并排目检。未定稿，未接局内。

## 晴日森林流程预览
甜品盒 docs/搬运站/森林流程.html 单文件交互稿，内嵌教学截图及九张卡。Chrome 390×844 验证教学、胜利、补给、图鉴道具详情与领奖，320×568 验证三次失败、保底和次日恢复。演示状态刷新重置，不接真实游戏。
