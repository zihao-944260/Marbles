# 疯狂弹珠 · 放学后的教室

横屏人机对战。用 Cocos Creator 3.8.8 打开本目录，选择 assets/Classroom.scene，运行预览。编辑器中的空 Canvas 在运行时创建场景。

## 试看
- 微信开发者工具以小游戏导入 build/wechatgame。本机已用微信开发者工具的小游戏测试号导入。构建时会沿用现有项目配置的 AppID。首次在其他电脑导入时，请从「小游戏」入口选择测试号。要用自己的小游戏 AppID 构建，在本机用 WX_APPID=你的小游戏AppID ./build.sh wechatgame。
- Web Mobile 预览可以从本目录运行 python3 tools/preview.py，再打开 http://127.0.0.1:8176/ 。
- 每局随机抽取 3～6 颗作为每方的起始球数。双方数量相同，在各自半桌独立随机摆放，避开文具和其他弹珠。两位队长开局猜拳，胜方直接先手。球全部停稳且出界动画完成后换手。清空对方获胜，同一杆双方清空算平局。胜负和平局使用漫画奖杯和剩余球数横幅，结算后点「再来一局」，也可点左下角「重开」重新随机开局。「设置」可暂停对局、调节声音或返回主页。
- 按住蓝球反向拖动，箭头表示方向，环形进度表示拉力，虚线预览球路，触碰道具后用金色标出一次反弹。松手发射。按住蓝球时，右上角红方头像下方出现「× 取消」。拖到这里，看到「松手取消」后松手即可取消选球，不扣回合，保留已选技能。松手前移出可继续瞄准，也可以拉回起点松手取消。右下角点一次选技能，再点取消，出手后清除。两侧头像旁的数字和亮起的小弹珠同步显示剩余球数，当前出手方的数字为黄色。技能卡选中时亮起黄边，冷却时显示剩余回合数，老师巡视时显示禁用。中间的漫画横幅显示回合和出手方，下面的事件纸条显示规则、风向或实时力度。
- assets/Match.ts 负责回合与胜负。AI 将局面复制后按帧评估直击、切球路线，考虑双方出界和距桌边距离，再加入少量瞄准误差。Match.jpg 是对战截屏。Practice.jpg 为之前的自由练习截图。

## 校园随机事件
每局抽取 1～3 次机会，第一次在第 2～4 回合开始时，之后间隔 3～4 个回合编号。对局提前结束就跳过余下机会。事件只在新回合开始、全桌停稳后发生，每种每局最多一次。1.55 秒全屏漫画结束后生效，撞桌和清扫等环境变化不会扣掉先手方的出手机会。重开重新抽取。

| 事件 | 规则 |
| --- | --- |
| 老师来了 | 音乐暂停，脚步声渐近，选手缩手，同学蹲下偷看。蓝方先手时约 1.35 秒后可以瞄准。双方各一杆禁技能，普通弹初速上限 1380，冷却正常推进。巡视结束时起身并恢复音乐。 |
| 谁撞桌子了 | 撞击侧弹出漫画字「咚！」，课桌短暂晃动后回正，弹珠和道具同时受冲击，可能出界，按正常规则判胜负。演示见 DeskImpact.mp4。 |
| 窗户没关 | 随机向左或向右吹两回合，停稳的弹珠也会顺风慢滚（无遮挡约 3.5 秒移动一个球直径），可能被吹落桌沿。风吹出界不消耗出手机会。击发后球路弯曲，瞄准虚线和 AI 试算使用相同风力。迎风侧弹出「呼——」漫画字，蓝色网点分格和黑白笔锋提示风向，瞄准时缩至边缘。慢滚和吹落桌沿演示见 WindDrift.mp4。 |
| 借你一颗 | 四位围观同学随机选一位，连续两次送球会换人。送球人喊「接着！」，把球抛给球数少的一方。落点在该方半桌的空位中随机选取，避开弹珠和文具，挤满时才考虑另一半桌。弹珠带着「咻！」划过桌面，「嗒！」落桌，轻弹两次后计入球数并恢复瞄准。平局或没有安全落点时跳过。补球使用落后方已经出界的弹珠。演示见 Duel.mp4。 |
| 值日生来了 | 扫帚从左到右掠过桌面，配合「唰——！」和扫动声，道具接触刷毛后依次滑出桌沿。弹珠位置和出手顺序不变。没有道具时跳过。演示见 Sweep.mp4。 |
| 手心出汗了 | 角色慌张举手，漫画特写中用毛巾擦两下，配合「擦！擦！」和飞出的汗珠。演示见 Wipe.mp4。双方各一杆，实际蓄力在拖拽值的 35%～100% 间循环变化，每周期 1.24 秒。看准百分比松手。 |

事件抽取与桌面变动见 assets/Incidents.ts，全屏动画见 assets/Teacher.ts，立绘由图像生成工具制作。tests/incidents.ts 和 tests/patrol.ts 覆盖事件规则。Incidents.mp4 是分段触发五个新事件的 Web 演示。

## 课桌道具
每局开始、点「重开」或选择「再来一局」时重新摆放课本堆、铅笔盒、胶带和桌边橡皮。铅笔盒、橡皮和胶带根据撞击冲量、质量和摩擦力滑动，偏心撞击会引起旋转。课本每摞两三本，重击能把书撞散，散开的书仍可继续碰撞。道具中心移出桌面就掉落，不计分。暂停、继续和换手保留当前布局。金色虚线显示第一次反弹后的球路。

assets/Dynamics.ts 按开球位置和道具轮廓筛选新布局，障碍之间预留至少 96 个桌面单位（球直径为 78）。assets/Stationery.ts 用相同参数生成模型。瞄准和 AI 在当前布局副本上运行实战碰撞计算。多球接触时迭代校正挤压。tests/stationery.ts 覆盖 500 次随机开局、不同速度的反弹和多球挤压。

## 主页和声音设置
- 首次进入主页或从对局返回时，双方角色从两侧滑入，「疯狂弹珠」四字依次弹出。入场期间也可以点「开始对战」开新局。开局动画长 2.24 秒。镜头扫过桌面，切入全屏漫画。两位队长眼神对峙，拳头从左右两侧向中间打出，最后一拍亮出手势。六种非平局组合等概率出现，胜方直接先出手。重开和再来一局都会重新猜拳，点击可跳过演出。三种手势共用 throws.png 贴图，按手腕位置切换。胜方由斜切漫画横幅标出。演示见 HandDuel.mp4。点「声音设置」或对局左下的「设置」可调音。对局设置会暂停物理和 AI，点「继续游戏」恢复，点「返回主页」结束本局。
- 背景音乐默认 70%，游戏音效默认 80%，对应原先混音。各有独立开关和 0–100% 滑杆。开关保留滑杆位置，音效开启时松手试听。设置自动保存在本机 marbles.audio.v1，清除本地数据会恢复默认。
- 按钮按住时下沉，在按钮内松手确认，移到按钮外松手或触摸被取消时不执行。音量滑杆仍可拖出滑轨调到两端。
- assets/Menu.ts 负责菜单绘制与触摸。Home.jpg 和 Settings.jpg 为横屏预览。

## 技能
- 烈焰弹的满力速度为 3150，普通球为 2300。适合远射。蓄力时扭身，出手时快速前冲，弹珠有火焰纹路、尾焰和命中火花。
- 重铁弹的质量为普通球的 2.5 倍，满力速度为 1840。适合近身和连撞。角色压低身体再发力，弹珠呈金属光泽，命中产生环形冲击波。
- 双方各自拥有两种技能，每次只能选一种，实际弹射后才消耗。每种技能独立冷却两个己方回合。例如第 1 回合使用，第 2、3 回合不可用，第 4 回合恢复。按钮数字显示剩余禁用回合数，重开清空冷却。
- AI 对候选路线分别试算普通球、烈焰弹和重铁弹。考虑击落收益、自身出界风险、距离和目标周围的蓝球密度，冷却中的技能不参与试算。
- 技能测试见 tests/skills.ts。它覆盖冷却时间、红蓝独立使用、AI 选技和动作响应。

## 资产与渲染
- assets/Marbles.ts 在运行时创建透视相机、课桌网格、球体、角色动画图层，以及场上投影和界面。assets/Dynamics.ts 以 1/240 秒固定步长计算桌面碰撞、切向摩擦、橡皮反弹及滚动阻力。球体用四元数按滚动方向累积旋转，碰撞后转速逐步追上位移速度。可用 tsc --target es2018 --module commonjs --outDir /tmp/marble-test tests/*.ts && node /tmp/marble-test/tests/incidents.js && node /tmp/marble-test/tests/patrol.js && node /tmp/marble-test/tests/dynamics.js && node /tmp/marble-test/tests/match.js && node /tmp/marble-test/tests/skills.js && node /tmp/marble-test/tests/stationery.js 验证。
- assets/resources/Inked.effect 用视线和球面法线采样玻璃珠图案，叠加边缘光、焦散与速度线。玻璃折射是视觉近似。
- 红蓝双方共用粉笔灰拖尾，普通弹、技能弹和被撞动的弹珠均按移动距离扬灰。灰尘逐渐飘散，低速时停止生成。ChalkTrails.mp4 是四种发射效果的慢放。碰撞时按法向相对速度及重铁弹加权生成 2～14 团粉尘。ChalkImpact.mp4 展示轻、中、重三档碰撞。
- atlas.jpg 提供原画中的图标、橡皮和玻璃材质。room.jpg 为教室空景。四名同学分别绘制，按不同延迟探身、惊呼和跳起。蓝方背影与两个表情头像、红方正面分别绘制。动作由 assets/Acting.ts 控制。精准瞄准到大幅拉杆的切换阈值为最大拖距的 49%。出界时先惊讶，再按掉落方播放庆祝或失落反应。
- 以下为旧自动演示留档。Panorama.png 是 19.5∶9 横屏截图。Panorama.mp4 是宽屏版，Animation.mp4 是旧版。两者均为 Web Mobile 场景按 24 fps 逐帧输出的 9 秒演示，无音轨。art/animation 存放分镜表和空景原图，构建包只使用 assets/resources 下的压缩版。动作采用独立绘制的关键姿势与位移、转角插值。素材生成说明见 art/animation/README.md。
- 使用内置图像生成工具，输入为原教室效果图。初版底图提示词如下。

> Clean background plate for real game development. Precisely edit this 16:9 image IN PLACE, keep exact camera and dimensions, tabletop corners positions, wooden desk, doodles, lighting, classroom, spectators. REMOVE ALL glass marbles, their shadows, impact and text and trails, both erasers, all HUD graphics including buttons, avatars timer digits and gauges, foreground hair and the center angry boy in red. Reconstruct the clean uninterrupted wooden tabletop below and the classroom wall behind the removed boy. Table far edge y30%, near edge y86%. Keep cheering group on left. No other changes. Full bleed.

## 构建
在这台 Mac 上运行 ./build.sh web-mobile 或 ./build.sh wechatgame。两个目标在构建前均指定横屏。微信小游戏同时保留横屏 game.json 模板。手机网页预览随持机方向旋转画布，桌面竖向窗口居中展示横屏。

## 对战音效
- assets/Sound.ts 通过 Cocos AudioSource 播放本地音频。按拖动进度触发四级上行音，拉回或取消会停掉持续音。按桌上最快弹珠的速度混合滚动底声，避免多球叠加过响。
- 碰撞取法向相对速度，低于 35 的细碎接触静音，340、1050 为轻碰、普通和重撞的分界。同一帧只取最强撞击，橡皮另有闷响。弹珠掉落后延迟约 0.15 秒欢呼，连续出界不重复叠加。
- 烈焰弹叠加燃爆声，重铁弹叠加金属共鸣。蓝方和 AI 共用同一套规则，AI 试算不会发声。
- 使用 Node 和 FFmpeg 执行 `node tools/sound.cjs` 可生成 assets/resources/sfx 内的 15 个单声道 MP3。欢呼采用 craigsmith 的 [G29-61-Children Cheering](https://freesound.org/people/craigsmith/sounds/438421/)（CC0）预览音频截取、滤波并混入合成掌声。原素材保存在 tools/children-438421.mp3，其余音效由脚本合成。

## 教室配乐
《放学别走》是原创的 16 小节循环，120 BPM，约 32 秒。木琴旋律搭配拨弦、贝斯和轻打击乐，中段留出更多空间。可用 Node 和 FFmpeg 执行 `node tools/music.cjs` 重新生成 assets/resources/after-school.mp3。

首次触摸后渐入，重新开局沿用当前播放位置。assets/Sound.ts 中的 mix 方法动态调整音乐，相对原曲的音量系数为平时 0.17、蓄力或滚动 0.09、弹射或碰撞及欢呼时 0.065。音乐独立于音效加载和播放。
