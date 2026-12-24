# 像素口袋掌机 V2.1 · TypeScript

**Cocos Creator 3.8.3** 导入 [PocketCreator](PocketCreator)，双击 `assets/Main.scene` 预览。详见[代码与参数说明](PocketCreator/README.md)。Creator 工程独立可用。

直接打开 `像素口袋掌机.html` 可离线试玩。微信合集导入 `wechat/pocket-arcade`，其中包含这次更新的三个大厅、换装、关卡、收藏奖励和五个广告位。详细规则见 `像素口袋掌机策划案.docx`。

点右下角「切换小游戏」打开游戏列表，点封面回到对应主页。点关闭或弹窗外可取消。每页最多 4 款，游戏数量超过 4 款时自动分页。左右箭头选择当前游戏已解锁的关卡。点关卡门打开关卡地图，可以免费练习或挑战已解锁关卡。点“开始游戏”进入准备页。战绩从设置进入。正式局拾取道具会立即保存，3、6、9 种自动发奖。玩家关卡为本机自建目标挑战。邀请与订阅活动尚未接入。

每款游戏分 3 章 15 关。关卡参数和路线在 `PocketCreator/assets/scripts/arcade/levels.ts` 和 `course.ts`，存档保留原有已解锁进度，新版逐关记录 1 至 3 星。正式挑战同时要求完成路线与收集目标，渔场要求限时收集并达到指定连击。自建关卡单独使用分数目标。

在合集的 `project.config.json` 中替换测试 AppID，在 `config.js` 的 placements 中分别配置 RV01 跑酷复活、RV02 飞船补血、RV03 渔场加时、RV04 补体力和 RV05 通关加奖。留空隐藏。浏览器内模拟视频。事件在本机 `pocket.events.v2` 中保留最近 300 条。

在本目录首次执行 `npm ci`，修改 TS 后运行 `npm run build` 生成独立网页和微信项目。`npm test` 重新生成并跑逻辑测试。测试用 `node course-check.js`、`node tests.js`、`node arcade-wx-check.js` 和 `node island-check.js`，最后一项需要 Playwright 和 Chrome。

## 旧版独立小游戏

早期独立项目保留在下面三个目录，旧版网页入口为 `经典三游戏.html`。

| 目录 | 玩法和计分 | 每局一次的可选激励 |
| --- | --- | --- |
| `wechat/01-bunny` 萝卜蹦蹦 | 点按起跳，空中再点可二段跳。每根萝卜 1 分，越过尖刺 3 分 | 原地复活并获得 2 秒保护 |
| `wechat/02-rocket` 星际闪避 | 左右拖动，三颗心耗尽后结算。每秒 1 分，每颗星 5 分 | 补满三颗心并获得 2 秒保护 |
| `wechat/03-bubbles` 泡泡渔场 | 20 秒内点鱼泡。每条鱼 2 分起，每连中 3 条再加 1 分，单条最高 7 分。漏鱼断连击，碰到刺球扣 5 分 | 加时 10 秒，保留原分数 |

## 导入微信开发者工具

1. 解压后，打开微信开发者工具，选择小游戏项目导入。选择上表中的一个子目录，例如 `wechat/01-bunny`。该目录下直接放有 `game.js` 和 `project.config.json`。
2. 将所选项目 `project.config.json` 中的 `appid` 占位值 `touristappid` 换成对应的微信小游戏 AppID，或在导入界面填写 AppID。
3. 编译并用手机预览。分别检查开局、触控、暂停、切后台恢复、重开和重新启动后的最高分。
4. 需要激励广告时，在对应目录的 `config.js` 填写该小游戏的激励视频广告位 ID。保留原来的 `game` 数字。以下为第一款的配置示例。

```js
module.exports = {game: 0, rewardedVideoId: 'adunit-替换为你的激励视频广告位ID'}
```

广告位留空时，微信版隐藏激励按钮，玩家可以直接再来一局。网页版的“模拟广告”只演示奖励逻辑。真实广告仅在玩家主动选择后请求，只有关闭回调明确返回 `isEnded === true` 才发奖励。提前关闭或请求失败均不加分、不复活。续玩后同一局的局数只记一次，最高分按续玩后的成绩更新。

上线前需使用自己的 AppID 和广告位在微信真机中验证完整观看、提前关闭、无广告及重复点击。当前包未上传、未发布，未接入真实广告账户。广告实现参考 [微信小游戏官方接口示例](https://github.com/wechat-miniprogram/minigame-api-typings/blob/master/test/game.test.ts) 和 [腾讯广告激励视频回调说明](https://training.tencentads.com/uploads/202406/EPLBpxYt_5dDA71.pdf#page=27)。

## 多端构建

- 共享 TS 逻辑在 `PocketCreator/assets/scripts/arcade/`，独立网页和微信适配在 `PocketCreator/platform/`。网页壳保存在 `src/*.tpl`。`src/*.js` 为自动编译结果，更改会被覆盖。
- `npm run typecheck` 检查共享代码和独立平台。Creator 打开项目生成 temp 后，可用 `npx tsc -p PocketCreator` 检查场景组件和 Cocos 类型。
- `npm run build` 重建网页和四个微信项目，保留已有的 `config.js` 和 `project.config.json`。Creator 使用自身的构建面板，广告 ID 由 Canvas 上的组件配置。
- 选测需要 Playwright 和 Chrome。`node island-check.js` 验证新版，`node browser-check.js` 验证经典版。Creator 构建 Web Mobile 并输出到 `PocketCreator/build/pocket` 后可运行 `node creator-check.js`。

战绩仅保存在本机。浏览器数据与微信数据相互独立。
