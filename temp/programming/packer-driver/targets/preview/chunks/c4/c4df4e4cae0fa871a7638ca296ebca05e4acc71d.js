System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, advance, slide, movingProps, resolve, speed, tick, Match, Planner, _crd, Skill, maxSpeed, names, quiet;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function margin(b) {
    return Math.min(b.y + 442, 480 - b.y, 600 + .036 * (b.y + 442) - Math.abs(b.x));
  } // Try a handful of shots on a private copy of the table, one per frame.


  function _reportPossibleCrUseOfBody(extras) {
    _reporterNs.report("Body", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfadvance(extras) {
    _reporterNs.report("advance", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfslide(extras) {
    _reporterNs.report("slide", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmovingProps(extras) {
    _reporterNs.report("movingProps", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfresolve(extras) {
    _reporterNs.report("resolve", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfProp(extras) {
    _reporterNs.report("Prop", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOfspeed(extras) {
    _reporterNs.report("speed", "./Dynamics", _context.meta, extras);
  }

  function _reportPossibleCrUseOftick(extras) {
    _reporterNs.report("tick", "./Dynamics", _context.meta, extras);
  }

  _export({
    Match: void 0,
    Planner: void 0
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      advance = _unresolved_2.advance;
      slide = _unresolved_2.slide;
      movingProps = _unresolved_2.movingProps;
      resolve = _unresolved_2.resolve;
      speed = _unresolved_2.speed;
      tick = _unresolved_2.tick;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "dbb2daD115FWprjsYajKiMh", "Match", undefined);

      _export("Skill", Skill = /*#__PURE__*/function (Skill) {
        Skill[Skill["Normal"] = 0] = "Normal";
        Skill[Skill["Fire"] = 1] = "Fire";
        Skill[Skill["Steel"] = 2] = "Steel";
        return Skill;
      }({}));

      _export("maxSpeed", maxSpeed = [2300, 3150, 1840]);

      _export("names", names = ['', '烈焰弹', '重铁弹']);

      _export("Match", Match = class Match {
        constructor() {
          this.layout = [];
          this.side = 0;
          this.round = 1;
          this.result = null;
          this.patrolRound = 0;
          this.readyAt = [[1, 1, 1], [1, 1, 1]];
        }

        beginPatrol() {
          this.patrolRound = this.round;
        }

        get patrolling() {
          return !this.result && this.round === this.patrolRound;
        }

        get limit() {
          return this.patrolling ? .6 : 1;
        }

        available(side, skill) {
          return !this.result && (!skill || !this.patrolling && !this.cooldown(side, skill));
        }

        cooldown(side, skill) {
          return Math.max(0, this.readyAt[side][skill] - this.round);
        }

        use(skill) {
          if (!this.available(this.side, skill)) return false;
          if (skill) this.readyAt[this.side][skill] = this.round + 3;
          return true;
        }

        settle(pieces) {
          if (this.result) return;
          var blue = pieces.some(b => !b.red && !b.fall),
              red = pieces.some(b => b.red && !b.fall);

          if (!blue || !red) {
            this.result = blue ? 'blue' : red ? 'red' : 'draw';
            return;
          }

          this.side = 1 - this.side;
          if (!this.side) this.round++;
        }

      });

      quiet = () => {};

      _export("Planner", Planner = class Planner {
        constructor(pieces, match) {
          if (match === void 0) {
            match = new Match();
          }

          this.candidates = [];
          this.bestScore = -Infinity;
          this.best = null;
          this.pieces = pieces;
          this.match = match;
          var routes = [];
          pieces.forEach((a, index) => {
            if (!a.red || a.fall) return;

            var _loop = function _loop(b) {
              if (b.red || b.fall) return 1; // continue

              var cluster = pieces.some(c => c !== b && !c.red && !c.fall && Math.hypot(b.x - c.x, b.y - c.y) < 210);
              routes.push({
                index,
                cluster,
                angle: Math.atan2(b.y - a.y, b.x - a.x),
                d: Math.hypot(b.x - a.x, b.y - a.y)
              });
            };

            for (var b of pieces) {
              if (_loop(b)) continue;
            }
          });
          routes.sort((a, b) => a.d - b.d); // Keep long-range shots in consideration even on a crowded table.

          var options = routes.length > 8 ? routes.slice(0, 6).concat(routes.slice(-2)) : routes;

          for (var {
            index,
            angle,
            d,
            cluster
          } of options) {
            this.candidates.push({
              index,
              angle,
              force: (1900 + 400 * Math.random()) * match.limit,
              skill: Skill.Normal,
              bonus: 0
            });

            if (match.available(1, Skill.Fire)) {
              this.candidates.push({
                index,
                angle,
                force: maxSpeed[Skill.Fire],
                skill: Skill.Fire,
                bonus: d > 530 ? 16 : -10
              });
            }

            if (match.available(1, Skill.Steel)) {
              this.candidates.push({
                index,
                angle,
                force: maxSpeed[Skill.Steel],
                skill: Skill.Steel,
                bonus: cluster ? 21 : d < 250 ? 9 : -12
              });
            }
          }

          for (var {
            index: _index,
            angle: _angle,
            d: _d
          } of routes.slice(0, 2)) {
            for (var sign of [-1, 1]) this.candidates.push({
              index: _index,
              angle: _angle + sign * 26 / _d,
              force: 2150 * match.limit,
              skill: Skill.Normal,
              bonus: 0
            });
          }
        }

        evaluate() {
          var shot = this.candidates.pop();
          if (!shot) return true;
          var trial = this.pieces.map(_ref => {
            var {
              x,
              y,
              fall,
              red
            } = _ref;
            return {
              x,
              y,
              fall,
              red,
              vx: 0,
              vy: 0,
              rollX: 0,
              rollY: 0,
              spin: 0
            };
          });
          var layout = this.match.layout.map(p => _extends({}, p));
          var striker = trial[shot.index];
          striker.vx = Math.cos(shot.angle) * shot.force;
          striker.vy = Math.sin(shot.angle) * shot.force;

          for (var step = 0; step < 600; step++) {
            (_crd && slide === void 0 ? (_reportPossibleCrUseOfslide({
              error: Error()
            }), slide) : slide)(layout);

            for (var b of trial) {
              if (b.fall) continue;
              (_crd && advance === void 0 ? (_reportPossibleCrUseOfadvance({
                error: Error()
              }), advance) : advance)(b, _crd && tick === void 0 ? (_reportPossibleCrUseOftick({
                error: Error()
              }), tick) : tick);
            }

            (_crd && resolve === void 0 ? (_reportPossibleCrUseOfresolve({
              error: Error()
            }), resolve) : resolve)(trial, layout, shot.skill === Skill.Steel ? striker : null, quiet);
            if (!(_crd && movingProps === void 0 ? (_reportPossibleCrUseOfmovingProps({
              error: Error()
            }), movingProps) : movingProps)(layout) && !trial.some(b => !b.fall && (_crd && speed === void 0 ? (_reportPossibleCrUseOfspeed({
              error: Error()
            }), speed) : speed)(b))) break;
          }

          var score = shot.bonus + Math.random() * 6;
          trial.forEach((b, i) => {
            var before = this.pieces[i];
            if (before.fall) return;
            if (b.fall) score += b.red ? -115 : 100;else score += (margin(before) - margin(b)) * (b.red ? -.022 : .05);
          });

          if (score > this.bestScore) {
            this.bestScore = score;
            this.best = _extends({}, shot, {
              angle: shot.angle + (Math.random() - .5) * .078
            });
          }

          return !this.candidates.length;
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=c4df4e4cae0fa871a7638ca296ebca05e4acc71d.js.map