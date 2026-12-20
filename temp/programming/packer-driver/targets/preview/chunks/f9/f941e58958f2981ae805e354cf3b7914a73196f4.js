System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, Node, Label, Color, Graphics, UITransform, Layers, Menu, _crd, ink, cream, gold, cyan, orange, center, mid, near;

  function _reportPossibleCrUseOfSound(extras) {
    _reporterNs.report("Sound", "./Sound", _context.meta, extras);
  }

  _export("Menu", void 0);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      Node = _cc.Node;
      Label = _cc.Label;
      Color = _cc.Color;
      Graphics = _cc.Graphics;
      UITransform = _cc.UITransform;
      Layers = _cc.Layers;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "01bf5O/yrFLDIp7a7PNRKbe", "Menu", undefined);

      __checkObsolete__(['Node', 'Label', 'Color', 'Graphics', 'UITransform', 'Layers']);

      ink = new Color(39, 21, 27);
      cream = new Color(255, 251, 220);
      gold = new Color(255, 211, 54);
      cyan = new Color(91, 226, 255);
      orange = new Color(255, 143, 53);
      center = 836;
      mid = 470.5;

      near = (a, b, r) => Math.abs(a - b) <= r;

      _export("Menu", Menu = class Menu {
        constructor(parent, sound, change, gameHit, gameClick) {
          this.home = true;
          this.settings = false;
          this.canvas = void 0;
          this.words = [];
          this.count = 0;
          this.finger = -1;
          this.slider = -1;
          this.down = null;
          this.inside = false;
          this.travel = 0;
          this.released = -1;
          this.releaseDepth = 0;
          this.pending = false;
          this.originX = 0;
          this.originY = 0;
          this.scale = 1;
          this.offset = 0;
          this.width = 1672;
          this.height = 941;
          this.sound = sound;
          this.change = change;
          this.gameHit = gameHit;
          this.gameClick = gameClick;
          var n = new Node('Classroom menus');
          n.layer = Layers.Enum.UI_2D;
          n.parent = parent;
          n.addComponent(UITransform);
          this.canvas = n.addComponent(Graphics);
          this.draw();
        }

        resize(w, h) {
          this.width = w;
          this.height = h;
          this.draw();
        }

        depth(key) {
          return key === this.down ? this.travel : 0;
        }

        transform(key, x, y, draw) {
          var d = this.depth(key);
          this.originX = x;
          this.originY = y;
          this.scale = 1 - d * .085;
          this.offset = d * 9;
          draw();
          this.scale = 1;
          this.offset = 0;
        }

        tx(x) {
          return this.originX + (x - this.originX) * this.scale;
        }

        ty(y) {
          return this.originY + (y - this.originY) * this.scale + this.offset;
        }

        text(str, x, y, size, c, edge, angle, outline) {
          if (c === void 0) {
            c = cream;
          }

          if (edge === void 0) {
            edge = 0;
          }

          if (angle === void 0) {
            angle = 0;
          }

          if (outline === void 0) {
            outline = ink;
          }

          var l = this.words[this.count++];

          if (!l) {
            var n = new Node('Lettering');
            n.parent = this.canvas.node;
            n.layer = Layers.Enum.UI_2D;
            n.addComponent(UITransform);
            l = n.addComponent(Label);
            l.isBold = true;
            this.words.push(l);
          }

          l.node.active = true;
          l.node.setPosition(this.tx(x) - center, mid - this.ty(y));
          l.node.setScale(this.scale, this.scale, 1);
          l.node.angle = angle;
          l.fontSize = size;
          l.lineHeight = size + edge * 2 + 8;
          l.string = str;
          l.color = c;
          l.enableOutline = edge > 0;
          l.outlineWidth = edge;
          l.outlineColor = outline;
        }

        box(x, y, w, h, r, c) {
          var g = this.canvas;
          g.fillColor = c;
          w *= this.scale;
          h *= this.scale;
          g.roundRect(this.tx(x) - center - w / 2, mid - this.ty(y) - h / 2, w, h, r * this.scale);
          g.fill();
        }

        dot(x, y, r, c) {
          var g = this.canvas;
          g.fillColor = c;
          g.circle(this.tx(x) - center, mid - this.ty(y), r * this.scale);
          g.fill();
        }

        poly(p, c) {
          var g = this.canvas;
          g.fillColor = c;
          g.moveTo(this.tx(p[0]) - center, mid - this.ty(p[1]));

          for (var i = 2; i < p.length; i += 2) g.lineTo(this.tx(p[i]) - center, mid - this.ty(p[i + 1]));

          g.close();
          g.fill();
        }

        star(x, y, r, c) {
          this.poly([x, y - r, x + r * .24, y - r * .23, x + r * .84, y, x + r * .24, y + r * .23, x, y + r, x - r * .24, y + r * .23, x - r * .84, y, x - r * .24, y - r * .23], c);
        }

        button(x, y, w, h, c) {
          this.box(x, y + 7 - this.offset * .45, w + 16, h + 25 - this.offset, 32, ink);
          this.box(x, y + 6 - this.offset * .45, w, h + 10 - this.offset, 25, c === gold ? new Color(229, 106, 27) : new Color(18, 99, 157));
          this.box(x, y - 3, w, h - 6, 24, c);
          if (this.offset > 0) this.box(x, y - 3, w, h - 6, 24, new Color(120, 48, 12, this.offset * 5));
          this.box(x, y - h / 2 + 9, w - 42, 6, 3, new Color(255, 255, 244, 175));
        }

        gear(x, y, r, c) {
          var p = [];

          for (var i = 0; i < 32; i++) {
            var a = (i + .5) * Math.PI / 16,
                k = r * (i % 4 < 2 ? 1 : .76);
            p.push(x + k * Math.cos(a), y + k * Math.sin(a));
          }

          this.poly(p, c);
        }

        draw() {
          this.canvas.clear();
          this.count = 0;
          if (this.settings) this.panel();else if (this.home) this.cover();else {
            this.transform('gear', 268, 852, () => {
              this.dot(268, 852, 58, ink);
              this.dot(268, 852, 51, cream);
              this.dot(268, 852, 46, new Color(43, 44, 58));
              this.gear(268, 852, 35, gold);
              this.dot(268, 852, 12, ink);
            });
          }

          for (var i = this.count; i < this.words.length; i++) this.words[i].node.active = false;
        }

        cover() {
          var _this = this;

          // Slanted comic masthead, with a second ink layer for the extrusion.
          var burst = [332, 253, 453, 212, 374, 144, 547, 161, 499, 54, 703, 126, 795, 35, 851, 111, 1072, 42, 1042, 112, 1297, 78, 1206, 173, 1352, 209, 1175, 266, 1249, 328, 1046, 297, 1014, 382, 862, 320, 727, 406, 674, 329, 446, 381, 520, 292];

          var _loop = function _loop(scale) {
            _this.poly(burst.map((v, i) => {
              var origin = i % 2 ? 224 : center;
              return origin + (v - origin) * scale;
            }), c);
          };

          for (var [scale, c] of [[1, ink], [.953, cream], [.91, orange]]) {
            _loop(scale);
          }

          var chars = ['疯', '狂', '弹', '珠'];

          var _loop2 = function _loop2(layer) {
            chars.forEach((ch, i) => {
              var x = 540 + 197 * i,
                  y = 243 - i * 13;

              _this.text(ch, x + (layer === 0 ? 5 : 0), y + (layer === 0 ? 14 : 0), 183, layer === 0 ? ink : i < 2 ? gold : cyan, [18, 13, 3][layer], [10, 3, 9, 1][i], layer === 2 ? cream : ink);
            });
          };

          for (var layer = 0; layer < 3; layer++) {
            _loop2(layer);
          }

          for (var [_x, _y] of [[398, 119], [1264, 282], [430, 298], [1154, 67], [582, 500], [1088, 590]]) {
            this.star(_x, _y, 31, ink);
            this.star(_x, _y, 23, gold);
          }

          this.transform('start', 836, 545, () => {
            this.button(center, 545, 440, 122, gold);
            this.poly([674, 515, 674, 573, 721, 544], ink);
            this.text('开始对战', 865, 541, 64, ink);
          });
          this.transform('settings', 836, 719, () => {
            this.button(center, 719, 336, 92, cyan);
            this.gear(723, 717, 27, ink);
            this.dot(723, 717, 9, cyan);
            this.text('声音设置', 867, 715, 45, ink);
          });
        }

        panel() {
          var _this2 = this;

          var board = new Color(29, 70, 65),
              mute = new Color(146, 161, 147);
          this.box(center, mid, this.width + 4, this.height + 4, 1, new Color(24, 14, 27, 156));
          this.box(center, 480, 1070, 676, 44, ink);
          this.box(center, 470, 1050, 656, 36, new Color(200, 114, 55));
          this.box(center, 461, 1048, 638, 34, new Color(248, 183, 101));
          this.box(center, 463, 1002, 596, 23, ink);
          this.box(center, 467, 986, 578, 19, board);
          this.text('声音设置', center, 249, 62, cream, 4);
          this.star(657, 248, 20, gold);
          this.star(1015, 248, 20, gold);

          var _loop3 = function _loop3() {
            var y = 375 + i * 151,
                on = _this2.sound.enabled[i],
                n = _this2.sound.levels[i],
                c = on ? i ? gold : cyan : mute;

            _this2.text(i ? '游戏音效' : '背景音乐', 514, y, 43, cream);

            _this2.box(823, y, 373, 37, 18, ink);

            _this2.box(823, y, 358, 22, 11, new Color(86, 112, 101));

            if (n > 0) _this2.box(648 + 1.75 * n, y, 3.5 * n, 22, Math.min(11, n), c);
            var x = 648 + 3.5 * n;
            if (_this2.slider === i) _this2.dot(x, y, 41, new Color(255, 255, 255, 100));

            _this2.dot(x, y, 31, ink);

            _this2.dot(x, y, 25, cream);

            _this2.dot(x, y, 18, c);

            _this2.dot(x - 5, y - 6, 6, cream);

            _this2.text(n + '%', 1068, y, 34, c);

            _this2.transform(i ? 'effects' : 'music', 1204, y, () => {
              _this2.box(1204, y, 140, 76, 38, ink);

              _this2.box(1204, y, 128, 64, 32, c);

              _this2.dot(1204 + (on ? 31 : -31), y, 26, cream);

              _this2.text(on ? '开' : '关', 1204 + (on ? -26 : 26), y, 32, ink);
            });
          };

          for (var i = 0; i < 2; i++) {
            _loop3();
          }

          if (this.home) {
            this.transform('done', 836, 676, () => {
              this.button(center, 676, 308, 87, gold);
              this.text('完成', center, 672, 45, ink);
            });
          } else {
            this.transform('home', 652, 676, () => {
              this.button(652, 676, 286, 87, cyan);
              this.text('返回主页', 652, 672, 42, ink);
            });
            this.transform('done', 1020, 676, () => {
              this.button(1020, 676, 286, 87, gold);
              this.text('继续游戏', 1020, 672, 42, ink);
            });
          }

          this.box(1180, 742, 90, 13, 5, cream);
          this.box(1254, 742, 42, 13, 5, gold);
        }

        open(settings) {
          this.settings = settings;
          if (settings) this.sound.pauseEffects();
          this.draw();
        }

        setHome(value) {
          this.home = value;
          this.settings = false;
          this.change(value);
          this.draw();
        }

        hit(x, y) {
          if (this.settings) {
            if (near(x, 1204, 85)) {
              if (near(y, 375, 63)) return 'music';
              if (near(y, 526, 63)) return 'effects';
            }

            if (near(y, 676, 63)) {
              if (near(x, this.home ? center : 1020, this.home ? 170 : 160)) return 'done';
              if (!this.home && near(x, 652, 160)) return 'home';
            }

            return null;
          }

          if (this.home) {
            if (near(x, center, 238) && near(y, 545, 77)) return 'start';
            if (near(x, center, 187) && near(y, 719, 63)) return 'settings';
            return null;
          }

          return Math.hypot(x - 268, y - 852) < 68 ? 'gear' : this.gameHit(x, y);
        }

        activate(key) {
          switch (key) {
            case 'start':
              this.setHome(false);
              break;

            case 'home':
              this.setHome(true);
              break;

            case 'done':
              this.open(false);
              break;

            case 'settings':
            case 'gear':
              this.open(true);
              break;

            case 'music':
            case 'effects':
              {
                var i = key === 'music' ? 0 : 1;
                this.sound.enabled[i] = !this.sound.enabled[i];
                this.sound.adjust();
                this.sound.save();
                if (i) this.sound.preview();
                break;
              }

            default:
              this.gameClick(key);
          }
        }

        finish() {
          var key = this.down,
              click = this.pending;
          this.down = null;
          this.travel = 0;
          this.released = -1;
          this.pending = false;
          if (click) this.activate(key);
          this.draw();
        }

        update(dt) {
          if (!this.down) return;
          var old = this.travel;

          if (this.released < 0) {
            var target = this.inside ? 1 : 0;
            this.travel = target + (old - target) * Math.exp(-dt / .026);
            if (Math.abs(target - this.travel) < .005) this.travel = target;
          } else {
            // Even when down and up arrive in the same frame, draw the full press once.
            var f = Math.min(1, this.released / .14);
            this.released += dt;
            this.travel = this.releaseDepth * (1 - f) * (1 - f) * Math.cos(f * 5.2);

            if (f === 1 || this.pending && f >= .65) {
              this.finish();
              return;
            }
          }

          if (old !== this.travel) this.draw();
        }

        press(id, x, y) {
          if (this.finger !== -1 || this.pending) return true;
          if (this.down) this.finish();

          if (this.settings && near(x, 823, 207)) {
            for (var i = 0; i < 2; i++) if (near(y, 375 + i * 151, 63)) {
              this.finger = id;
              this.slider = i;
              this.move(id, x, y);
              this.draw();
              return true;
            }
          }

          var key = this.hit(x, y);
          if (!key) return this.home || this.settings;
          this.down = key;
          this.inside = true;
          this.finger = id;
          this.travel = .52;
          this.draw();
          return true;
        }

        move(id, x, y) {
          if (this.finger !== id) return false;

          if (this.down) {
            this.inside = this.hit(x, y) === this.down;
            return true;
          }

          if (this.slider < 0) return false;
          var n = Math.min(100, Math.max(0, Math.round((x - 648) / 3.5)));

          if (n !== this.sound.levels[this.slider]) {
            this.sound.levels[this.slider] = n;
            this.sound.adjust();
            this.draw();
          }

          return true;
        }

        end(id, point) {
          if (this.finger !== id) return false;
          this.finger = -1;

          if (this.slider >= 0) {
            if (point && this.slider === 1) this.sound.preview();
            this.slider = -1;
            this.sound.save();
            this.draw();
            return true;
          }

          var key = this.down;
          if (!key) return false;

          if (point && this.hit(point.x, point.y) === key) {
            this.travel = 1; // Keep navigation on screen for the rebound. Skills remain immediately usable.

            if (key === 'fire' || key === 'steel' || key === 'music' || key === 'effects') this.activate(key);else this.pending = true;
          }

          this.releaseDepth = this.travel;
          this.released = 0;
          this.draw();
          return true;
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=f941e58958f2981ae805e354cf3b7914a73196f4.js.map