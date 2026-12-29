# 第三章 · 雨后的操场

[五人设定稿](lineup.png)中的每位对手都有八个动作。上排为待机、瞄准、蓄力、弹指，下排为紧张、吃惊、抱头哭、举拳庆祝。猜拳使用待机帧的眼部特写。

| 关卡 | 角色 | 原始动作图 |
| --- | --- | --- |
| 11 | 足球小子 | [soccer.png](soccer.png) |
| 12 | 跳绳女孩 | [rope.png](rope.png) |
| 13 | 短跑健将 | [sprint.png](sprint.png) |
| 14 | 篮球队长 | [hoops.png](hoops.png) |
| 15 | 体育委员 | [captain.png](captain.png) |

在此目录运行 `node pack.cjs`，使用 FFmpeg 按关卡顺序生成[游戏图集](../../../assets/chapter3/courtmates.jpg)。每帧 224 × 224 像素，含四像素绿幕边距。生成后检查每帧外圈，避免采样到相邻动作。游戏只加载合并后的图集。
