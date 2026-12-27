# 弹珠玻璃材质

当前 [Glass.effect](../assets/resources/Glass.effect) 只读取薄荷花纹饰，并叠加流动的花粉。金龙、海浪、奶糖、猫眼、彩虹、星河、熔岩、红方丝带均由着色器实时计算。

金龙沿珠内的弯曲轨迹追逐光珠，游动时的弯曲从颈部传到尾鳍，触须、下颌与前爪分别摆动。龙鳞按脊线排列，明暗随游动位置改变。速度和摆幅由每颗球的滚动、旋转与碰撞驱动。

原始美术使用内置 imagegen 工具生成九宫格。游戏使用 [marbles.jpg](../assets/resources/marbles.jpg)，导出为 1024 × 1024 JPEG，使用 FFmpeg -q:v 3。最后一颗为对手专用。坐标使用生成原图的 1254 × 1254 像素空间。

## 生成提示词

Create ONE production-ready square sprite atlas for a premium hand-painted anime schoolyard marble game. Exactly 9 separate perfect glass spheres in a perfectly regular 3 columns x 3 rows grid, identical diameter, orthographic straight-on. All on solid pure black, black stays outside each circle, no ground or shadows or particles outside. No text, dividers, frames or labels. Each marble fills 86% of its square cell, ample even black gutters. All circles completely visible and truly round.
Art direction: luminous collectible toy glass marbles, incredibly desirable, punchy colorful Japanese anime game item illustration with polished painterly facets and caustics. Translucent thick clear glass shell, saturated deep darks with intensely lit interiors, optically curved razor sharp rim of light, small bright white window reflection at 10 o'clock, smaller pinpoint reflections, bright refracted crescent lower right. Each contains a SINGLE distinct bold iconic handblown glass inclusion, easy to read at tiny sizes, NOT busy. Strong depth with thin darker transparent inner edge. All designs confined entirely INSIDE their sphere. Each looks different but from same family.
Exact order, left to right:
Top row: (1) vivid ocean BLUE cobalt clear glass with dynamic sky cyan and white curling foamy ocean wave inside, tiny bubbles. (2) transparent deep emerald mint green, one stylized large five-petaled luminous pale mint-white flower with golden center suspended in green glass vines. (3) soft opaque milky ivory pearl, thick caramel butterscotch and ivory cream ribbons twisted around each other like candy, tiny glints.
Middle row: (4) honey amber golden cat's eye glass marble, brilliant vertical glowing lemon gold narrow tapered streak in a rich orange amber field with silky fine rays. (5) opalescent soda pink translucent glass, a single clearly defined curved candy rainbow stripe streams diagonally through it, floating bubbles. (6) midnight indigo galaxy, luminous spiral of purple and electric turquoise stars wrapped around one bright golden four-point star.
Bottom row: (7) charcoal obsidian volcanic glass with JAGGED glowing molten ORANGE fissures, dark dominant. (8) legendary rich deep teal jade glass with an unmistakable detailed gilded Chinese dragon head in profile and curled gold body sweeping around the inside, golden horns and flowing whiskers. (9) translucent brilliant cherry scarlet RED ruby glass with crimson silky twisting red ribbons and vermilion caustics, a color counterpart to the first blue marble.
Keep every sphere identical in size with consistent specular lights. Pure black flat background. Square 1:1.
