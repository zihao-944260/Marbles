System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, _crd;

  function schoolSupplies(world, layout, shadow) {
    if (shadow === void 0) {
      shadow = false;
    }

    var positions = [],
        indices = [],
        uvs = [],
        normals = [];
    var ink = 0x271d2a,
        cream = 0xfff1bd;

    var _loop = function _loop(p) {
      function vertex(_ref, color, k) {
        var [x, y, z] = _ref;

        if (k === void 0) {
          k = 1;
        }

        var a = world(p.x + p.c * x - p.s * y, p.y + p.s * x + p.c * y, z);
        positions.push(a.x, a.y, a.z);
        uvs.push(0, 0);
        normals.push((color >> 16) * k / 255, (color >> 8 & 255) * k / 255, (color & 255) * k / 255);
        return positions.length / 3 - 1;
      }

      function ring(w, h, r, z, x, y) {
        if (x === void 0) {
          x = 0;
        }

        if (y === void 0) {
          y = 0;
        }

        var pts = [];

        for (var i = 0; i < 4; i++) {
          for (var j = 0; j <= 7; j++) {
            var a = (i + j / 7) * Math.PI / 2;
            pts.push([x + (i === 0 || i === 3 ? w - r : r - w) + Math.cos(a) * r, y + (i < 2 ? h - r : r - h) + Math.sin(a) * r, z]);
          }
        }

        return pts;
      }

      function face(pts, color) {
        var start = positions.length / 3;
        pts.forEach((v, i) => {
          vertex(v, color);
          if (i > 1) indices.push(start, start + i - 1, start + i);
        });
      }

      function band(low, high, color, shade) {
        if (shade === void 0) {
          shade = true;
        }

        var a = low.map((v, i) => {
          var ang = (Math.floor(i / 8) + i % 8 / 7) * Math.PI / 2;
          var k = shade ? .79 - .19 * Math.cos(ang) - .09 * Math.sin(ang) : 1;
          return [vertex(v, color, k), vertex(high[i], color, k)];
        });
        a.forEach((_ref2, i) => {
          var [l, h] = _ref2;
          var [m, n] = a[(i + 1) % a.length];
          indices.push(l, m, h, h, m, n);
        });
      }

      if (shadow) {
        for (var i = 0; i < 3; i++) face(ring(p.w + 3 * i, p.h + 3 * i, p.r + 3 * i, 1 + i * .05, 8 + 8 * i, 5 + 5 * i), 0x361626);

        return 0; // continue
      }

      if (p.kind === 'eraser') {
        var col = p.tint;

        for (var [lo, hi, r, c] of [[1, 5, 35, ink], [5, 28, 36, 0xdebea4], [28, 32, 36, ink]]) band(ring(r, 54 + r, r, lo), ring(r, 54 + r, r, hi), c);

        face(ring(36, 90, 36, 32), ink);
        face(ring(33, 87, 33, 33), 0xffeaca);

        var wrap = z => ring(38, 41, 5, z);

        band(wrap(2), wrap(34), col);
        face(wrap(34), ink);
        face(ring(35, 38, 3, 35), col);

        for (var _y of [-28, 28]) face(ring(34, 2, 1, 36, 0, _y), cream);

        face(ring(21, 6, 2, 36), cream);
        return 0; // continue
      }

      if (p.kind === 'books') {
        // Bound spines, exposed page edges, staggered covers and a subject sticker.
        var covers = p.count === 3 ? [0x3285ba, 0xffab36, 0xe64e42] : [0xea6141, 0x397bcc];

        var _loop2 = function _loop2() {
          var h = 2 + j * 24,
              k = j === 1 ? -1 : 1,
              col = p.tint || covers[j];

          var edge = z => ring(91, 67, 7, h + z, k * 3, k * 2);

          var pages = z => ring(87, 63, 5, h + z, k * 3, k * 2);

          band(edge(0), edge(3), ink);
          band(edge(3), edge(6), col);
          band(pages(6), pages(17), 0xffedbc);
          band(pages(11), pages(12), 0xc38655);
          band(edge(17), edge(22), col);
          band(edge(22), edge(24), ink);
          face(edge(24), ink);
          face(ring(87, 63, 5, h + 24.7, k * 3, k * 2), col);
          var x = -87 + k * 3,
              y = 66 + k * 2;
          face([[x, y, h + 3], [x + 12, y, h + 3], [x + 12, y, h + 21], [x, y, h + 21]], col);
        };

        for (var j = 0; j < p.count; j++) {
          _loop2();
        }

        var _z = p.count * 24 + 3;

        face(ring(3, 60, 2, _z, -70, 0), 0xffc46b);
        face(ring(44, 19, 4, _z, 9, -21), ink);
        face(ring(41, 16, 3, _z + 1, 9, -21), cream);

        for (var _x of [-8, 26]) {
          face(ring(10, 2, 1, _z + 2, _x, -21), ink);
          if (_x < 0) face(ring(2, 10, 1, _z + 2, _x, -21), ink);
        }

        for (var [_r, _c] of [[23, ink], [19, 0xffcf34], [11, 0xfff6d6]]) face(ring(_r, _r, _r, _z + 1 + (23 - _r) * .1, 44, 26), _c);

        for (var _y2 of [17, 29]) face(ring(26, 2, 1, _z, -23, _y2), cream);

        return 0; // continue
      }

      if (p.kind === 'tape') {
        var loop = (r, z) => ring(r, r, r, z);

        for (var [base, top, color] of [[1, 5, ink], [5, 13, 0xff8b1b], [13, 34, 0xffbc27], [34, 37, cream], [37, 40, ink]]) band(loop(57, base), loop(57, top), color);

        band(loop(29, 1), loop(29, 40), 0xa9623f);

        for (var [a, b, _c2] of [[57, 53, ink], [53, 49, cream], [49, 37, 0xffc536], [37, 33, 0xfff4c2], [33, 29, ink]]) band(loop(a, 40), loop(b, 40), _c2, false);

        for (var _i = 0; _i < 12; _i++) {
          var _a = _i * Math.PI / 6;

          face([_a, _a + .088, _a + .088, _a].map((t, j) => [(j < 2 ? 39 : 47) * Math.cos(t), (j < 2 ? 39 : 47) * Math.sin(t), 41]), 0xee6633);
        }

        return 0; // continue
      }

      var shape = (inset, z) => ring(p.w - inset, p.h - inset, p.r - inset, z);

      for (var [_lo, _hi, _base, _top, _c3] of [[1, 5, 4, 1, ink], [5, 12, 1, 1, 0x165683], [12, 30, 1, 1, 0x26afa9], [30, 35, 1, 1, ink], [35, 42, 0, 0, 0x185889], [42, 49, 0, 3, 0x48e1db]]) band(shape(_base, _lo), shape(_top, _hi), _c3);

      face(shape(3, 49), ink);
      face(shape(7, 50), 0x8df5e5);
      face(shape(10, 51), 0x1ec2bb); // Racing stripe, inset name tag and foil star sticker.

      for (var [_x2, w, _c4] of [[52, 14, cream], [75, 4, 0xff5a3c]]) face([[_x2, -42, 52], [_x2 + w, -42, 52], [_x2 + w - 28, 42, 52], [_x2 - 28, 42, 52]], _c4);

      face(ring(32, 15, 5, 52, -78, -12), ink);
      face(ring(29, 12, 3, 53, -78, -12), cream);

      for (var _j = 0; _j < 2; _j++) face(ring(21 - _j * 6, 1.8, 1, 54, -79 - _j * 5, -15 + _j * 8), 0x45536a);

      var _loop3 = function _loop3(_r2, _z2) {
        function point(i) {
          var a = i * Math.PI / 5 - 1.38,
              d = i % 2 ? _r2 * .51 : _r2;
          return [d * Math.cos(a) - 4, d * Math.sin(a), _z2];
        }

        for (var _i2 = 0; _i2 < 10; _i2++) face([[-4, 0, _z2], point(_i2), point(_i2 + 1)], _c5);
      };

      for (var [_r2, _z2, _c5] of [[39, 54, ink], [33, 55, cream], [27, 56, 0xffbd11]]) {
        _loop3(_r2, _z2);
      }

      for (var [_w, _y3, _lo2, _hi2, _c6] of [[22, 54, 12, 42, ink], [18, 55, 16, 39, 0xffc42f], [15, 56, 31, 37, cream], [10, 56, 19, 23, 0xb26228]]) face([[-_w, _y3, _lo2], [_w, _y3, _lo2], [_w, _y3, _hi2], [-_w, _y3, _hi2]], _c6);
    },
        _ret;

    for (var p of layout) {
      _ret = _loop(p);
      if (_ret === 0) continue;
    }

    return {
      positions,
      indices,
      uvs,
      normals
    };
  }

  function _reportPossibleCrUseOfProp(extras) {
    _reporterNs.report("Prop", "./Dynamics", _context.meta, extras);
  }

  _export("schoolSupplies", schoolSupplies);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "2178faCHJpH5J4zER37ThrW", "Stationery", undefined); // Small enamel objects built in desk coordinates. Pack unlit colours in the
      // normal channel so all the solid pieces can share a single mesh and material.


      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=a197af29c750e0cfac0015daf3ebd25d4d311ff6.js.map