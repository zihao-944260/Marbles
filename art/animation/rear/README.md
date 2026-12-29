# 同学录 · 背面动作

[打开离线动作册](../../RearPoses.html)可以连播或逐帧对照。动作顺序与 [Acting.ts](../../../assets/Acting.ts) 一致，依次为待机、瞄准、蓄力、弹指、紧张、吃惊、失落、欢呼。

第一章沿用已有原画的下两行。其余三章使用内置 ImageGen，以各自的正面造型和小胖的八帧背影为参考。

| 编号 | 同学 | 背面原画 | 完整提示词 |
| --- | --- | --- | --- |
| 1 | 同桌小胖 | [pang.png](../classmates/pang.png) | 已有原画 |
| 2 | 后排眼镜仔 | [specs.png](../classmates/specs.png) | 已有原画 |
| 3 | 扎辫子的小花 | [flower.png](../classmates/flower.png) | 已有原画 |
| 4 | 调皮阿强 | [qiang.png](../classmates/qiang.png) | 已有原画 |
| 5 | 六年级学长 | [senior.png](../classmates/senior.png) | 已有原画 |
| 6 | 辣条小王子 | [chili.png](chili.png) | [查看](chili.txt) |
| 7 | 汽水妹 | [soda.png](soda.png) | [查看](soda.txt) |
| 8 | 集卡少年 | [cards.png](cards.png) | [查看](cards.txt) |
| 9 | 隔壁班胖虎 | [tank.png](tank.png) | [查看](tank.txt) |
| 10 | 老板家的儿子 | [boss.png](boss.png) | [查看](boss.txt) |
| 11 | 足球小子 | [soccer.png](soccer.png) | [查看](soccer.txt) |
| 12 | 跳绳女孩 | [rope.png](rope.png) | [查看](rope.txt) |
| 13 | 短跑健将 | [sprint.png](sprint.png) | [查看](sprint.txt) |
| 14 | 篮球队长 | [hoops.png](hoops.png) | [查看](hoops.txt) |
| 15 | 体育委员 | [captain.png](captain.png) | [查看](captain.txt) |
| 16 | 村口二狗 | [ergou.png](ergou.png) | [查看](ergou.txt) |
| 17 | 隔壁小芳 | [fang.png](fang.png) | [查看](fang.txt) |
| 18 | 放牛娃 | [herder.png](herder.png) | [查看](herder.txt) |
| 19 | 城里来的表哥 | [cousin.png](cousin.png) | [查看](cousin.txt) |
| 20 | 孩子王 | [king.png](king.png) | [查看](king.txt) |

在项目根目录执行以下命令，需要 Node.js、FFmpeg 和 ffprobe。

    node art/animation/rear/pack.cjs
    node art/animation/rear/preview.cjs

每章五人，每人两行，每行四格。按角色编号写入 assets/chapter1 至 chapter4 下的 backs.jpg。每格 192 × 192 像素，同一角色所有动作统一缩放并对齐底边，输出后检查每格外侧三像素。原画与预览不进游戏包。
