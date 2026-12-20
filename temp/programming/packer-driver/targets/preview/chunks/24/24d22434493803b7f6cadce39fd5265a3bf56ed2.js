System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, MeshRenderer, Node, utils, Pose, Sculpt, _crd, skin, ink, hair, blue, navy, white, pi;

  function bluePlayer(parent, mat) {
    var meshes = [];

    function bone(name, parent, x, y, z, build) {
      if (x === void 0) {
        x = 0;
      }

      if (y === void 0) {
        y = 0;
      }

      if (z === void 0) {
        z = 0;
      }

      var node = new Node(name);
      node.parent = parent;
      node.setPosition(x, y, z);

      if (build) {
        var _g = new Sculpt();

        build(_g);
        var renderer = node.addComponent(MeshRenderer);
        renderer.mesh = utils.createMesh(_g);
        meshes.push(renderer.mesh);
        renderer.setSharedMaterial(mat, 0);
      }

      return node;
    }

    var root = bone('Blue • courtside', parent);
    var body = bone('Jacket', root, 0, 0, 0, g => {
      g.oval(blue, 0, -104, 0, 55, 68, 43, 0, 2);
      g.oval(white, 13, -107, 4, 47, 63, 42);
      g.oval(navy, 18, -110, 45, 3, 50, 2);
      g.oval(0xffd576, 18, -84, 48, 4, 8, 2);
      g.oval(navy, 0, -64, 1, 51, 20, 49, 0, 2);
      g.oval(blue, 0, -59, 1, 52, 17, 50);
      g.oval(skin, 0, -51, 0, 28, 25, 29);
    });
    var head = bone('Head', body, 0, 0, 0, g => {
      g.oval(skin, 0, 0, 0, 81, 74, 75, 0, 2.4, 24, 14);

      for (var i of [-1, 1]) {
        g.oval(skin, 78 * i, -16, 0, 17, 22, 14, -i * .27, 2);
        g.oval(0xd97456, 81 * i, -16, 11, 8, 13, 4, -i * .29);
        g.oval(skin, 78 * i, -21, 13, 6, 8, 4);
      }

      g.oval(hair, 0, 29, -15, 86, 65, 77, 0, 2.2, 16, 10); // Swept locks rise from the crown and fan out past the band.

      var _loop = function _loop() {
        var a = j * pi / 6,
            s = Math.sin(a),
            c = Math.cos(a);
        var height = 31 + 13 * Math.sin(4 * a + .3);
        g.surface(j % 3 ? hair : 0x492b32, (u, b) => {
          var w = 31 * (1 - b ** 1.35),
              h = u * 2 * pi;
          var radial = 56 + 39 * b + w * .62 * Math.cos(h);
          var side = w * Math.sin(h) - 40 * b;
          return [s * radial + c * side, 50 + b * height, c * radial - s * side];
        }, 8, 3, 1.65);
      };

      for (var j = 0; j < 12; j++) {
        _loop();
      }

      var _loop2 = function _loop2(_i2) {
        g.surface(hair, (u, b) => {
          var r = 37 * (1 - b * b);
          return [_i2 * 33 + r * Math.sin(u * 2 * pi) - 30 * b * b, 63 + b * (42 - 12 * _i2 * _i2), r * Math.cos(u * 2 * pi) + 14 * b];
        }, 8, 3, 1.8);
      };

      for (var _i2 = -1; _i2 <= 1; _i2++) {
        _loop2(_i2);
      }

      for (var _i3 of [-1, 1]) g.oval(hair, 78 * _i3, 10, 13, 8, 26, 15, -_i3 * .12);

      var _loop3 = function _loop3(lo, hi, r) {
        g.surface(col, (a, b) => {
          var h = 2 * pi * a,
              t = lo + b * (hi - lo),
              R = 85 + r + 2 * Math.sin(pi * t);
          return [R * Math.sin(h), 14 + 32 * t + 4 * Math.cos(h) - 4 * Math.sin(h), -3 + (R - 4) * Math.cos(h)];
        }, 24, 4);
      };

      for (var [lo, hi, r, col] of [[0, 1, 0, navy], [.09, .93, 1, blue], [.82, .91, 1.35, 0x659fff]]) {
        _loop3(lo, hi, r);
      }

      g.oval(navy, -84, 20, -12, 13, 13, 12, 0, 1.6);
      g.oval(blue, -105, 25, -18, 31, 9, 8, -.28, 1.6);
      g.oval(blue, -103, 8, -16, 25, 8, 7, .48, 1.6);
      g.oval(skin, 0, -23, 74, 4, 3, 3);

      for (var _i4 of [-1, 1]) for (var _j = 0; _j < 3; _j++) {
        var x = 42 + _j * 4;
        g.oval(0xe87b5e, _i4 * x, -27, 75 * Math.sqrt(1 - (x / 81) ** 2 - (27 / 74) ** 2) + 1, 1.25, 4, 1.25, -.38);
      }
    });
    var eyes = [-1, 1].map(i => {
      var pivot = bone('Temple ' + i, head);
      pivot.setRotationFromEuler(0, i * 22, 0);
      var eye = bone('Eye ' + i, pivot, 0, -10, 71, g => {
        g.oval(ink, 0, 0, 0, 18, 17, 5, 0, 0, 16);
        g.oval(white, 0, 0, 1, 16.5, 15.5, 5, 0, 0, 16);
        g.oval(ink, 3, -1, 5, 7.4, 13, 3);
        g.oval(white, 5, 5, 8, 2.6, 3, 1);
      });
      var brow = bone('Brow ' + i, pivot, 0, 1, 78, g => g.oval(ink, 0, 0, 0, 24, 5, 3));
      var closed = bone('Lid ' + i, pivot, 0, -9, 74, g => {
        for (var d of [-1, 1]) g.oval(ink, d * 7, 0, 0, 10, 2.6, 2, -d * .38);
      });
      return {
        eye,
        brow,
        i,
        closed
      };
    });
    var mouth = bone('Mouth', head, 0, -41, 62, g => {
      g.oval(ink, 0, 0, 0, 14, 11, 3);
      g.oval(0xf07465, 0, -4, 2, 9, 5, 2);
      g.oval(white, 0, 5, 2, 10, 3, 2);
    });
    mouth.setRotationFromEuler(33, 0, 0);
    var arms = [-1, 1].map(i => {
      var near = i < 0;
      var shoulder = bone('Sleeve ' + i, body, i * 39, -88, near ? 21 : -12, g => {
        g.oval(blue, 27, 0, 0, 47, 25, 25, 0, 2.1);

        for (var h of [11, 18]) g.oval(white, 27, h, Math.sqrt(625 - h * h) - 1, 27, 2.2, 3);
      });
      var elbow = bone('Elbow ' + i, shoulder, 57, 0, 0, g => {
        g.oval(blue, 27, 0, 0, 44, 22, 22, 0, 2);

        for (var h of [10, 16]) g.oval(white, 25, h, Math.sqrt(484 - h * h) - 1, 27, 2.2, 3);

        g.oval(navy, 59, 0, 0, 12, 23, 23, 0, 1.6);
        g.oval(blue, 61, 0, 0, 11, 20, 20);
      });
      var hand = bone('Wrist ' + i, elbow, 75, 0, 0, g => {
        g.oval(skin, 12, 0, 0, 26, 22, 22, 0, 2);

        for (var j = 0; j < 3; j++) g.oval(skin, 29 - j * 3, -j * 9, 7, 13, 8, 13, -.18, 1.2);

        g.oval(skin, 17, 10, 18, 19, 10, 9, -.4, 1.5);
      });
      var finger = bone('Index ' + i, hand, 23, 10, 0, g => g.oval(skin, 12, 0, 0, 19, 8, 9, 0, 1.4));
      var tip = bone('Fingertip ' + i, finger, 23, 0, 0, g => g.oval(skin, 8, 0, 0, 14, 7.5, 8, 0, 1.4));
      return {
        shoulder,
        elbow,
        hand,
        finger,
        tip,
        near
      };
    });
    var lean = 0,
        draw = 0,
        snap = 0,
        cheer = 0,
        fear = 0,
        loss = 0,
        turn = 0;

    function play(m, t, dt, power, bearing) {
      var pose = m.pose,
          aim = pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Sight || pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Windup;

      var mix = function mix(a, b, s) {
        if (s === void 0) {
          s = 15;
        }

        return a + (b - a) * (1 - Math.exp(-s * dt));
      };

      lean = mix(lean, +aim);
      draw = mix(draw, aim ? power : 0, 21);
      snap = mix(snap, +(pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Flick), pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Flick ? 42 : 14);
      fear = mix(fear, pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Flinch ? 1 : pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Worry ? .48 : 0);
      loss = mix(loss, +(pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Loss));
      cheer = mix(cheer, +(pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
        error: Error()
      }), Pose) : Pose).Cheer));
      turn = mix(turn, bearing);
      var breath = Math.sin(t * 3);
      body.setRotationFromEuler(0, 0, -lean * 7 + fear * 9 + loss * 12 + m.angle * .5);
      head.setPosition(lean * 10 - 7 * fear, breath * 1.7 - 5 * draw, 0);
      head.setRotationFromEuler(-20 + 6 * lean + 13 * loss - 10 * cheer, 31 + turn * 13 + 5 * lean - 10 * fear, -3 - lean * 5 + 3 * Math.sin(t * 2) + loss * 10);
      var blink = Math.min(1, Math.abs(t % 3.6 - 2.65) * 12);

      for (var {
        eye,
        brow,
        i,
        closed
      } of eyes) {
        closed.active = blink < .23 || cheer > .58 || loss > .58;
        eye.active = !closed.active;
        eye.setScale(1, Math.max(.07, blink * (1 - .32 * draw - .91 * cheer - .93 * loss)), 1);
        brow.setRotationFromEuler(0, 0, i * (29 + draw * 6 - 51 * fear - 40 * loss - 20 * cheer));
        brow.setPosition(0, 1 + fear * 10 + cheer * 4 + loss * 4 - draw * 3, 78);
      }

      mouth.setScale(1 - .45 * fear, .14 + .87 * fear + .76 * cheer + .57 * loss + .35 * snap, 1);

      for (var {
        near,
        shoulder,
        elbow,
        hand,
        finger,
        tip
      } of arms) {
        var raise = cheer + loss * .85;
        shoulder.setRotationFromEuler(0, near ? -49 : -12, near ? -24 + fear * 12 - raise * 60 : -18 + lean * 10 + snap * 26 + raise * 76 - draw * 12);
        elbow.setRotationFromEuler(0, near ? 67 : 10, near ? 38 + 6 * lean - 10 * draw + fear * 8 - raise * 22 : 38 + 14 * draw - 40 * snap + fear * 26 - raise * 19);
        hand.setRotationFromEuler(0, 0, near ? -14 : -22 - 23 * draw + 19 * snap);
        finger.setRotationFromEuler(0, 0, near ? -5 : 6 + lean * 11 + draw * 33 + snap * 16);
        tip.setRotationFromEuler(0, 0, near ? -118 : -112 + lean * 86 - draw * 104 + snap * 110);
      }
    }

    return {
      root,
      play,

      destroy() {
        meshes.forEach(m => m.destroy());
        mat.destroy();
      }

    };
  }

  function _reportPossibleCrUseOfMotion(extras) {
    _reporterNs.report("Motion", "./Acting", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPose(extras) {
    _reporterNs.report("Pose", "./Acting", _context.meta, extras);
  }

  _export("bluePlayer", bluePlayer);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      MeshRenderer = _cc.MeshRenderer;
      Node = _cc.Node;
      utils = _cc.utils;
    }, function (_unresolved_2) {
      Pose = _unresolved_2.Pose;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "46ae4OJyypArphuG9OKADRh", "Blue", undefined);

      __checkObsolete__(['Material', 'MeshRenderer', 'Node', 'utils']);

      skin = 0xffbd82;
      ink = 0x291727;
      hair = 0x392430;
      blue = 0x255bcb;
      navy = 0x152c62;
      white = 0xfff6df;
      pi = Math.PI; // Each rigid bone owns one indexed mesh. UV stores packed RGB and outline flag.

      Sculpt = class Sculpt {
        constructor() {
          this.positions = [];
          this.normals = [];
          this.uvs = [];
          this.indices = [];
        }

        surface(color, fn, n, k, line, round) {
          if (n === void 0) {
            n = 12;
          }

          if (k === void 0) {
            k = 7;
          }

          if (line === void 0) {
            line = 0;
          }

          if (round === void 0) {
            round = false;
          }

          var start = this.positions.length / 3;

          for (var j = 0; j <= k; j++) for (var i = 0; i <= n; i++) {
            var _a = i / n,
                _b = j / k,
                p = fn(_a, _b);

            var u = [0, 0, 0],
                v = fn(_a, _b + (_b === 1 ? -.0001 : .0001));
            var t = fn(_a, Math.max(.0001, Math.min(.9999, _b))),
                s = fn(_a + .0001, Math.max(.0001, Math.min(.9999, _b)));

            for (var h = 0; h < 3; h++) {
              u[h] = s[h] - t[h];
              v[h] = (v[h] - p[h]) * (_b === 1 ? -1 : 1);
            }

            var x = u[1] * v[2] - u[2] * v[1],
                y = u[2] * v[0] - u[0] * v[2],
                z = u[0] * v[1] - u[1] * v[0],
                l = Math.hypot(x, y, z) || 1;
            this.positions.push(...p);
            this.normals.push(x / l, y / l, z / l);
            this.uvs.push(color >> 8, color & 255);
            var m = start + j * (n + 1) + i;

            if (j < k && i < n) {
              if (!round || j > 0) this.indices.push(m, m + 1, m + n + 1);
              if (!round || j < k - 1) this.indices.push(m + 1, m + n + 2, m + n + 1);
            }
          }

          if (line) {
            var count = (k + 1) * (n + 1);

            for (var _i = start; _i < start + count; _i++) {
              for (var _h = _i * 3; _h < _i * 3 + 3; _h++) {
                this.positions.push(this.positions[_h] + line * this.normals[_h]);
                this.normals.push(this.normals[_h]);
              }

              this.uvs.push(-1, 0);

              var _m = _i + count;

              if ((_i - start) % (n + 1) < n && _i < start + k * (n + 1)) {
                if (!round || _i >= start + n + 1) this.indices.push(_m, _m + n + 1, _m + 1);
                if (!round || _i < start + (k - 1) * (n + 1)) this.indices.push(_m + 1, _m + n + 1, _m + n + 2);
              }
            }
          }
        }

        oval(c, x, y, z, w, h, d, r, line, n, k) {
          if (r === void 0) {
            r = 0;
          }

          if (line === void 0) {
            line = 0;
          }

          if (n === void 0) {
            n = 8;
          }

          if (k === void 0) {
            k = 5;
          }

          if (Math.max(w, h, d) < 15) {
            n = 6;
            k = 4;
          }

          this.surface(c, (a, b) => {
            var v = (b - .5) * pi,
                u = 2 * pi * a,
                X = w * Math.sin(u) * Math.cos(v),
                Y = h * Math.sin(v);
            return [x + X * Math.cos(r) - Y * Math.sin(r), y + X * Math.sin(r) + Y * Math.cos(r), z + d * Math.cos(u) * Math.cos(v)];
          }, n, k, line, true);
        }

      };

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=24d22434493803b7f6cadce39fd5265a3bf56ed2.js.map