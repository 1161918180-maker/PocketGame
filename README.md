# PocketGame
像素口袋掌机 · Cocos Creator 3.8.3
打开试玩
在 Cocos Dashboard 点击「导入」，选择包含 assets、settings、package.json 的 PocketCreator 文件夹。首次导入会自动生成缓存，无需在此目录安装 npm 依赖。
双击 assets/Main.scene。在层级面板选中 Canvas，属性检查器里应显示 PocketArcade 组件。
选择浏览器预览，设为 720 × 1280 竖屏。点右下角「切换游戏」，选择小游戏。点关卡门查看地图，或点「开始游戏」再点「开始挑战」。
构建 Web Mobile 或微信小游戏时，把 Main 加入构建场景并设为初始场景。请保留资源和脚本旁的 .meta 文件。
从哪里改
所有核心代码在 assets/scripts/arcade/。外层的 assets/scripts/PocketArcade.ts 负责 Cocos 资源加载、触控坐标、画面刷新、前后台切换、存储及微信广告适配。

修改目标	打开文件	关键内容
关卡难度	levels.ts	名称、每关的目标数量、收集或连击要求、刺丛组合、飞船路线
节奏与判定	course.ts	速度、刷新间隔、护甲、通关条件和星级
操控与碰撞	play.ts	跳跃、飞船移动、泡泡点击、计分、续玩
大厅与功能	island.ts	选关、切换游戏、换装、收藏奖励、商店、体力消耗、广告触发和事件
存档和体力	profiles.ts	三个本机玩家、旧记录迁移、每日重置、恢复间隔 POWER_INTERVAL_MS
局内画面	display.ts	准备、目标、暂停、结算、续玩界面
角色和场景	pocket.ts、art.ts、wardrobe.ts	像素角色、头像、道具、场景、图标
接口和广告	types.ts、ads.ts	状态与平台类型、激励视频完成和异常回调
示例　把萝卜蹦蹦第 1 关的果蔬要求从 15 提高到 18，在 levels.ts 中将 need 第一行第一个值改成 18。保存并重新预览，点关卡门核对目标。每行对应一种游戏，顺序为萝卜蹦蹦、星球闪避、泡泡渔场。每列对应第 1–15 关。跑酷与飞船每组最多分别获得 3 件和 1 件道具，渔场的第二项目标是最高连击。

画面和平台
设计分辨率为 720 × 1280。现有 Canvas 2D 界面绘制到运行时生成的 GameSurface 节点上。组件的「画面倍率」默认 2，对应宽 720 像素。显示内容变化时才上传纹理。
控件位置和热区由 TS 绘制和计算。部分首页图标绘在 assets/resources/home.jpg 里，关卡图使用 gates.png。要在编辑器单独拖动按钮，可在 Canvas 下逐个增加原生 Button 节点，同时移除 island.ts 中对应的绘制和触控热区，避免重复触发。
目标环境为浏览器和微信小游戏，依赖 Canvas 2D。原生 Android 或 iOS 包没有单独适配。浏览器使用模拟视频。微信在组件中填写通用广告位或分别设置 5 个 ID，顺序为跑酷复活、飞船补血、渔场加时、补体力、通关金币。单项为空时使用通用 ID，两者均空时隐藏对应入口。
存档键为 pixel.local.profiles.v1。浏览器按来源隔离存储，微信按小游戏隔离。切换平台不会自动搬运存档。微信发布前需在自己的 AppID 下验证真机触控、广告和切后台恢复。
platform/ 下为独立 HTML 与原生微信小游戏的 TS 入口，不参与 Creator 场景构建。
