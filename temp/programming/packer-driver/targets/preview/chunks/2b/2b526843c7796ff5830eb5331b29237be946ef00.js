System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, _crd, R, tick, speed;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function advance(b, h) {
    if (b.fall) {
      b.fall += h;
      b.x += b.vx * h;
      b.y += b.vy * h;
      return;
    }

    var v = speed(b);

    if (v) {
      // Rolling resistance reaches rest in finite time, including the last slow turn.
      var f = Math.max(0, 1 - h * (1.04 + 480 / v));
      b.x += b.vx * h * (1 + f) / 2;
      b.y += b.vy * h * (1 + f) / 2;
      b.vx *= f;
      b.vy *= f;
    } // The core briefly slips after a flick or impact before gripping the wood.


    var dx = b.vx - b.rollX,
        dy = b.vy - b.rollY;
    var grip = Math.min(1, 22000 * h / (Math.hypot(dx, dy) || 1));
    b.rollX += dx * grip;
    b.rollY += dy * grip;
    b.spin *= 1 - 5 * h;
    if (Math.abs(b.spin) < .015) b.spin = 0;
    if (Math.abs(b.x) > 600 + .036 * (b.y + 442) || b.y < -442 || b.y > 480) b.fall = .001;
  } // Rounded ends of the two erasers, modelled as vertical capsules.


  function rubber(b, hit) {
    var x = b.x - Math.sign(b.x) * 580,
        y = b.y - Math.max(0, Math.min(108, b.y));
    var d = Math.hypot(x, y);
    if (d >= R + 38 || !d) return;
    var u = x / d,
        w = y / d;
    b.x += u * (R + 38 - d);
    b.y += w * (R + 38 - d);
    var v = -b.vx * u - b.vy * w;
    if (v <= 0) return;
    b.vx += 1.76 * v * u;
    b.vy += 1.76 * v * w;
    b.spin += .12 * (b.vy * u - b.vx * w) / R;
    hit(b, null, v, b.x - u * R, b.y - w * R);
  }

  function collide(a, b, heavy, hit) {
    var x = b.x - a.x,
        y = b.y - a.y;
    var d = Math.hypot(x, y);
    if (d >= 2 * R) return;
    x = d ? x / d : 1;
    y = d ? y / d : 0;
    var m = a === heavy ? 2.5 : 1,
        n = b === heavy ? 2.5 : 1;
    var push = (2 * R - d) / (m + n);
    a.x -= push * x * n;
    a.y -= push * y * n;
    b.x += push * x * m;
    b.y += push * y * m;
    var va = a.vx * x + a.vy * y,
        vb = b.vx * x + b.vy * y,
        v = va - vb;
    if (v <= 0) return; // Softer low-speed taps, lively high-speed rebounds, limited tangential friction.

    var impulse = (1.55 + .39 * Math.min(1, v / 480)) * v / (m + n);
    var slip = (a.vy - b.vy) * x - (a.vx - b.vx) * y + R * (a.spin + b.spin);
    var tangent = Math.max(-.055 * impulse, Math.min(.055 * impulse, slip / (3.5 * (m + n))));
    var ix = x * impulse - y * tangent,
        iy = y * impulse + x * tangent;
    a.vx -= ix * n;
    a.vy -= iy * n;
    b.vx += ix * m;
    b.vy += iy * m;
    a.spin -= 2.5 * tangent * n / R;
    b.spin -= 2.5 * tangent * m / R;
    hit(va >= -vb ? b : a, va >= -vb ? a : b, v, (a.x + b.x) / 2, (a.y + b.y) / 2);
  } // Half-extents on the desk. The same rounded profiles drive mesh and contacts.


  function prop(kind, x, y, angle, count) {
    if (angle === void 0) {
      angle = 0;
    }

    if (count === void 0) {
      count = 3;
    }

    var [w, h, r, bounce] = kind === 'books' ? [94, 69, 8, .55] : kind === 'case' ? [131, 53, 19, .84] : kind === 'tape' ? [57, 57, 57, .68] : [38, 92, 38, .76];
    var c = Math.cos(angle),
        s = Math.sin(angle);
    var mass = kind === 'books' ? count * 1.42 : kind === 'case' ? 3.4 : kind === 'eraser' ? 2.3 : 1.75;
    return {
      kind,
      x,
      y,
      w,
      h,
      r,
      bounce,
      count,
      c,
      s,
      mass,
      angle,
      vx: 0,
      vy: 0,
      omega: 0,
      fall: 0,
      family: 0,
      tier: 0,
      z: 0,
      tint: 0,
      support: 0,
      settling: false,
      ex: Math.abs(c) * (w - r) + Math.abs(s) * (h - r) + r,
      ey: Math.abs(s) * (w - r) + Math.abs(c) * (h - r) + r
    };
  }

  function clearance(p, b) {
    var dx = b.x - p.x,
        dy = b.y - p.y;
    return Math.hypot(Math.max(0, Math.abs(dx * p.c + dy * p.s) - p.w + p.r), Math.max(0, Math.abs(dy * p.c - dx * p.s) - p.h + p.r)) - p.r;
  }

  function valid(p, layout, balls) {
    if (Math.abs(p.x) + p.ex > 503 || p.y - p.ey < -348 || p.y + p.ey > 364) return false; // Keep at least a marble's diameter of space between the projected bounds.

    if (layout.some(q => Math.abs(p.x - q.x) < p.ex + q.ex + 96 && Math.abs(p.y - q.y) < p.ey + q.ey + 96)) return false;
    return balls.every(b => clearance(p, b) > R + 24 && (p.kind !== 'books' || clearance(p, {
      x: b.x,
      y: b.y + 42
    }) > R + 14));
  }

  function arrange(balls, previous, random) {
    if (previous === void 0) {
      previous = [];
    }

    if (random === void 0) {
      random = Math.random;
    }

    var count = random() < .4 ? 2 : 1;
    var best = [];

    for (var pass = 0; pass < 12; pass++) {
      var layout = [-563, 563].map((x, i) => {
        var y = random() * 370 - 155;
        if (previous[i] && Math.abs(previous[i].y - y) < 65) y += y < 30 ? 116 : -116;
        return prop('eraser', x, y);
      });

      var _loop = function _loop(_kind) {
        if (layout.length === 4 + count) return 1; // break

        var _loop2 = function _loop2() {
          var p = prop(_kind, random() * 890 - 445, random() * 572 - 280, _kind === 'tape' ? 0 : (random() - .5) * 1.08, random() < .5 ? 2 : 3);
          if (pass < 8 && previous.some(q => q.kind === _kind && Math.hypot(q.x - p.x, q.y - p.y) < 108)) return 0; // continue

          if (valid(p, layout, balls)) {
            layout.push(p);
            return 1; // break
          }
        },
            _ret;

        for (var trial = 0; trial < 120; trial++) {
          _ret = _loop2();
          if (_ret === 0) continue;
          if (_ret === 1) break;
        }
      };

      for (var _kind of ['case', 'books', 'tape', 'books']) {
        if (_loop(_kind)) break;
      }

      if (layout.length > best.length) best = layout;
      if (layout.length === 4 + count && layout.some(p => p.kind === 'tape')) return layout;
    }

    return best;
  }

  function movingProps(layout) {
    return layout.some(p => p.fall ? p.fall < .34 : p.vx !== 0 || p.vy !== 0 || p.omega !== 0 || p.settling);
  }

  function bookColor(count, i) {
    return count === 3 ? [0x3285ba, 0xffab36, 0xe64e42][i] : [0xea6141, 0x397bcc][i];
  } // Divide the stack's momentum between the individual covers. Opposite lateral
  // kicks fan the upper and lower books out without teleporting any of them.


  function scatter(p, layout, nx, ny, impulse) {
    var n = p.count,
        group = layout.indexOf(p) + 1;

    var base = _extends({}, p),
        spread = Math.min(540, impulse * .185);

    for (var i = 0; i < n; i++) {
      var k = 2 * i / (n - 1) - 1;
      var book = i === 0 ? p : _extends({}, base);
      book.count = 1;
      book.mass = base.mass / n;
      book.family = group;
      book.tier = i;
      book.tint = bookColor(n, i);
      book.z = i * 27;
      book.vx = base.vx * (1 + .36 * k) - ny * k * spread;
      book.vy = base.vy * (1 + .36 * k) + nx * k * spread;
      book.omega = base.omega + k * spread * .007;
      if (i) layout.push(book);
    }
  }

  function obstacles(b, hit, layout, heavy) {
    if (heavy === void 0) {
      heavy = null;
    }

    var touched = false;
    var length = layout.length;

    for (var i = 0; i < length; i++) {
      var p = layout[i];
      if (p.fall) continue;
      var dx = b.x - p.x,
          dy = b.y - p.y;
      if (dx * dx + dy * dy > (p.w + p.h + R) ** 2) continue;

      var _x = dx * p.c + dy * p.s,
          _y = dy * p.c - dx * p.s;

      var w = p.w - p.r,
          h = p.h - p.r,
          reach = R + p.r;

      var u = _x - Math.max(-w, Math.min(w, _x)),
          _v = _y - Math.max(-h, Math.min(h, _y));

      var d = Math.hypot(u, _v);
      if (d >= reach - .0001) continue;

      if (d > 0) {
        u /= d;
        _v /= d;
      } else if (w - Math.abs(_x) < h - Math.abs(_y)) {
        u = _x < 0 ? -1 : 1;
        d = Math.abs(_x) - w;
      } else {
        _v = _y < 0 ? -1 : 1;
        d = Math.abs(_y) - h;
      }

      var nx = u * p.c - _v * p.s,
          ny = u * p.s + _v * p.c;
      var m = b === heavy ? 2.5 : 1,
          inv = 1 / m + 1 / p.mass;
      var push = (reach - d + .0002) / inv;
      b.x += nx * push / m;
      b.y += ny * push / m;
      p.x -= nx * push / p.mass;
      p.y -= ny * push / p.mass;
      touched = true;
      var arm = dx * ny - dy * nx,
          invI = 3 / (p.mass * (p.w * p.w + p.h * p.h));

      var _speed = (p.vx - b.vx) * nx + (p.vy - b.vy) * ny + p.omega * arm;

      if (_speed <= 0) continue;
      var impulse = (1 + p.bounce * Math.min(1, _speed / 140)) * _speed / (inv + arm * arm * invI);
      b.vx += impulse * nx / m;
      b.vy += impulse * ny / m;
      p.vx -= impulse * nx / p.mass;
      p.vy -= impulse * ny / p.mass;
      p.omega -= arm * impulse * invI;
      var tangent = (b.vy - p.vy) * nx - (b.vx - p.vx) * ny;
      var spin = Math.max(-impulse, Math.min(impulse, tangent));
      b.spin += .10 * spin / R;
      if (p.kind === 'tape') p.omega += .24 * spin / p.r;
      if (p.kind === 'books' && p.count > 1 && impulse > 940 + 120 * (p.count - 2)) scatter(p, layout, nx, ny, impulse);
      hit(b, null, _speed, b.x - R * nx, b.y - R * ny, p.kind);
    }

    return touched;
  }

  function slide(layout) {
    for (var p of layout) {
      if (p.fall) {
        if (p.fall < .34) p.fall += tick;else continue;
      }

      p.x += p.vx * tick;
      p.y += p.vy * tick;
      if (!p.fall && (p.y < -442 || p.y > 480 || Math.abs(p.x) > 600 + .036 * (p.y + 442))) p.fall = tick;

      var _v2 = Math.hypot(p.vx, p.vy);

      if (_v2) {
        var drag = p.kind === 'tape' ? 590 : p.kind === 'eraser' ? 1230 : p.kind === 'books' ? 920 : 820;
        var f = Math.max(0, 1 - tick * (1.36 + drag / _v2));
        p.vx *= f;
        p.vy *= f;
      }

      if (p.omega) {
        p.omega = Math.max(-8, Math.min(8, p.omega));
        p.angle += p.omega * tick;
        p.c = Math.cos(p.angle);
        p.s = Math.sin(p.angle);
        p.omega = Math.sign(p.omega) * Math.max(0, Math.abs(p.omega) * (1 - 3 * tick) - 2.8 * tick);
      }
    }
  }

  function extent(p, x, y) {
    return Math.abs(x * p.c + y * p.s) * (p.w - p.r) + Math.abs(y * p.c - x * p.s) * (p.h - p.r) + p.r;
  } // Separating axes of the two rectangular cores, plus the shortest corner axis.


  function pair(a, b) {
    var dx = b.x - a.x,
        dy = b.y - a.y;
    if (dx * dx + dy * dy > (a.w + a.h + b.w + b.h) ** 2) return false;
    var depth = Infinity,
        nx = 0,
        ny = 0;

    function axis(x, y) {
      var d = dx * x + dy * y,
          overlap = extent(a, x, y) + extent(b, x, y) - Math.abs(d);
      if (overlap <= .001) return false;

      if (overlap < depth) {
        depth = overlap;
        nx = d < 0 ? -x : x;
        ny = d < 0 ? -y : y;
      }

      return true;
    }

    if (!axis(a.c, a.s) || !axis(-a.s, a.c) || !axis(b.c, b.s) || !axis(-b.s, b.c)) return false; // Project the nearest pair of core corners for rounded ends and circular tape.

    var best = Infinity,
        cx = 0,
        cy = 0;

    for (var i = 0; i < (a.kind === 'tape' ? 1 : 4); i++) {
      var u = (i & 1 ? 1 : -1) * (a.w - a.r),
          _v3 = (i & 2 ? 1 : -1) * (a.h - a.r);

      var _x2 = dx - u * a.c + _v3 * a.s,
          _y2 = dy - u * a.s - _v3 * a.c;

      for (var j = 0; j < (b.kind === 'tape' ? 1 : 4); j++) {
        var h = (j & 1 ? 1 : -1) * (b.w - b.r),
            k = (j & 2 ? 1 : -1) * (b.h - b.r);
        var rx = _x2 + h * b.c - k * b.s,
            ry = _y2 + h * b.s + k * b.c,
            d = rx * rx + ry * ry;

        if (d < best) {
          best = d;
          cx = rx;
          cy = ry;
        }
      }
    }

    if (best > 1e-8 && !axis(cx / Math.sqrt(best), cy / Math.sqrt(best))) return false;

    if (a.family && a.family === b.family) {
      // Books sliding across their siblings can overlap at different heights.
      var top = a.tier > b.tier ? a : b;
      top.support = Math.max(top.support, (top === a ? b : a).z + 27);
      return false;
    }

    var inv = 1 / a.mass + 1 / b.mass;
    a.x -= nx * depth / inv / a.mass;
    a.y -= ny * depth / inv / a.mass;
    b.x += nx * depth / inv / b.mass;
    b.y += ny * depth / inv / b.mass;
    var v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;

    if (v > 0) {
      var impulse = 1.28 * v / inv;
      a.vx -= nx * impulse / a.mass;
      a.vy -= ny * impulse / a.mass;
      b.vx += nx * impulse / b.mass;
      b.vy += ny * impulse / b.mass;
    }

    return true;
  }

  function resolve(balls, layout, heavy, hit) {
    for (var pass = 0; pass < 24; pass++) {
      var moved = false;

      for (var i = 0; i < layout.length; i++) {
        var _a = layout[i];
        if (_a.fall) continue;
        _a.support = 0;

        for (var j = 0; j < i; j++) {
          var _b = layout[j];
          if (!_b.fall && pair(_a, _b)) moved = true;
        }
      }

      for (var _i = 0; _i < balls.length; _i++) {
        var _a2 = balls[_i];
        if (_a2.fall) continue;

        for (var _j = 0; _j < _i; _j++) {
          var _b2 = balls[_j];
          if (_b2.fall) continue;
          var dx = _a2.x - _b2.x,
              dy = _a2.y - _b2.y;
          if (dx * dx + dy * dy >= (2 * R - .001) ** 2) continue;
          collide(_a2, _b2, heavy, hit);
          moved = true;
        }

        if (obstacles(_a2, hit, layout, heavy)) moved = true;
      }

      if (!moved) break;
    }

    for (var p of layout) if (p.family && !p.fall) {
      p.z = Math.max(p.support, p.z - 330 * tick);
      p.settling = p.z > p.support;
    }
  }

  _export({
    advance: advance,
    rubber: rubber,
    collide: collide,
    prop: prop,
    clearance: clearance,
    arrange: arrange,
    movingProps: movingProps,
    bookColor: bookColor,
    obstacles: obstacles,
    slide: slide,
    resolve: resolve
  });

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "6dc6f3ooLlBf6aZSJT+gO3E", "Dynamics", undefined);

      // Coordinates and velocities are on the desk plane, in scene units and seconds.
      _export("R", R = 39);

      _export("tick", tick = 1 / 240);

      _export("speed", speed = b => Math.hypot(b.vx, b.vy));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=2b526843c7796ff5830eb5331b29237be946ef00.js.map