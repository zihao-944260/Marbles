# 疯狂弹珠 · 放学后的教室

横屏人机对战。用 Cocos Creator 3.8.8 打开本目录，选择 assets/Classroom.scene，运行预览。编辑器中的空 Canvas 在运行时创建场景。

## 试看
- 微信开发者工具以小游戏导入 build/wechatgame。本机已用微信开发者工具的小游戏测试号导入。构建时会沿用现有项目配置的 AppID。首次在其他电脑导入时，请从「小游戏」入口选择测试号。要用自己的小游戏 AppID 构建，在本机用 WX_APPID=你的小游戏AppID ./build.sh wechatgame。
- Web Mobile 预览可以从本目录运行 python3 tools/preview.py，再打开 http://127.0.0.1:8176/ 。
- 你操控蓝方 5 颗弹珠，红方 AI 操控 4 颗。蓝方先手，双方各打一杆算一回合。球全部停稳且出界动画完成后换手。清空对方获胜，同一杆双方清空算平局。结算后点「再来一局」，也可随时点左下闪电重开。
- 按住蓝球反向拖动，箭头表示方向，环形进度表示拉力，虚线预览球路，触碰道具后用金色标出一次反弹。松手发射，拉回起点松手取消。右下角点一次选技能，再点取消，出手后清除。顶部数字为剩余球数，色条为静态装饰。
- assets/Match.ts 负责回合与胜负。AI 将局面复制后按帧评估直击、切球路线，考虑双方出界和距桌边距离，再加入少量瞄准误差。Match.jpg 是对战截屏。Practice.jpg 为之前的自由练习截图。

## 随机事件「老师来了」
每局随机选第 2、3 或 4 回合。上回合红方的球和道具停稳、出界动画结束后，若对局仍在继续，播放一次 1.55 秒的全屏漫画动画。过场后音乐停下，脚步声渐近，选手惊慌缩手，四名同学先后蹲下偷看。约 1.35 秒后蓝方可以瞄准。巡视持续一整个回合，蓝红各一杆，禁用技能，普通弹最大初速为 1380（正常的 60%），瞄准轨迹和 AI 试算同步降速。出界时观众保持安静。红方出手结算后或提前分出胜负时，人物起身，音乐恢复。技能冷却正常推进。重开会重新抽取回合。分层动画见 assets/Teacher.ts，原创立绘使用图像生成工具制作。

## 课桌道具
每局开始、点闪电重置或选择「再来一局」时重新摆放课本堆、铅笔盒、胶带和桌边橡皮。铅笔盒、橡皮和胶带根据撞击冲量、质量和摩擦力滑动，偏心撞击会引起旋转。课本每摞两三本，重击能把书撞散，散开的书仍可继续碰撞。道具中心移出桌面就掉落，不计分。暂停、继续和换手保留当前布局。金色虚线显示第一次反弹后的球路。

assets/Dynamics.ts 按开球位置和道具轮廓筛选新布局，障碍之间预留至少 96 个桌面单位（球直径为 78）。assets/Stationery.ts 用相同参数生成模型。瞄准和 AI 在当前布局副本上运行实战碰撞计算。多球接触时迭代校正挤压。tests/stationery.ts 覆盖 500 次随机开局、不同速度的反弹和多球挤压。

## 主页和声音设置
- 主页点「开始对战」开新局。点「声音设置」或对局左下的齿轮可调音。对局设置会暂停物理和 AI，点「继续游戏」恢复，点「返回主页」结束本局。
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
- assets/Marbles.ts 在运行时创建透视相机、课桌网格、球体、角色动画图层，以及场上投影和界面。assets/Dynamics.ts 以 1/240 秒固定步长计算桌面碰撞、切向摩擦、橡皮反弹及滚动阻力。球体用四元数按滚动方向累积旋转，碰撞后转速逐步追上位移速度。可用 tsc --target es2018 --module commonjs --outDir /tmp/marble-test tests/*.ts && node /tmp/marble-test/tests/patrol.js && node /tmp/marble-test/tests/dynamics.js && node /tmp/marble-test/tests/match.js && node /tmp/marble-test/tests/skills.js && node /tmp/marble-test/tests/stationery.js 验证。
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
