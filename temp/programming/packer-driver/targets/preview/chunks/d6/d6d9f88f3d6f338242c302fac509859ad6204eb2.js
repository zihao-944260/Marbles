System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2", "__unresolved_3", "__unresolved_4", "__unresolved_5", "__unresolved_6", "__unresolved_7"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, Teacher, schoolSupplies, Menu, Sound, Match, Planner, Skill, names, maxSpeed, _decorator, Component, Quat, Node, Camera, Rect, MeshRenderer, Material, EffectAsset, resources, Texture2D, primitives, utils, Vec3, Vec4, Layers, view, ResolutionPolicy, Graphics, Color, UITransform, Label, input, Input, Acting, Pose, advance, resolve, arrange, slide, movingProps, bookColor, R, tick, speed, _dec, _class, _crd, ccclass, W, H, F, D, mid, cy, corners, pull, dead, trailCapacity, impactCapacity, Marbles;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function circle(x, y, r) {
    var p = [];

    for (var i = 0; i < 48; i++) {
      var a = i * Math.PI / 24;
      p.push(x + r * Math.cos(a), y + r * Math.sin(a));
    }

    return p;
  } // Project the painted desk onto an inclined plane. Units along its length and width are equal.


  function desk(x, y) {
    var d = D / (1 + (y - cy) / (.75 * F));
    return {
      x: (x - mid) * d / F,
      y: (D - d) * 1.25
    };
  }

  function world(x, y, h) {
    if (h === void 0) {
      h = 0;
    }

    return new Vec3(x, -.6 * y + .8 * h, -D + .8 * y + .6 * h);
  }

  function screen(p) {
    return {
      x: mid - F * p.x / p.z,
      y: cy + F * p.y / p.z,
      k: -F / p.z
    };
  }

  function cut(p) {
    var ids = p.filter((_, i) => i % 2 === 0).map((_, i) => i),
        tri = [];

    var cross = (a, b, c) => (p[2 * b] - p[2 * a]) * (p[2 * c + 1] - p[2 * a + 1]) - (p[2 * b + 1] - p[2 * a + 1]) * (p[2 * c] - p[2 * a]);

    if (ids.reduce((s, i) => s + cross(0, i, (i + 1) % ids.length), 0) < 0) ids.reverse();

    while (ids.length > 2) {
      var i = ids.findIndex((b, j) => {
        var a = ids[(j + ids.length - 1) % ids.length],
            c = ids[(j + 1) % ids.length];
        if (cross(a, b, c) <= 0) return false;
        if (ids.some(t => t !== a && t !== b && t !== c && cross(a, b, t) >= 0 && cross(b, c, t) >= 0 && cross(c, a, t) >= 0)) return false;
        tri.push(a, b, c);
        return true;
      });
      if (i < 0) break;
      ids.splice(i, 1);
    }

    return tri;
  }

  function _reportPossibleCrUseOfTeacher(extras) {
    _reporterNs.report("Teacher", "./Teacher", _context.meta, extras);
  }

  function _reportPossibleCrUseOfschoolSupplies(extras) {
    _reporterNs.report("schoolSupplies", "./Stationery", _context.meta, extras);
  }

  function _reportPossibleCrUseOfMenu(extras) {
    _reporterNs.report("Menu", "./Menu", _context.meta, extras);
  }

  function _reportPossibleCrUseOfGameButton(extras) {
    _reporterNs.report("GameButton", "./Menu", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSound(extras) {
    _reporterNs.report("Sound", "./Sound", _context.meta, extras);
  }

  function _reportPossibleCrUseOfMatch(extras) {
    _reporterNs.report("Match", "./Match", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPlanner(extras) {
    _reporterNs.report("Planner", "./Match", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSkill(extras) {
    _reporterNs.report("Skill", "./Match", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnames(extras) {
    _reporterNs.report("names", "./Match", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmaxSpeed(extras) {
    _reporterNs.report("maxSpeed", "./Match", _context.meta, extras);
  }

  function _reportPossibleCrUseOfActing(extras) {
    _reporterNs.report("Acting", "./Acting", _context.meta, extras);
  }

  function _reportPossibleCrUseOfMotion(extras) {
    _reporterNs.report("Motion", "./Acting", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPose(extras) {
    _reporterNs.report("Pose", "./Acting", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBody(extras) {
    _reporterNs.report("Body", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfadvance(extras) {
    _reporterNs.report("advance", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfresolve(extras) {
    _reporterNs.report("resolve", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfarrange(extras) {
    _reporterNs.report("arrange", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfslide(extras) {
    _reporterNs.report("slide", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmovingProps(extras) {
    _reporterNs.report("movingProps", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbookColor(extras) {
    _reporterNs.report("bookColor", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfProp(extras) {
    _reporterNs.report("Prop", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfR(extras) {
    _reporterNs.report("R", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOftick(extras) {
    _reporterNs.report("tick", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfspeed(extras) {
    _reporterNs.report("speed", "./Dynamics", _context.meta, extras);
  }

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      _decorator = _cc._decorator;
      Component = _cc.Component;
      Quat = _cc.Quat;
      Node = _cc.Node;
      Camera = _cc.Camera;
      Rect = _cc.Rect;
      MeshRenderer = _cc.MeshRenderer;
      Material = _cc.Material;
      EffectAsset = _cc.EffectAsset;
      resources = _cc.resources;
      Texture2D = _cc.Texture2D;
      primitives = _cc.primitives;
      utils = _cc.utils;
      Vec3 = _cc.Vec3;
      Vec4 = _cc.Vec4;
      Layers = _cc.Layers;
      view = _cc.view;
      ResolutionPolicy = _cc.ResolutionPolicy;
      Graphics = _cc.Graphics;
      Color = _cc.Color;
      UITransform = _cc.UITransform;
      Label = _cc.Label;
      input = _cc.input;
      Input = _cc.Input;
    }, function (_unresolved_2) {
      Teacher = _unresolved_2.Teacher;
    }, function (_unresolved_3) {
      schoolSupplies = _unresolved_3.schoolSupplies;
    }, function (_unresolved_4) {
      Menu = _unresolved_4.Menu;
    }, function (_unresolved_5) {
      Sound = _unresolved_5.Sound;
    }, function (_unresolved_6) {
      Match = _unresolved_6.Match;
      Planner = _unresolved_6.Planner;
      Skill = _unresolved_6.Skill;
      names = _unresolved_6.names;
      maxSpeed = _unresolved_6.maxSpeed;
    }, function (_unresolved_7) {
      Acting = _unresolved_7.Acting;
      Pose = _unresolved_7.Pose;
    }, function (_unresolved_8) {
      advance = _unresolved_8.advance;
      resolve = _unresolved_8.resolve;
      arrange = _unresolved_8.arrange;
      slide = _unresolved_8.slide;
      movingProps = _unresolved_8.movingProps;
      bookColor = _unresolved_8.bookColor;
      R = _unresolved_8.R;
      tick = _unresolved_8.tick;
      speed = _unresolved_8.speed;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "b9ef4rkrahGb5ASngYRHv+g", "Marbles", undefined);

      __checkObsolete__(['_decorator', 'Component', 'Quat', 'Node', 'Camera', 'Rect', 'MeshRenderer', 'Material', 'EffectAsset', 'resources', 'Texture2D', 'primitives', 'utils', 'Vec3', 'Vec4', 'Layers', 'view', 'ResolutionPolicy', 'Graphics', 'Color', 'UITransform', 'Label', 'input', 'Input', 'EventTouch']);

      ({
        ccclass
      } = _decorator);
      W = 1672;
      H = 941;
      F = 1310;
      D = 1500;
      mid = W / 2;
      cy = H / 2;

      corners = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];

      pull = 184;
      dead = 12;
      trailCapacity = 36;
      impactCapacity = 28;

      _export("Marbles", Marbles = (_dec = ccclass('Marbles'), _dec(_class = class Marbles extends Component {
        constructor() {
          super(...arguments);
          this.ink = void 0;
          this.atlas = void 0;
          this.paint = void 0;
          this.root = void 0;
          this.acting = new (_crd && Acting === void 0 ? (_reportPossibleCrUseOfActing({
            error: Error()
          }), Acting) : Acting)();
          this.sound = new (_crd && Sound === void 0 ? (_reportPossibleCrUseOfSound({
            error: Error()
          }), Sound) : Sound)();
          this.menu = void 0;
          this.teacher = void 0;
          this.icons = [];
          this.supplies = [];
          this.models = new Map();
          this.propPaint = [];
          this.normal = new Vec3(0, -.8, -.6);
          this.coverTime = 0;
          this.coverActors = [];
          this.actors = [];
          this.audience = [];
          this.redShift = 0;
          this.redGauge = void 0;
          this.startX = 0;
          this.startY = 0;
          this.remainder = 0;
          this.intensity = 0;
          this.moving = false;
          this.delta = new Quat();
          this.axis = new Vec3();
          this.balls = [];
          this.g = void 0;
          this.clock = void 0;
          this.counts = [];
          this.t = 0;
          this.match = new (_crd && Match === void 0 ? (_reportPossibleCrUseOfMatch({
            error: Error()
          }), Match) : Match)();
          this.ai = null;
          this.aimTime = -1;
          this.turnTime = 0;
          this.title = void 0;
          this.summary = void 0;
          this.replay = void 0;
          this.picked = null;
          this.power = (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Normal;
          this.cast = null;
          this.skill = (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Normal;
          this.fired = -10;
          this.impactTime = -10;
          this.impactX = 0;
          this.impactY = 0;
          this.patrolLabel = void 0;
          this.buttons = [];
          this.callout = void 0;
          this.hit = -1;
          this.hx = 0;
          this.hy = 0;
          this.dx = 0;
          this.dy = 0;
          this.extra = 0;
          this.ready = false;
          this.width = 0;
          this.height = 0;
          this.lens = void 0;
          this.panorama = void 0;
          this.scenery = void 0;
          this.viewportHeight = 1;
          this.screenPolicy = -1;
          this.burst = void 0;
          this.touch = -1;
          this.heavy = null;
          this.chalk = [];
          this.chalkIndex = 0;
          this.impactIndex = 0;

          this.contact = (victim, other, v, x, y, kind) => {
            if (v > 35) {
              victim.dustDistance = 0;
              if (other) other.dustDistance = 0;
            }

            if (v < 35) return;
            this.splashChalk(victim, other, v, x, y);
            this.sound.contact(v, !other, kind);
            var p = screen(world(x, y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R)),
                strength = Math.min(1, v / 1350);

            if (this.cast && (victim === this.cast || other === this.cast) && this.t - this.impactTime > .24) {
              this.impactX = p.x;
              this.impactY = p.y;
              this.impactTime = this.t;
            }

            victim.flash = strength;
            if (other) other.flash = strength;
            if (this.t - this.hit < .12 && strength < this.intensity) return;
            this.hx = p.x;
            this.hy = p.y;
            this.hit = this.t;
            this.intensity = strength;
            if (other) this.acting.impact(victim.red, this.t, v, p.x);
          };
        }

        fitScreen() {
          var frame = view.getFrameSize(); // Use landscape coordinates even inside a tall desktop preview window.

          var policy = frame.width <= frame.height ? ResolutionPolicy.SHOW_ALL : frame.width * H < frame.height * W ? ResolutionPolicy.FIXED_WIDTH : ResolutionPolicy.FIXED_HEIGHT; // Match the perspective camera to the UI viewport when SHOW_ALL letterboxes.

          var h = policy === ResolutionPolicy.SHOW_ALL ? frame.width * H / (frame.height * W) : 1;

          if (this.lens && h > 0 && h !== this.viewportHeight) {
            this.viewportHeight = h;
            this.lens.rect = new Rect(0, (1 - h) / 2, 1, h);
          }

          if (policy !== this.screenPolicy) {
            this.screenPolicy = policy;
            view.setDesignResolutionSize(W, H, policy);
          }
        }

        start() {
          this.sound.load(this.node);
          this.fitScreen();
          resources.load('Inked', EffectAsset, (err, ink) => {
            if (err) throw err;
            this.ink = ink;
            resources.load('atlas/texture', Texture2D, (err, atlas) => {
              if (err) throw err;
              this.atlas = atlas;
              resources.load('room/texture', Texture2D, (err, room) => {
                if (err) throw err;
                resources.load(['actors/texture', 'back/texture', 'fans/texture', 'teacher/texture'], Texture2D, (error, textures) => {
                  if (error) throw error;
                  this.init(room, textures);
                });
              });
            });
          });
        }

        material(tex, mode, red) {
          if (mode === void 0) {
            mode = 0;
          }

          if (red === void 0) {
            red = 0;
          }

          var m = new Material();
          m.initialize({
            effectAsset: this.ink,
            technique: mode >= 2 && mode < 4 ? 1 : 0
          });
          m.setProperty('mainTexture', tex);
          m.setProperty('params', new Vec4(mode, red, 0, 1));
          return m;
        }

        mesh(name, mat, positions, uvs, indices) {
          var n = new Node(name);
          n.parent = this.root;
          var normals = positions.map((_, i) => i % 3 === 2 ? 1 : 0);
          var renderer = n.addComponent(MeshRenderer);
          renderer.mesh = utils.createMesh({
            positions,
            uvs,
            indices,
            normals
          });
          renderer.setSharedMaterial(mat, 0);
          return n;
        }

        place(n, x, y, d, k) {
          if (k === void 0) {
            k = 1;
          }

          n.setPosition((x - mid) * d / F, (cy - y) * d / F, -d);
          n.setScale(d / F * k, d / F * k, 1);
        }

        piece(name, p, x, y, d) {
          var xyz = [];

          for (var i = 0; i < p.length; i += 2) xyz.push(p[i] - x, y - p[i + 1], 0);

          var n = this.mesh(name, this.paint, xyz, p.map((v, i) => v / (i % 2 ? H : W)), cut(p));
          this.place(n, x, y, d);
          return n;
        }

        plane(name, m, w, h) {
          return this.mesh(name, m, [-w, -h, 0, w, -h, 0, w, h, 0, -w, h, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 2, 0, 2, 3]);
        }

        label(x, y, size) {
          var n = new Node('Ink');
          n.layer = Layers.Enum.UI_2D;
          n.parent = this.node;
          n.addComponent(UITransform);
          n.setPosition(x - mid, cy - y);
          var l = n.addComponent(Label);
          l.fontSize = size;
          l.lineHeight = size + 6;
          l.isBold = true;
          l.enableOutline = true;
          l.outlineWidth = 5;
          l.outlineColor = new Color(24, 14, 18);
          return l;
        } // A cel pivots about the waist. The desk depth hides the cropped bottom edge.


        cel(name, tex, rows, start, stride, x, y, size, d, badge) {
          if (badge === void 0) {
            badge = -1;
          }

          var mat = this.material(tex, 4);
          var n = this.plane(name, mat, size / 2, size / 2);
          var frame = -1;
          return m => {
            var id = start + m.pose * stride;

            if (id !== frame) {
              mat.setProperty('params', new Vec4(badge < 0 ? 4 : 5, id, rows, Math.max(badge, 0)));
              frame = id;
            }

            var angle = m.angle * Math.PI / 180;
            var arm = badge < 0 ? size * .33 : 0;
            this.place(n, x + m.x - arm * Math.sin(angle), y + m.y + arm * (1 - Math.cos(angle)), d);
            n.angle = m.angle;
            if (name === 'Blue challenger') n.setScale(-d / F, d / F, 1);
          };
        }

        init(room, textures) {
          this.root = new Node('Classroom 3D');
          this.root.parent = this.node.scene;
          var camera = new Node('Table camera');
          camera.parent = this.root;
          var cam = camera.addComponent(Camera);
          this.lens = cam;
          cam.visibility = Layers.Enum.DEFAULT;
          cam.near = 10;
          cam.far = 5000;
          cam.priority = 0;
          cam.fov = 360 / Math.PI * Math.atan(cy / F);
          this.paint = this.material(this.atlas);
          var wood = this.material(room, -2); // The table and backdrop share one painting. Only the camera's visible crop changes.

          this.scenery = this.material(room, -1);
          this.panorama = this.plane('Classroom panorama', this.scenery, mid, cy);
          this.place(this.panorama, mid, cy, 3400);
          var pos = [],
              uv = [],
              idx = [];

          for (var i = 0; i <= 32; i++) {
            var y = 283 + 526 * i / 32;

            for (var x of [413 - 324 * i / 32, 1261 + 324 * i / 32]) {
              var q = desk(x, y),
                  v = world(q.x, q.y);
              pos.push(v.x, v.y, v.z);
              uv.push(x / W, y / H);
            }

            var j = i * 2;
            if (i) idx.push(j - 2, j - 1, j, j, j - 1, j + 1);
          }

          this.mesh('Wood playing surface', wood, pos, uv, idx);
          var front = [];

          for (var [_x, _y] of [[92, 809], [1580, 809], [1580, 871], [92, 871]]) {
            var depth = 1500 / (1 + (809 - cy) / (.75 * F)) + (_y - 809) * .53;
            front.push((_x - mid) * depth / F, (cy - _y) * depth / F, -depth);
          }

          this.mesh('Apron', wood, front, [92 / W, 809 / H, 1580 / W, 809 / H, 1580 / W, 871 / H, 92 / W, 871 / H], [0, 1, 2, 0, 2, 3]);
          var [faces, back, fans] = textures;
          var coverStart = this.root.children.length;
          this.coverActors = [this.cel('Blue challenger', faces, 4, 8, 1, 305, 462, 558, 710), this.cel('Red challenger', faces, 4, 0, 1, 1367, 462, 558, 710)];
          var portraits = this.root.children.slice(coverStart);
          var fieldStart = this.root.children.length;
          var blue = this.cel('Blue player', back, 2, 0, 1, 836, 902, 345, 380);
          var red = this.cel('Red player', faces, 4, 0, 1, 838, 198, 214, 2150);
          var badgeB = this.cel('Blue mood', faces, 4, 8, 1, 90, 78, 122, 300, 0);
          var badgeR = this.cel('Red mood', faces, 4, 0, 1, 1585, 79, 120, 300, 1);
          this.actors = [blue, red, badgeB, badgeR];
          this.audience = [338, 435, 537, 635].map((x, i) => this.cel('Classmate ' + i, fans, 4, i, 4, x, [246, 225, 212, 223][i], [161, 153, 168, 154][i], 2400 + i * 45)); // Near desk edge covers the audience waistlines as they lean over it.

          var lip = [288, 319, 341, 294, 416, 295, 421, 283, 709, 283, 709, 360, 288, 360];
          this.mesh('Spectator desk lip', wood, lip.reduce((v, a, i) => {
            if (!(i % 2)) v.push((a - mid) * 2060 / F, (cy - lip[i + 1]) * 2060 / F, -2060);
            return v;
          }, []), lip.map((v, i) => v / (i % 2 ? H : W)), cut(lip));
          this.piece('Blue gauge', [203, 107, 217, 71, 379, 71, 363, 107], 290, 89, 300);
          this.redGauge = this.piece('Red gauge', [1318, 107, 1333, 71, 1491, 71, 1477, 107], 1403, 89, 300);
          var timer = this.piece('Timer', corners(764, 19, 14, 32), 771, 35, 300);
          this.place(timer, 836, 36, 300);
          timer.setScale(376 * 300 / F / 14, 54 * 300 / F / 32, 1);
          this.icons = [this.piece('Replay', circle(85, 852, 80), 85, 852, 300), this.piece('Fire', circle(1425, 857, 74), 1425, 857, 300), this.piece('Steel', circle(1581, 855, 74), 1581, 855, 300)];
          var hudStart = this.node.children.length;
          this.clock = this.label(836, 36, 35);
          this.counts = [this.label(181, 63, 79), this.label(1485, 63, 79)];
          this.burst = this.label(0, 0, 69);
          this.burst.color = new Color(255, 228, 87);
          this.burst.node.angle = 12;
          var overlay = new Node('Aim and sparks');
          overlay.layer = Layers.Enum.UI_2D;
          overlay.parent = this.node;
          overlay.addComponent(UITransform);
          this.g = overlay.addComponent(Graphics);
          this.patrolLabel = this.label(857, 89, 29);
          this.patrolLabel.color = new Color(255, 233, 150);
          this.buttons = [1425, 1581].map(x => this.label(x, 856, 46));
          this.callout = this.label(1110, 83, 40);
          this.callout.node.angle = 6;
          this.title = this.label(mid, 383, 78);
          this.summary = this.label(mid, 477, 36);
          this.replay = this.label(mid, 587, 43);
          this.replay.string = '再来一局';
          this.replay.outlineWidth = 0;
          this.replay.color = new Color(53, 26, 16);
          var hud = this.node.children.slice(hudStart);
          var sphere = utils.createMesh(primitives.sphere(_crd && R === void 0 ? (_reportPossibleCrUseOfR({
            error: Error()
          }), R) : R, {
            segments: 40
          }));
          var shadows = [0, 1].map(r => this.material(this.atlas, 2, r));

          for (var _i = 0; _i < 9; _i++) {
            var _red = +(_i >= 5),
                mat = this.material(this.atlas, 1, _red);

            var ball = new Node(_red ? 'Ruby' : 'Lagoon');
            ball.parent = this.root;
            var renderer = ball.addComponent(MeshRenderer);
            renderer.mesh = sphere;
            renderer.setSharedMaterial(mat, 0);
            this.balls.push({
              ball,
              shade: this.plane('Caustic', shadows[_red], 71, 48),
              x: 0,
              y: 0,
              vx: 0,
              vy: 0,
              red: _red,
              mat,
              fall: 0,
              rotation: new Quat(),
              rollX: 0,
              rollY: 0,
              spin: 0,
              flash: 0,
              dustDistance: 0
            });
          }

          var field = this.root.children.slice(fieldStart); // Pool outside the menu visibility group so hidden puffs stay hidden.

          for (var _i2 = 0; _i2 < trailCapacity + impactCapacity; _i2++) {
            var _mat = this.material(this.atlas, 3.25);

            var node = this.plane('Chalk dust', _mat, 1, 1);
            node.active = false;
            this.chalk.push({
              node,
              mat: _mat,
              params: new Vec4(3.25, 0, 0, 0),
              born: 0,
              x: 0,
              y: 0,
              size: 0,
              opacity: 0,
              dx: 0,
              dy: 0,
              life: 0,
              lift: 0
            });
          }

          var show = home => {
            this.reset(home);

            for (var n of portraits) n.active = home;

            for (var _n of field) _n.active = !home;

            for (var _n2 of hud) _n2.active = !home;

            if (home) for (var _i3 of [0, 1, 2, 5, 6, 7]) {
              this.balls[_i3].ball.active = this.balls[_i3].shade.active = true;
            }
          };

          this.menu = new (_crd && Menu === void 0 ? (_reportPossibleCrUseOfMenu({
            error: Error()
          }), Menu) : Menu)(this.node, this.sound, show, (x, y) => this.gameHit(x, y), key => this.gameClick(key));
          this.teacher = new (_crd && Teacher === void 0 ? (_reportPossibleCrUseOfTeacher({
            error: Error()
          }), Teacher) : Teacher)(this.node, textures[3]);
          show(true);
          this.ready = true;
          input.on(Input.EventType.TOUCH_START, this.press, this);
          input.on(Input.EventType.TOUCH_MOVE, this.move, this);
          input.on(Input.EventType.TOUCH_END, this.release, this);
          input.on(Input.EventType.TOUCH_CANCEL, this.cancel, this);
        }

        onDestroy() {
          var _this$root;

          input.off(Input.EventType.TOUCH_START, this.press, this);
          input.off(Input.EventType.TOUCH_MOVE, this.move, this);
          input.off(Input.EventType.TOUCH_END, this.release, this);
          input.off(Input.EventType.TOUCH_CANCEL, this.cancel, this);
          (_this$root = this.root) == null || _this$root.destroy();
          this.chalk.forEach(p => p.mat.destroy());
          this.models.forEach(mesh => mesh.destroy());
          this.propPaint.forEach(mat => mat.destroy());
        }

        reset(home) {
          if (home === void 0) {
            home = false;
          }

          var previous = this.match.layout;
          this.sound.reset();
          this.teacher.reset();

          for (var puff of this.chalk) puff.node.active = false;

          this.cast = null;
          this.skill = 0;
          this.fired = this.impactTime = -10;
          this.acting = new (_crd && Acting === void 0 ? (_reportPossibleCrUseOfActing({
            error: Error()
          }), Acting) : Acting)();
          this.remainder = 0;
          this.moving = false;
          this.touch = -1;
          this.heavy = null;
          this.match = new (_crd && Match === void 0 ? (_reportPossibleCrUseOfMatch({
            error: Error()
          }), Match) : Match)();
          this.ai = null;
          this.aimTime = -1;
          this.turnTime = this.t;
          this.hit = -1;
          this.power = 0;
          this.picked = null;
          var spots = [[361, 680], [720, 651], [1236, 649], [545, 454], [648, 578], [531, 338], [790, 359], [1148, 343], [972, 495]];
          this.balls.forEach((b, i) => {
            var [x, y] = spots[i];
            Object.assign(b, desk(x, y + 28), {
              vx: 0,
              vy: 0,
              fall: 0,
              rollX: 0,
              rollY: 0,
              spin: 0,
              flash: 0,
              dustDistance: 0
            });
            Quat.identity(b.rotation);
          });
          this.match.layout = home ? previous : (_crd && arrange === void 0 ? (_reportPossibleCrUseOfarrange({
            error: Error()
          }), arrange) : arrange)(this.balls, previous);
          if (home) for (var model of this.supplies) model.node.active = false;else this.drawSupplies();
        } // Each book has its own transform from the beginning. Splitting the stack
        // changes its owner without rebuilding geometry during a shot.


        drawSupplies() {
          var index = 0;

          for (var i = 0; i < this.match.layout.length; i++) {
            var p = this.match.layout[i];
            if (p.fall >= .34) continue;
            var count = p.kind === 'books' ? p.count : 1;
            Quat.fromAxisAngle(this.delta, this.normal, p.angle);
            var k = 1 - p.fall * 1.8;

            for (var j = -1; j < count; j++) {
              var shadow = j < 0;
              if (shadow && p.fall) continue;
              var tint = shadow ? 0 : p.kind === 'books' ? p.tint || (_crd && bookColor === void 0 ? (_reportPossibleCrUseOfbookColor({
                error: Error()
              }), bookColor) : bookColor)(count, j) : p.kind === 'eraser' ? i ? 0xd24438 : 0x524e95 : 0;
              var model = this.supplyModel(index++, p, shadow, tint);
              var pos = world(p.x, p.y, shadow ? 0 : p.z + j * 27);
              pos.y -= p.fall * p.fall * 3100;
              model.node.setPosition(pos);
              model.node.setRotation(this.delta);
              model.node.setScale(k, k, k);
            }
          }

          for (; index < this.supplies.length; index++) this.supplies[index].node.active = false;
        }

        supplyModel(index, p, shadow, tint) {
          var key = p.kind + ':' + tint + ':' + shadow;
          var mesh = this.models.get(key);

          if (!mesh) {
            var local = _extends({}, p, {
              x: 0,
              y: 0,
              c: 1,
              s: 0,
              count: 1,
              tint
            });

            mesh = utils.createMesh((_crd && schoolSupplies === void 0 ? (_reportPossibleCrUseOfschoolSupplies({
              error: Error()
            }), schoolSupplies) : schoolSupplies)((x, y, z) => world(x, y, z).add3f(0, 0, D), [local], shadow));
            this.models.set(key, mesh);
          }

          var model = this.supplies[index];

          if (!model) {
            var n = new Node('Desk prop');
            n.parent = this.root;
            model = n.addComponent(MeshRenderer);
            this.supplies.push(model);
          }

          model.node.active = true;
          if (model.mesh !== mesh) model.mesh = mesh;
          var slot = shadow ? 1 : 0;

          if (!this.propPaint[slot]) {
            var mat = this.material(this.atlas, shadow ? 2 : 0);
            mat.setProperty('params', new Vec4(6, 0, 0, shadow ? .16 : 1));
            this.propPaint[slot] = mat;
          }

          if (model.getSharedMaterial(0) !== this.propPaint[slot]) model.setSharedMaterial(this.propPaint[slot], 0);
          return model;
        }

        point(e) {
          var p = e.getUILocation();
          return {
            x: p.x - this.extra,
            y: H - p.y + (this.height - H) / 2
          };
        }

        gameHit(x, y) {
          if (Math.hypot(x - 85, y - 852) < 90) return 'reset';
          if (this.match.result) return Math.abs(x - mid) < 175 && Math.abs(y - 587) < 53 ? 'again' : null;
          if (this.moving || this.match.side || this.match.patrolling) return null;
          if (Math.hypot(x - 1425, y - 857) < 76 && !this.match.cooldown(0, (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Fire)) return 'fire';
          if (Math.hypot(x - 1581, y - 855) < 76 && !this.match.cooldown(0, (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Steel)) return 'steel';
          return null;
        }

        gameClick(key) {
          if (key === 'reset' || key === 'again') {
            this.reset();
            return;
          }

          if (this.match.patrolling) return;
          var p = key === 'fire' ? (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Fire : (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Steel;
          this.power = this.power === p ? 0 : p;
        }

        press(e) {
          this.sound.startMusic();
          if (this.touch !== -1 || this.teacher.active) return;
          var {
            x,
            y
          } = this.point(e);
          if (this.menu.press(e.getID(), x, y)) return;
          if (this.match.result || this.moving || this.match.side || this.acting.reacting(this.t)) return;
          var best = 72;

          for (var b of this.balls) {
            var a = screen(world(b.x, b.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R)),
                d = Math.hypot(x - a.x, y - a.y);

            if (!b.red && !b.fall && d < best) {
              best = d;
              this.picked = b;
            }
          }

          if (!this.picked) return;
          this.startX = x;
          this.startY = y;
          this.touch = e.getID();
          this.move(e);
        }

        move(e) {
          var pt = this.point(e);
          if (this.menu.move(e.getID(), pt.x, pt.y)) return;
          if (this.match.side || !this.picked || e.getID() !== this.touch) return;
          var {
            x,
            y
          } = pt,
              b = this.picked;
          this.dx = this.startX - x;
          this.dy = this.startY - y;
          var scale = 245 * this.charge() / (Math.hypot(this.dx, this.dy) || 1);
          this.sound.charge(this.charge());
          this.acting.target(b.red, this.dx * scale, this.dy * scale, b.x, this.t, this.power);
        }

        charge() {
          return Math.max(0, Math.min(1, (Math.hypot(this.dx, this.dy) - dead) / (pull - dead)));
        }

        velocity(b) {
          // Invert the perspective derivative at the centre of the selected marble.
          var a = screen(world(b.x, b.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
            error: Error()
          }), R) : R));
          var y = this.dy / (.6 + .8 * (a.y - cy) / F),
              x = this.dx - .8 * (a.x - mid) * y / F;
          var q = this.charge(),
              v = (_crd && maxSpeed === void 0 ? (_reportPossibleCrUseOfmaxSpeed({
            error: Error()
          }), maxSpeed) : maxSpeed)[this.power] * this.match.limit * q * (.55 + .45 * q);
          var k = v / (Math.hypot(x, y) || 1);
          return {
            vx: x * k,
            vy: y * k
          };
        }

        cancel(e) {
          if (this.menu.end(e.getID())) return;
          if (e.getID() !== this.touch) return;
          this.sound.charge(0);
          this.acting.stop();
          this.picked = null;
          this.touch = -1;
        }

        release(e) {
          if (this.menu.end(e.getID(), this.point(e))) return;
          if (this.match.side || !this.picked || e.getID() !== this.touch) return;
          this.move(e);
          var b = this.picked;
          if (this.charge() > 0) this.launch(b);else this.cancel(e);
        }

        launch(b) {
          if (!this.match.use(this.power)) this.power = (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Normal;
          this.cast = this.power ? b : null;
          this.skill = this.power;
          this.fired = this.t;
          this.impactTime = -10;
          Object.assign(b, this.velocity(b));
          this.moving = true;
          b.dustDistance = 0;
          this.sound.launch(this.power, this.charge());
          this.acting.shoot(b.red, this.t, b.vx, (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
            error: Error()
          }), speed) : speed)(b), this.power);
          this.heavy = this.power === 2 ? b : null;
          this.power = 0;
          this.picked = null;
          this.touch = -1;
          this.ai = null;
        }

        computer() {
          if (!this.ai) this.ai = new (_crd && Planner === void 0 ? (_reportPossibleCrUseOfPlanner({
            error: Error()
          }), Planner) : Planner)(this.balls, this.match);

          if (this.aimTime < 0) {
            if (!this.ai.evaluate() || this.t - this.turnTime < .55) return;
            this.aimTime = this.t;
          }

          var shot = this.ai.best,
              b = this.balls[shot.index];
          this.power = shot.skill;
          this.picked = b; // Map the chosen table direction and speed back to the player's drag controls.

          var a = screen(world(b.x, b.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
            error: Error()
          }), R) : R)),
              y = Math.sin(shot.angle);
          var u = Math.cos(shot.angle) + .8 * (a.x - mid) * y / F,
              v = y * (.6 + .8 * (a.y - cy) / F);
          var q = (Math.sqrt(.55 * .55 + 1.8 * shot.force / ((_crd && maxSpeed === void 0 ? (_reportPossibleCrUseOfmaxSpeed({
            error: Error()
          }), maxSpeed) : maxSpeed)[shot.skill] * this.match.limit)) - .55) / .9;
          var f = Math.min(1, (this.t - this.aimTime) / .72);
          var amount = q * f * (2 - f),
              scale = (dead + amount * (pull - dead)) / Math.hypot(u, v);
          this.dx = u * scale;
          this.dy = v * scale;
          this.sound.charge(amount);
          this.acting.target(1, u * 245 * amount / Math.hypot(u, v), v * 245 * amount / Math.hypot(u, v), b.x, this.t, this.power);
          if (this.t - this.aimTime >= .9) this.launch(b);
        }

        // Both teams disturb the same chalk. Sample by distance in the fixed-step
        // simulation, then let each patch drift independently of the moving ball.
        shedChalk(b) {
          var v = (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
            error: Error()
          }), speed) : speed)(b);
          if (v < 420) return;
          b.dustDistance += v * (_crd && tick === void 0 ? (_reportPossibleCrUseOftick({
            error: Error()
          }), tick) : tick);
          if (b.dustDistance < 24) return;
          var i = this.chalkIndex++,
              p = this.chalk[i % trailCapacity];
          var size = .5 + .5 * Math.sin(i * 2.39),
              side = Math.sin(i * 4.13 + .3);
          var strength = Math.min(1, (v - 420) / 970);
          b.dustDistance -= 26 + 7 * Math.sin(i * 1.75);
          var u = b.vx / v,
              w = b.vy / v;
          p.x = b.x - u * 28 - w * side * 7;
          p.y = b.y - w * 28 + u * side * 7;
          p.dx = -u * 10 - w * side * 13;
          p.dy = -w * 10 + u * side * 13;
          p.opacity = strength * (.63 + .24 * size);
          p.born = this.t - this.remainder;
          p.life = .14 + .075 * strength + .035 * size;
          p.size = (33 + 23 * size) * (.65 + .35 * strength);
          p.params.y = i % 31;
          p.node.angle = side * 18;
          p.node.active = true;
        } // Use the normal closing speed, so grazing hits raise less dust. Reserve
        // separate slots so a fast rolling ball cannot erase a fresh impact.


        splashChalk(b, other, v, x, y) {
          var mass = this.heavy && (this.heavy === b || this.heavy === other) ? 1.22 : 1;
          var force = Math.min(1, (v - 35) * mass * (other ? 1 : .72) / 2150);
          var power = Math.pow(force, .76);
          var count = 2 + Math.round(12 * power);
          var normal = Math.atan2(b.y - y, b.x - x);
          var reach = 37 + 169 * power;

          for (var j = 0; j < count; j++) {
            var i = this.impactIndex++,
                p = this.chalk[trailCapacity + i % impactCapacity]; // Start along the two tangents, then fan out with unequal heights.

            var side = j % 2 ? 1 : -1;
            var spread = (Math.floor(j / 2) * .618034 + .5) % 1 - .5;
            var angle = normal + side * Math.PI * .5 + spread * (1.65 + power) + .11 * Math.sin(i * 3.9);
            var distance = reach * (j < 2 ? 1 : .63 + .27 * Math.sin(i * 2.37));
            var seed = .5 + .5 * Math.sin(i * 4.27);
            p.born = this.t - this.remainder;
            p.x = x;
            p.y = y;
            p.dx = Math.cos(angle) * distance;
            p.dy = Math.sin(angle) * distance;
            p.lift = (10 + 48 * power) * (.52 + .48 * seed);
            p.size = (17 + 21 * power) * (.72 + .56 * seed);
            p.life = .21 + .16 * power + .06 * seed;
            p.opacity = .76 + .21 * seed;
            p.params.y = i % 31;
            p.node.angle = side * (15 + seed * 39);
            p.node.active = true;
          }
        }

        drawChalk() {
          for (var p of this.chalk) {
            if (!p.node.active) continue;
            var age = Math.max(0, (this.t - p.born) / p.life);

            if (age >= 1) {
              p.node.active = false;
              continue;
            }

            var travel = p.lift ? 1 - (1 - age) ** 3 : age;
            var height = p.lift ? (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R) * (1 - age) + 4 * p.lift * age * (1 - age) : 15 + age * 20;
            var scale = p.size * (p.lift ? .74 + .8 * travel : .8 + .55 * age);
            p.node.setPosition(world(p.x + travel * p.dx, p.y + travel * p.dy, height));
            p.node.setScale(scale, scale * .82, 1);
            p.params.z = age;
            p.params.w = p.opacity * (1 - age * age) * Math.min(1, age * 15);
            p.mat.setProperty('params', p.params);
          }
        }

        step() {
          (_crd && slide === void 0 ? (_reportPossibleCrUseOfslide({
            error: Error()
          }), slide) : slide)(this.match.layout);

          for (var b of this.balls) {
            if (b.fall >= .42) continue;
            var out = b.fall;
            (_crd && advance === void 0 ? (_reportPossibleCrUseOfadvance({
              error: Error()
            }), advance) : advance)(b, _crd && tick === void 0 ? (_reportPossibleCrUseOftick({
              error: Error()
            }), tick) : tick);
            if (!b.fall) this.shedChalk(b);

            if (!out && b.fall) {
              this.sound.drop(this.t);
              this.acting.drop(b.red, this.t, b.x);
            } // World-space angular velocity = table normal cross rolling velocity / radius.


            var axis = this.axis.set(b.rollY / (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R), .6 * b.rollX / (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R) + .8 * b.spin, -.8 * b.rollX / (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R) + .6 * b.spin);
            var omega = axis.length();

            if (omega) {
              Quat.fromAxisAngle(this.delta, axis.normalize(), omega * (_crd && tick === void 0 ? (_reportPossibleCrUseOftick({
                error: Error()
              }), tick) : tick));
              Quat.multiply(b.rotation, this.delta, b.rotation);
              Quat.normalize(b.rotation, b.rotation);
            }
          }

          (_crd && resolve === void 0 ? (_reportPossibleCrUseOfresolve({
            error: Error()
          }), resolve) : resolve)(this.balls, this.match.layout, this.heavy, this.contact);
          this.moving = (_crd && movingProps === void 0 ? (_reportPossibleCrUseOfmovingProps({
            error: Error()
          }), movingProps) : movingProps)(this.match.layout) || this.balls.some(b => b.fall ? b.fall < .42 : (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
            error: Error()
          }), speed) : speed)(b) > 0 || b.rollX !== 0 || b.rollY !== 0);
        }

        effects(skill) {
          var fire = skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Fire,
              g = this.g,
              b = this.cast || this.picked;
          var rim = fire ? new Color(255, 78, 16) : new Color(61, 164, 255);
          var light = fire ? new Color(255, 232, 95) : new Color(211, 251, 255);

          var stroke = (x, y, r, a, span, w, c) => {
            g.strokeColor = c;
            g.lineWidth = w;
            g.arc(x - mid, cy - y, r, a, a - span, false);
            g.stroke();
          };

          var shard = (x, y, a, len, w, c) => {
            var u = Math.cos(a),
                v = Math.sin(a);
            g.fillColor = c;
            g.moveTo(x - mid - v * w, cy - y - u * w);
            g.lineTo(x - mid + len * u, cy - y - len * v);
            g.lineTo(x - mid + v * w, cy - y + u * w);
            g.close();
            g.fill();
          };

          if (b && !b.fall) {
            var p = screen(world(b.x, b.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R)),
                r = (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R) * p.k;
            var q = this.cast ? Math.min(1, (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
              error: Error()
            }), speed) : speed)(b) / 1300) : this.charge();
            var n = fire ? 9 : 6;

            for (var i = 0; i < n; i++) {
              var a = this.t * (fire ? 4 : -2) + i * Math.PI * 2 / n;
              var radius = r + 5 + 2 * Math.sin(this.t * 14 + i);
              stroke(p.x, p.y, radius, a, fire ? .65 : .82, 7, rim);
              stroke(p.x, p.y, radius, a, fire ? .39 : .58, 3, light);
              if (fire && !this.cast) shard(p.x + Math.cos(a) * radius, p.y + Math.sin(a) * radius, a + .38, 7 + q * (12 + 7 * Math.sin(this.t * 34 + i)), 4, light);
            }
          }

          var age = this.t - this.impactTime;

          if (age < .36) {
            var f = age / .36,
                x = this.impactX,
                y = this.impactY;

            for (var _i4 = 0; _i4 < 12; _i4++) {
              var _a = _i4 * Math.PI / 6,
                  dist = 32 + Math.sqrt(f) * (fire ? 112 : 86);

              if (!fire) stroke(x, y, dist, _a, .46, 7 * (1 - f), light);
              shard(x + Math.cos(_a) * dist, y + Math.sin(_a) * dist, _a, (1 - f) * (_i4 % 2 ? 34 : 61), 8 * (1 - f), _i4 % 2 ? light : rim);
            }
          } // Match the short burst of speed lines to the throwing player's follow-through.


          var ageShot = this.t - this.fired;

          if (this.cast && ageShot < .38) {
            var _f = ageShot / .38,
                sign = this.cast.red ? 1 : -1;

            var _y2 = sign > 0 ? 198 : 869 + (this.height - H) / 2;

            for (var side of [-1, 1]) for (var j = 0; j < 4; j++) {
              var _x2 = mid + side * ((sign > 0 ? 112 : 164) + j * 16);

              shard(_x2, _y2 + sign * (_f * 60 - 30), sign * Math.PI / 2 + side * .24, 82 * (1 - _f), 7 * (1 - _f), j % 2 ? rim : light);
            }
          }
        }

        renderHud() {
          var g = this.g;
          g.clear();

          var ring = function ring(x, y, r, c, w) {
            if (w === void 0) {
              w = 4;
            }

            g.strokeColor = c;
            g.lineWidth = w;
            g.circle(x - mid, cy - y, r);
            g.stroke();
          };

          var dot = (x, y, r, c) => {
            g.fillColor = c;
            g.circle(x - mid, cy - y, r);
            g.fill();
          };

          var white = new Color(255, 252, 218),
              gold = new Color(255, 216, 45),
              black = new Color(31, 19, 22);
          this.counts.forEach((l, i) => l.string = String(this.balls.filter(b => b.red === i && !b.fall).length));
          var {
            side,
            round,
            result
          } = this.match;
          var blue = new Color(112, 232, 255),
              red = new Color(255, 147, 107);
          this.clock.color = result ? gold : side ? red : blue;
          this.clock.string = '第' + round + '回合  ' + (result ? '已结束' : side ? '红方 AI' : '蓝方 · 你');
          var patrol = this.match.patrolling;
          this.patrolLabel.node.active = patrol;

          if (patrol) {
            this.patrolLabel.string = '老师巡视中 · 禁用技能 · 力度上限 60%';
            g.fillColor = black;
            g.roundRect(-299, cy - 113, 598, 48, 16);
            g.fill();
            var x = -266,
                y = cy - 89;
            g.fillColor = white;
            g.moveTo(x - 22, y);
            g.quadraticCurveTo(x, y + 25, x + 22, y);
            g.quadraticCurveTo(x, y - 25, x - 22, y);
            g.fill();
            dot(mid + x + 5 * Math.sin(this.t * 3), 89, 9, red);
            dot(mid + x + 5 * Math.sin(this.t * 3), 89, 5, black);
          }

          var selected = this.power || this.skill; // Count unavailable blue turns, excluding the shot already in flight.

          var remaining = skill => Math.max(0, this.match.cooldown(0, skill) - (side || this.moving ? 1 : 0));

          this.buttons.forEach((l, i) => {
            var turns = remaining(i + 1);
            l.node.active = !result && (patrol || turns > 0);

            if (patrol) {
              l.string = '禁';
              return;
            }

            if (turns) l.string = String(turns);
          });
          this.callout.node.active = !result && !!selected;

          if (selected) {
            var _age = this.t - this.fired,
                pop = this.cast ? Math.sin(Math.PI * Math.min(1, _age / .32)) : 0;

            this.callout.string = (_crd && names === void 0 ? (_reportPossibleCrUseOfnames({
              error: Error()
            }), names) : names)[selected] + (this.cast ? '！' : '');
            this.callout.color = selected === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Fire ? new Color(255, 176, 47) : new Color(161, 236, 255);
            this.callout.node.setScale(1 + pop * .3, 1 + pop * .3, 1);
          }

          this.title.node.active = this.summary.node.active = this.replay.node.active = !!result;

          if (result) {
            this.burst.node.active = false;

            var box = (x, y, w, h, r, c) => {
              g.fillColor = c;
              g.roundRect(x - mid, cy - y - h, w, h, r);
              g.fill();
            };

            box(mid - this.width / 2, cy - this.height / 2, this.width, this.height, 1, new Color(24, 12, 28, 108));
            box(mid - 334, 290, 668, 390, 35, black);
            box(mid - 326, 298, 652, 374, 29, gold);
            box(mid - 319, 305, 638, 360, 24, new Color(36, 39, 57));
            var d = this.menu.depth('again'),
                k = 1 - .09 * d;
            box(mid - 172 * k, 542 + 9 * d, 344 * k, 99 * k, 21, black);
            box(mid - 172 * k, 535 + 15 * d, 344 * k, 98 * k, 21, gold);
            this.replay.node.setScale(k, k, 1);
            this.replay.node.setPosition(0, cy - 587 - 10 * d);
            this.title.color = result === 'blue' ? blue : result === 'red' ? red : gold;
            this.title.string = result === 'blue' ? '蓝方获胜！' : result === 'red' ? '红方获胜' : '平局！';
            this.summary.string = '蓝方  ' + this.counts[0].string + '    剩余弹珠    ' + this.counts[1].string + '  红方';
            return;
          }

          [1425, 1581].forEach((x, i) => {
            var cd = remaining(i + 1);

            if (patrol) {
              dot(x, 856, 74, new Color(23, 16, 24, 208));
              ring(x, 856, 65, red, 5);
              return;
            }

            if (side || this.moving || cd) dot(x, 856, 74, new Color(23, 16, 24, cd ? 192 : 145));

            if (cd) {
              g.lineWidth = 8;
              g.strokeColor = gold;
              g.arc(x - mid, cy - 856, 66, Math.PI / 2, Math.PI / 2 - (3 - cd) * 2 * Math.PI / 3, false);
              g.stroke();
            }
          });

          if (this.power && !side) {
            var _d = this.menu.depth(this.power === 1 ? 'fire' : 'steel');

            ring(this.power === 1 ? 1425 : 1581, 856 + 9 * _d, 76 * (1 - .15 * _d), gold, 8);
          }

          if (selected) this.effects(selected);

          if (this.picked) {
            var b = this.picked,
                a = screen(world(b.x, b.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R)),
                q = this.charge(),
                r = (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R) * a.k + 15;
            ring(a.x, a.y, r, black, 16);
            ring(a.x, a.y, r, white, 3);

            if (q) {
              var length = Math.hypot(this.dx, this.dy);
              var tip = r + 16;
              var ux = this.dx / length,
                  uy = this.dy / length;
              var tx = a.x - mid + ux * tip,
                  ty = cy - a.y - uy * tip;
              g.lineWidth = 3;
              g.strokeColor = black;
              g.fillColor = white;
              g.moveTo(tx + ux * 10, ty - uy * 10);
              g.lineTo(tx - ux * 7 + uy * 10, ty + uy * 7 + ux * 10);
              g.lineTo(tx - ux * 7 - uy * 10, ty + uy * 7 - ux * 10);
              g.close();
              g.fill();
              g.stroke();
              var tint = q > .85 ? new Color(82, 255, 255) : gold;
              g.lineWidth = 10;
              g.strokeColor = tint;
              g.arc(a.x - mid, cy - a.y, r, Math.PI / 2, Math.PI / 2 - q * this.match.limit * 2 * Math.PI, false);
              g.stroke();

              var ghost = _extends({}, b, this.velocity(b));

              var copy = this.match.layout.map(p => _extends({}, p));
              var preview = [ghost];
              var dist = 0,
                  next = (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
                error: Error()
              }), R) : R) + 58,
                  stop = false,
                  bank = false;

              var touch = () => {
                stop = true;
              };

              for (var i = 0; i < 480 && !stop && (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
                error: Error()
              }), speed) : speed)(ghost) > 0 && dist < 750; i++) {
                (_crd && advance === void 0 ? (_reportPossibleCrUseOfadvance({
                  error: Error()
                }), advance) : advance)(ghost, _crd && tick === void 0 ? (_reportPossibleCrUseOftick({
                  error: Error()
                }), tick) : tick);
                if (ghost.fall) break;
                (_crd && slide === void 0 ? (_reportPossibleCrUseOfslide({
                  error: Error()
                }), slide) : slide)(copy);
                (_crd && resolve === void 0 ? (_reportPossibleCrUseOfresolve({
                  error: Error()
                }), resolve) : resolve)(preview, copy, this.power === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
                  error: Error()
                }), Skill) : Skill).Steel ? ghost : null, touch);

                if (stop && !bank) {
                  var bounce = screen(world(ghost.x, ghost.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
                    error: Error()
                  }), R) : R));
                  ring(bounce.x, bounce.y, 11, gold, 4);
                  bank = true;
                  stop = false;
                  next = dist + 35;
                }

                for (var target of this.balls) {
                  if (target !== b && !target.fall && Math.hypot(ghost.x - target.x, ghost.y - target.y) <= 2 * (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
                    error: Error()
                  }), R) : R)) {
                    stop = true;
                    break;
                  }
                }

                dist += (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
                  error: Error()
                }), speed) : speed)(ghost) * (_crd && tick === void 0 ? (_reportPossibleCrUseOftick({
                  error: Error()
                }), tick) : tick);
                var p = screen(world(ghost.x, ghost.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
                  error: Error()
                }), R) : R));

                if (stop) {
                  ring(p.x, p.y, (_crd && R === void 0 ? (_reportPossibleCrUseOfR({
                    error: Error()
                  }), R) : R) * p.k, new Color(255, 255, 240, 225), 5);
                  break;
                }

                if (dist >= next) {
                  var size = 8 - 3 * dist / 750;
                  dot(p.x, p.y, size + 2.5, black);
                  dot(p.x, p.y, size, bank ? gold : q > .7 ? tint : white);
                  next += 29 / p.k;
                }
              }
            }
          } // Small inked accent strokes stay outside the firing lane.


          var accent = (x, y, a, len) => {
            var u = Math.cos(a),
                v = Math.sin(a);
            g.lineWidth = 3;
            g.strokeColor = black;
            g.fillColor = gold;
            g.moveTo(x - mid, cy - y);
            g.lineTo(x - mid + u * len + v * 5, cy - y - v * len + u * 5);
            g.lineTo(x - mid + u * len - v * 5, cy - y - v * len - u * 5);
            g.close();
            g.fill();
            g.stroke();
          };

          for (var _side = 0; _side < 2; _side++) {
            var _m = this.acting.player(_side, this.t);

            var _x3 = (_side ? 838 : 836) + _m.x,
                _y3 = (_side ? 197 : 869 + (this.height - H) / 2) + _m.y;

            if (_m.pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
              error: Error()
            }), Pose) : Pose).Flinch || _m.pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
              error: Error()
            }), Pose) : Pose).Cheer) {
              for (var _i5 = 0; _i5 < 3; _i5++) {
                var _a2 = -1.05 + _i5 * .43;

                accent(_x3 + (_side ? 91 : 143) + Math.cos(_a2) * 12, _y3 - 36 + Math.sin(_a2) * 23, _a2, 20 + 5 * Math.sin(this.t * 14 + _i5));
              }
            }

            if (_m.pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
              error: Error()
            }), Pose) : Pose).Windup || _m.pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
              error: Error()
            }), Pose) : Pose).Flick) {
              for (var _i6 of [-1, 1]) for (var j = 0; j < 3; j++) {
                var _a3 = (_i6 > 0 ? 0 : Math.PI) + _i6 * (j - 1) * .42;

                accent(_x3 + _i6 * (_side ? 105 : 162), _y3 - 20 + (j - 1) * 23, _a3, 18 + 10 * Math.sin(this.t * 36 + j));
              }
            }
          }

          var age = this.t - this.hit;
          var strong = this.intensity > .55;
          this.burst.node.active = strong && age < .34;

          if (!strong && age < .18) {
            ring(this.hx, this.hy, (6 + age * 125) * (.65 + this.intensity), new Color(255, 251, 202, 225 * (1 - age / .18)), 3);
          }

          if (strong && age < .34) {
            var _x4 = this.hx,
                _y4 = this.hy,
                s = this.intensity * Math.min(1, age * 40 + .3, (.34 - age) * 8);

            var star = (r, c) => {
              g.fillColor = c;

              for (var _i7 = 0; _i7 < 22; _i7++) {
                var _a4 = _i7 * Math.PI / 11,
                    _q = r * s * (_i7 % 2 ? .49 : 1 + .2 * Math.sin(3 * _i7)),
                    u = _x4 - mid + _q * Math.cos(_a4),
                    v = cy - _y4 + _q * Math.sin(_a4);

                if (_i7) g.lineTo(u, v);else g.moveTo(u, v);
              }

              g.close();
              g.fill();
            };

            star(64, black);
            star(55, gold);
            star(37, white);
            this.burst.string = this.t - this.impactTime < .34 ? this.skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Fire ? '轰!' : '铛!' : '砰!';
            this.burst.node.setPosition(_x4 - mid + 42, cy - _y4 + 95 + age * 145);
            this.burst.node.setScale(s, s, 1);

            for (var _i8 = 0; _i8 < 5; _i8++) dot(_x4 + Math.cos(_i8 * 2) * (65 + age * 135), _y4 + Math.sin(_i8 * 2) * (58 + age * 125), 6 * s, white);
          }
        }

        cover(dt) {
          this.coverTime += dt;
          var t = this.coverTime;
          this.coverActors.forEach((draw, i) => {
            var side = i ? 1 : -1;
            draw({
              pose: i ? (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
                error: Error()
              }), Pose) : Pose).Sight : (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
                error: Error()
              }), Pose) : Pose).Flick,
              x: 0,
              y: Math.sin(t * 2.3 + i) * 6,
              angle: side * (3 + Math.sin(t * 1.9 + i))
            });
          });
          var spots = [[450, 717, 85], [204, 792, 43], [573, 815, 30], [1222, 717, 85], [1468, 792, 43], [1099, 815, 30]];

          for (var i = 0; i < 6; i++) {
            var b = this.balls[i < 3 ? i : i + 2],
                [x, y, r] = spots[i];
            var size = r * 490 / ((_crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R) * F);
            b.ball.setPosition((x - mid) * 490 / F, (cy - y) * 490 / F, -490);
            b.ball.setScale(size, size, size);
            b.ball.setRotationFromEuler(0, Math.sin(t * .8 + i) * 28, 18 * i);
            this.place(b.shade, x + 25, y + r * .65, 534, r / 38);
          }
        }

        update(dt) {
          if (!this.ready) return;
          dt = Math.min(.05, dt);
          this.fitScreen();
          var w = view.getVisibleSize().width;

          if (this.width !== w || this.height !== view.getVisibleSize().height) {
            this.width = w;
            this.extra = (w - W) / 2;
            this.height = view.getVisibleSize().height;

            if (typeof wx !== 'undefined' && wx.getMenuButtonBoundingClientRect && wx.getWindowInfo) {
              var menu = wx.getMenuButtonBoundingClientRect();
              this.redShift = Math.max(0, 1658 + this.extra - menu.left * w / wx.getWindowInfo().windowWidth);
              this.place(this.redGauge, 1403 - this.redShift, 89, 300);
              this.counts[1].node.setPosition(1485 - mid - this.redShift, cy - 63);
            }

            this.menu.resize(w, this.height);
            this.lens.fov = 360 / Math.PI * Math.atan(this.height * .5 / F);
            this.panorama.setScale(3400 / F * w / W, 3400 / F * this.height / H, 1);
            this.scenery.setProperty('params', new Vec4(-1, w, this.height, 1));
          }

          this.menu.update(dt);

          if (!this.menu.home) {
            this.icons.forEach((n, i) => {
              var d = this.menu.depth(i === 0 ? 'reset' : i === 1 ? 'fire' : 'steel');
              this.place(n, [85, 1425, 1581][i], [852, 857, 855][i] + 9 * d, 300, 1 - .15 * d);
            });
          }

          if (this.menu.home || this.menu.settings) {
            if (this.menu.home) this.cover(dt);
            this.sound.menu(dt);
            return;
          }

          if (this.teacher.active) {
            this.teacher.update(dt);

            if (!this.teacher.active) {
              this.match.beginPatrol();
              this.power = (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
                error: Error()
              }), Skill) : Skill).Normal;
              this.acting.patrol(this.t);
              this.sound.patrol(true);
            }

            return;
          }

          this.t += dt;
          if (this.match.side && !this.moving && !this.match.result) this.computer();
          var inFlight = this.moving;
          this.remainder += dt;

          while (this.remainder >= (_crd && tick === void 0 ? (_reportPossibleCrUseOftick({
            error: Error()
          }), tick) : tick)) {
            if (this.moving) this.step();
            this.remainder -= _crd && tick === void 0 ? (_reportPossibleCrUseOftick({
              error: Error()
            }), tick) : tick;
          }

          if (inFlight) this.drawSupplies();

          if (inFlight && !this.moving) {
            var patrol = this.match.patrolling;
            this.cast = null;
            this.skill = 0;
            this.match.settle(this.balls);

            if (patrol && !this.match.patrolling) {
              this.acting.leave(this.t);
              this.sound.patrol(false);
            }

            if (!this.match.result && !this.match.side) this.teacher.betweenRounds(this.match.round);
            this.turnTime = this.t;
            this.aimTime = -1;
            this.heavy = null;
          }

          this.drawChalk();
          var fastest = 0;

          for (var b of this.balls) {
            b.ball.active = b.fall < .42;
            b.shade.active = !b.fall;
            if (!b.ball.active) continue;
            var point = world(b.x, b.y, _crd && R === void 0 ? (_reportPossibleCrUseOfR({
              error: Error()
            }), R) : R);
            point.y -= b.fall * b.fall * 2600;
            b.ball.setPosition(point);
            b.ball.setRotation(b.rotation);
            var size = 1 - b.fall * 1.4;
            b.ball.setScale(size, size, size);
            b.flash = Math.max(0, b.flash - dt * 6);
            b.mat.setProperty('params', new Vec4(1, b.red, b.flash, 1 + (b === this.cast ? this.skill : b === this.picked ? this.power : 0)));
            var a = screen(point);
            this.place(b.shade, a.x + 31 * a.k, a.y + 40 * a.k, -point.z - 24, a.k);
            var v = (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
              error: Error()
            }), speed) : speed)(b);
            if (!b.fall) fastest = Math.max(fastest, v);
          }

          this.sound.update(this.t, fastest);

          for (var side = 0; side < 2; side++) {
            var motion = this.acting.player(side, this.t); // Keep the throwing hand clear of the near screen edge.

            if (!side && motion.pose === (_crd && Pose === void 0 ? (_reportPossibleCrUseOfPose({
              error: Error()
            }), Pose) : Pose).Flick) motion.y -= 18;
            if (side) this.actors[side](motion);else this.actors[side](_extends({}, motion, {
              y: motion.y + (this.height - H) / 2
            }));
            this.actors[side + 2]({
              pose: motion.pose,
              x: side ? -this.redShift : 0,
              y: motion.y * .15,
              angle: motion.angle * .6
            });
          }

          this.audience.forEach((draw, i) => draw(this.acting.fan(i, this.t)));
          this.renderHud();
        }

      }) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=d6d9f88f3d6f338242c302fac509859ad6204eb2.js.map