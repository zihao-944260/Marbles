# 第二章 · 小卖部门口

[五人设定稿](lineup.png)沿用第一章的校园漫画造型。每人有八个正面动作，按行依次为待机、瞄准、蓄力、弹指、紧张、吃惊、抱头哭和举拳庆祝。

| 关卡 | 角色 | 原始动作图 |
| --- | --- | --- |
| 06 | 辣条小王子 | [chili.png](chili.png) |
| 07 | 汽水妹 | [soda.png](soda.png) |
| 08 | 集卡少年 | [cards.png](cards.png) |
| 09 | 隔壁班胖虎 | [tank.png](tank.png) |
| 10 | 老板家的儿子 | [boss.png](boss.png) |

在此目录运行 `node pack.cjs`，使用 FFmpeg 按表格顺序生成[游戏图集](../../../assets/chapter2/shopmates.jpg)。每格 224 × 224 像素，四列十行。打包时检查每格外圈两像素的绿幕，防止动作切到相邻的格子。主角、主角背影和观战同学仍使用原图集。
