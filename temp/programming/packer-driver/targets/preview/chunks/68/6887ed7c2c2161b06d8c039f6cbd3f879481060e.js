System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, Node, Color, Graphics, Label, UITransform, Layers, Sprite, SpriteFrame, view, Teacher, _crd, black, paper, red, clamp, headline;

  function layer(parent, name) {
    var n = new Node(name);
    n.layer = Layers.Enum.UI_2D;
    n.parent = parent;
    n.addComponent(UITransform);
    return n;
  }

  function polygon(g, c) {
    g.fillColor = c;
    g.moveTo(arguments.length <= 2 ? undefined : arguments[2], arguments.length <= 3 ? undefined : arguments[3]);

    for (var i = 2; i < (arguments.length <= 2 ? 0 : arguments.length - 2); i += 2) g.lineTo(i + 2 < 2 || arguments.length <= i + 2 ? undefined : arguments[i + 2], i + 1 + 2 < 2 || arguments.length <= i + 1 + 2 ? undefined : arguments[i + 1 + 2]);

    g.close();
    g.fill();
  } // Each character is drawn on a 100 x 100 grid, then projected onto the pennant.


  function drawTitle(parent) {
    return headline.map((strokes, i) => {
      var left = [-580, -378, -200, -49][i],
          width = [187, 164, 139, 108][i];
      var n = layer(parent, '老师来了'[i]),
          g = n.addComponent(Graphics);
      var center = left + width / 2;
      n.setPosition(center, 10 + .045 * center);

      for (var stroke of strokes) {
        var pts = [];

        for (var j = 0; j < stroke.length; j += 2) {
          var x = left + width * stroke[j] / 100;
          pts.push(x - center, .045 * (x - center) + (1 - stroke[j + 1] / 50) * .255 * (202 - x));
        }

        polygon(g, black, ...pts);
      }

      return n;
    });
  }

  _export("Teacher", void 0);

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      Node = _cc.Node;
      Color = _cc.Color;
      Graphics = _cc.Graphics;
      Label = _cc.Label;
      UITransform = _cc.UITransform;
      Layers = _cc.Layers;
      Sprite = _cc.Sprite;
      SpriteFrame = _cc.SpriteFrame;
      view = _cc.view;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "f130fsrP/NMC7uO4TU8xhek", "Teacher", undefined);

      __checkObsolete__(['Node', 'Color', 'Graphics', 'Label', 'UITransform', 'Layers', 'Sprite', 'SpriteFrame', 'Texture2D', 'view']);

      black = new Color(10, 8, 13);
      paper = new Color(255, 249, 224);
      red = new Color(247, 12, 29);

      clamp = v => Math.min(1, Math.max(0, v));

      headline = [// 老
      [[8, 10, 68, 10, 60, 24, 8, 24], [31, 0, 49, 0, 49, 38, 31, 38], [1, 31, 99, 31, 99, 46, 1, 46], [79, 2, 98, 2, 71, 36, 38, 63, 2, 80, 2, 61, 29, 49, 55, 29], [24, 58, 42, 51, 42, 84, 79, 84, 79, 75, 97, 70, 97, 91, 88, 100, 34, 100, 24, 91], [39, 65, 85, 48, 94, 60, 41, 79]], // 师
      [[1, 13, 13, 13, 13, 68, 1, 68], [18, 1, 33, 1, 33, 71, 20, 99, 1, 99, 18, 66], [37, 3, 100, 3, 100, 18, 37, 18], [60, 15, 76, 15, 76, 100, 60, 100], [37, 27, 92, 27, 99, 34, 99, 82, 92, 89, 79, 89, 79, 75, 85, 75, 85, 42, 51, 42, 51, 89, 37, 89]], // 来
      [[5, 10, 95, 10, 95, 24, 5, 24], [41, 0, 59, 0, 59, 100, 41, 100], [1, 46, 99, 46, 99, 61, 1, 61], [8, 28, 25, 28, 35, 44, 17, 44], [75, 28, 93, 28, 82, 44, 65, 44], [34, 59, 54, 59, 24, 91, 1, 100, 1, 82, 15, 77], [46, 59, 66, 59, 85, 77, 99, 82, 99, 100, 76, 91]], // 了
      [[2, 2, 98, 2, 98, 20, 61, 53, 61, 91, 52, 100, 16, 100, 10, 82, 40, 82, 40, 40, 66, 20, 2, 20]]];

      _export("Teacher", Teacher = class Teacher {
        constructor(parent, texture) {
          this.stage = void 0;
          this.field = void 0;
          this.burst = void 0;
          this.banner = void 0;
          this.actor = void 0;
          this.shine = void 0;
          this.letters = [];
          this.time = 0;
          this.due = 0;
          this.stage = layer(parent, 'Classroom alert');
          this.field = layer(this.stage, 'Speed lines');
          var bg = this.field.addComponent(Graphics);
          polygon(bg, red, -1200, -600, 1200, -600, 1200, 600, -1200, 600);
          var dark = new Color(185, 0, 23);

          for (var i = 0; i < 42; i++) {
            var a = i * 2 * Math.PI / 42,
                x = Math.cos(a),
                y = Math.sin(a),
                r = 180 + i % 5 * 65;
            polygon(bg, i % 3 ? dark : black, 420 + x * r, y * r, 420 + x * 1950, y * 1950, 420 + x * 1950 - y * 112, y * 1950 + x * 112);
          }

          for (var sign of [-1, 1]) {
            polygon(bg, black, -1200, sign * 555, 1200, sign * 265, 1200, sign * 600, -1200, sign * 600);
            polygon(bg, paper, -1200, sign * 520, 740, sign * 303, 1200, sign * 215, 1200, sign * 247);

            for (var _i = 0; _i < 32; _i++) for (var j = 0; j < 9; j++) {
              bg.circle(sign * (1170 - _i * 20), sign * (490 - j * 20 + _i * 3), 8 - j * .82);
            }

            bg.fillColor = dark;
            bg.fill();
          }

          this.burst = layer(this.stage, 'Impact stars');
          var stars = this.burst.addComponent(Graphics);

          for (var [_x, _y, _r] of [[0, 0, 580], [-1100, 334, 114], [-878, -345, 85], [410, 260, 98]]) {
            for (var [k, color] of [[1, black], [.96, paper], [.89, black], [.72, red], [.65, black]]) {
              var pts = [];

              for (var _i2 = 0; _i2 < 10; _i2++) {
                var _a = 1.27 + _i2 * Math.PI / 5,
                    d = _r * k * (_i2 % 2 ? .48 : 1);

                pts.push(_x + d * Math.cos(_a), _y + d * Math.sin(_a));
              }

              polygon(stars, color, ...pts);
            }
          }

          this.banner = layer(this.stage, 'Shout');
          var g = this.banner.addComponent(Graphics);
          polygon(g, black, -1650, 519, 245, 20, -1650, -657);
          polygon(g, paper, -1650, 492, 202, 19, -1650, -620);
          polygon(g, black, -1650, 464, -604, 208, -604, -240, -1650, -590);

          for (var _y2 of [-165, -70, 25, 120]) {
            polygon(g, paper, -604, _y2, -732, _y2 * 1.16, -710, _y2 * 1.16 - 26, -1360, _y2 * 2, -1360, _y2 * 2 + 22, -749, _y2 * 1.16 - 5, -772, _y2 * 1.16 + 17, -604, _y2 + 14);
          }

          polygon(g, black, -594, 222, -603, 299, -275, 213, -319, 149);
          polygon(g, red, -583, 227, -590, 285, -294, 208, -324, 162);
          var alert = layer(this.banner, 'Warning').addComponent(Label);
          alert.string = 'W A R N I N G';
          alert.fontSize = 27;
          alert.lineHeight = 35;
          alert.isBold = true;
          alert.color = black;
          alert.node.setPosition(-449, 220);
          alert.node.angle = -14;
          polygon(g, black, 108, 35, 114, 22, 129, 21, 117, 11, 120, -3, 108, 5, 95, -3, 98, 11, 87, 21, 102, 22);
          this.letters = drawTitle(this.banner);
          this.actor = layer(this.stage, 'Teacher');
          var sprite = this.actor.addComponent(Sprite),
              frame = new SpriteFrame();
          frame.texture = texture;
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          sprite.spriteFrame = frame;
          this.actor.getComponent(UITransform).setContentSize(808, 877);
          this.shine = layer(this.actor, 'Lens flash');
          this.shine.setPosition(-153, 240);
          this.shine.angle = 18;
          var star = this.shine.addComponent(Graphics);
          polygon(star, Color.WHITE, -145, 0, -9, 7, 0, 68, 9, 7, 145, 0, 9, -7, 0, -68, -9, -7);
          this.stage.active = false;
        }

        reset() {
          this.stage.active = false;
          this.due = 2 + Math.floor(Math.random() * 3);
        }

        get active() {
          return this.stage.active;
        }

        betweenRounds(round) {
          if (round !== this.due) return;
          this.due = 0;
          this.time = 0;
          this.stage.active = true;
          this.update(0);
        }

        update(dt) {
          var t = this.time += dt;

          if (t >= 1.55) {
            this.stage.active = false;
            return;
          }

          var enter = 1 - clamp(t / .21),
              exit = clamp((t - 1.34) / .21);
          var {
            width,
            height
          } = view.getVisibleSize();
          var span = Math.max(width, 1672);
          this.field.setScale(span / 1672, height / 941, 1);
          this.field.setPosition(span * (exit ** 3 - enter ** 3), 0);
          var slide = 1 - clamp((t - .07) / .24);
          this.burst.setPosition(442 + span * (slide ** 3 - exit ** 3), 0);
          this.burst.angle = 12 * t - 10;
          this.banner.setPosition(-span * (enter ** 3 + exit ** 3), -8);
          this.banner.setScale(1.25, 1.25, 1);
          this.actor.setPosition(492 + span * (slide ** 3 + exit ** 3) - 26 * t, -65 - 97 * slide);
          this.actor.angle = -7 * slide + 2 * t;
          this.letters.forEach((n, i) => {
            var p = clamp((t - .11 - i * .035) / .14);
            var k = p + .42 * Math.sin(p * Math.PI);
            n.setScale(k, k, 1);
          });
          var glint = Math.sin(Math.PI * clamp((t - .41) / .36));
          this.shine.setScale(glint, glint, 1);
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=6887ed7c2c2161b06d8c039f6cbd3f879481060e.js.map