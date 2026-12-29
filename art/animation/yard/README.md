# 第四章 · 奶奶家的院子

[五人设定稿](lineup.png) · [游戏图集](../../../assets/chapter4/yardmates.jpg)

| 关卡 | 对手 | 动作原图 |
| --- | --- | --- |
| 16 | 村口二狗 | [ergou.png](ergou.png) |
| 17 | 隔壁小芳 | [fang.png](fang.png) |
| 18 | 放牛娃 | [herder.png](herder.png) |
| 19 | 城里来的表哥 | [cousin.png](cousin.png) |
| 20 | 孩子王 | [king.png](king.png) |

上排从左到右依次为待机、瞄准、蓄力、弹指，下排为紧张、吃惊、抱头哭、举拳庆祝。猜拳特写取自待机帧。执行 `node pack.cjs`，通过 FFmpeg 生成四列十行的图集，单帧 224 × 224 像素，含四像素绿幕边距。微信第四章分包只带合并后的 JPEG。

## 动作图生成记录

使用内置 imagegen，参考图依次为[第四章设定稿](lineup.png)和[第二章动作模板](../shop/soda.png)。以下是五次生成使用的提示词，将 [CHARACTER] 替换成对应角色的描述。

Make a production sprite sheet for our original Chinese school marbles game. Reference 1 is our approved character lineup. Use ONLY ONE character from reference 1 in every frame: [CHARACTER] Reference 2 is the exact grid, pose, expression, style and crop template. Replace the reference 2 girl entirely with the specified character from reference 1. Wide 2:1 landscape image, precisely 4 columns by 2 rows of EIGHT waist-up sprites of that one kid facing the viewer. Equal sized SQUARE cells. Solid PURE #00ff00 green chroma key background covering every edge and all gutters. No gridlines, shadows, text, labels, effects, other characters, frame or scenery. Each sprite completely inside its cell with a clear green margin on ALL sides, centered horizontally at 12.5%,37.5%,62.5%,87.5%, vertically at 25% and 75%. Large head tiny torso cut flat across waist, thick black ink outlines, clean high contrast cel shading, warm golden highlights, playful energetic cartoon emotions. Keep same costume, facial features and scale throughout. No bright green on characters. Follow template reading order. TOP ROW: 1 confident idle smile, facing straight at camera both eyes open, 2 aiming with one eye squinting, fingers pinching, 3 wind up to flick a marble hand pulled back and grimacing clenched teeth, 4 strong finger flick toward viewer shouting. BOTTOM ROW: 1 nervous sweating fists clasped, 2 wide shocked eyes open mouth both hands spread, 3 crying hard big blue tears both hands on head, 4 overjoyed smiling eyes closed mouth open with one triumphant fist up. Only front facing half-body views. No legs, no back views.

- **ergou** TOP LEFT mischievous village boy with spiky short black tousled hair, tanned face with brown mud marks on cheeks, a missing front tooth, teal-and-cream striped tank top. In idle pose only hold a teal marble at his chest.
- **fang** TOP CENTER cheerful girl with short straight bangs and two black braided pigtails tied with red bows and yellow daisy print dress with white rounded collar. In idle pose only holding a small red wooden spinning top at chest level.
- **herder** BOTTOM LEFT young cowherd with large round golden woven straw hat with a frayed brim on his head in EVERY POSE, indigo Chinese short sleeved traditional shirt with frog buttons. In idle pose only he chews a small stalk of foxtail grass and holds a watermelon slice at his chest.
- **cousin** BOTTOM CENTER stylish older cousin, black center-parted hair with violet streak and large purple over-ear headphones always worn over both ears, sporty purple jacket with white racer stripes. In idle pose only one hand touching headphones.
- **king** RIGHTMOST boss: a completely BALD boy, perfectly rounded smooth bald head, thick confident black eyebrows, cheeky grin, tan skin, plain white sleeveless undershirt. Absolutely no hair. In idle pose only one hand holding a tan palm leaf fan by his shoulder, other hand shows a small glass marble with a watermelon core.

