# 角色动画素材
内置 ImageGen 生成，以原教室效果图为风格、服装和角色参考。以下为各张图的生成要求摘要。

- fans.png 用 4×4 绿底分格，四列为眼镜男孩、双髻女孩、寸头男孩和黄帽男孩，四行为观看、探身、惊讶和欢呼。

游戏内使用 Inked.effect 按分格采样、去绿和裁切圆形头像。原始图不直接打包。

## 宽屏教室
用内置 ImageGen 从上一版空教室向两侧扩图。panorama.png 为原始宽幅图，游戏中使用 assets/resources/room.jpg。全景与球台共享投影，常规手机横屏按高度取景，超出原画边缘时仅调整外围墙面和地板。提示词如下。

> Outpaint LEFT AND RIGHT ONLY to a very wide panoramic 2.65:1 game background. Source 1672x941. Add 414 pixels of continuous new scenery on each side. Preserve original image centered with every pixel in the middle two thirds unchanged. Output 2500x941 or equivalent ultra-wide aspect ratio. The empty playing table MUST now be smaller horizontally within this wide frame: far corners at (33%,30%) and (67%,30%), near corners at (20%,86%) and (80%,86%). Keep its exact size vertically, cross seam, doodles and perspective unchanged. Continue the classroom seamlessly with more golden window panes, soft green curtain, wooden desks, chair and sunlit tiled floor on left, small classroom bookshelf, additional desk, chair and floor with warm shadows on right. Match original hand drawn outlines, proportions and light. Do not duplicate objects or mirror. No cropping top and bottom. No people, no game UI, no marbles, no words, no borders, no blur. Wide full bleed.
