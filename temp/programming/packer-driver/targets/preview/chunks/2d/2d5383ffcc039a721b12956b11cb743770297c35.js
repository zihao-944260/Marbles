System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, Skill, Acting, _crd, Pose, Fan, sat, pulse;

  function _reportPossibleCrUseOfSkill(extras) {
    _reporterNs.report("Skill", "./Match", _context.meta, extras);
  }

  _export("Acting", void 0);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      Skill = _unresolved_2.Skill;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "a3fe8WcgFNCJpANjReYtIwR", "Acting", undefined);

      // Each value maps to a distinct drawing. Facing and rear views use the same pose order.
      _export("Pose", Pose = /*#__PURE__*/function (Pose) {
        Pose[Pose["Idle"] = 0] = "Idle";
        Pose[Pose["Sight"] = 1] = "Sight";
        Pose[Pose["Windup"] = 2] = "Windup";
        Pose[Pose["Flick"] = 3] = "Flick";
        Pose[Pose["Worry"] = 4] = "Worry";
        Pose[Pose["Flinch"] = 5] = "Flinch";
        Pose[Pose["Loss"] = 6] = "Loss";
        Pose[Pose["Cheer"] = 7] = "Cheer";
        return Pose;
      }({}));

      _export("Fan", Fan = /*#__PURE__*/function (Fan) {
        Fan[Fan["Watch"] = 0] = "Watch";
        Fan[Fan["Lean"] = 1] = "Lean";
        Fan[Fan["Gasp"] = 2] = "Gasp";
        Fan[Fan["Jump"] = 3] = "Jump";
        return Fan;
      }({}));

      sat = x => Math.max(0, Math.min(1, x));

      pulse = x => Math.sin(Math.PI * sat(x));

      _export("Acting", Acting = class Acting {
        constructor() {
          this.skill = (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Normal;
          this.aim = -1;
          this.side = -1;
          this.fired = -10;
          this.struck = -10;
          this.victim = -1;
          this.out = -10;
          this.lost = 0;
          this.lean = 0;
          this.power = 0;
          this.since = 0;
          this.bearing = 0;
          this.impulse = 0;
          this.direction = 1;
          this.arrival = -Infinity;
          this.departure = -Infinity;
        }

        patrol(t) {
          this.arrival = t;
          this.departure = Infinity;
          this.out = this.fired = this.struck = -10;
        }

        leave(t) {
          this.departure = t;
          this.out = this.struck = this.fired = -10;
        }

        reacting(t) {
          return t - this.arrival < 1.35;
        }

        target(side, dx, dy, offset, t, skill) {
          if (skill === void 0) {
            skill = (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Normal;
          }

          this.skill = skill;

          if (this.aim !== side) {
            this.since = t;
            this.out = this.struck = this.fired = -10;
          }

          this.aim = side;
          this.bearing = Math.max(-1, Math.min(1, offset / 550 + dx / 345));
          this.power = sat(Math.hypot(dx, dy) / 245);
        }

        stop() {
          this.aim = -1;
        }

        shoot(side, t, dx, force, skill) {
          if (skill === void 0) {
            skill = (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Normal;
          }

          this.skill = skill;
          this.stop();
          this.side = side;
          this.fired = t;
          this.lean = Math.max(-1, Math.min(1, dx / 1400));
          this.power = sat(force / 1900);
          this.out = this.struck = -10;
        }

        impact(side, t, speed, x) {
          if (t - this.struck < .16 && speed < 650) return;
          this.victim = side;
          this.struck = t;
          this.impulse = sat(speed / 950);
          this.direction = x >= 836 ? 1 : -1;
        }

        drop(side, t, x) {
          if (t - this.out > .24) this.lost = 0;
          this.lost |= 1 << side;
          this.out = t;
          this.direction = x >= 0 ? 1 : -1;
        }

        player(side, t) {
          var dt = t - this.fired,
              hit = t - this.struck,
              loss = t - this.out;
          var pose = Pose.Idle,
              x = 0,
              y = 2 * Math.sin(t * 3 + side),
              angle = Math.sin(t * 2 + side);
          var me = this.aim === side;

          if (t < this.departure + .55) {
            var age = t - this.arrival - side * .09,
                exit = t - this.departure;
            var jump = pulse(age / .31),
                duck = sat((age - .24) / .29) * (1 - sat(exit / .34));
            var peek = pulse((age - .68) / .62) + .46 * pulse((age % 3.2 - 1.8) / .94);
            var reach = me ? sat((t - this.since) * 6) : this.side === side ? 1 - sat(dt / .26) : 0;
            pose = exit > .18 ? Pose.Idle : age < 0 ? Pose.Idle : age < .26 ? Pose.Flinch : reach > .4 ? Pose.Sight : Pose.Worry;
            x += jump * Math.sin(age * 45) * 9 + duck * ((side ? 1 : -1) * peek * 16 + this.bearing * reach * 24);
            y += duck * ((side ? 59 : 94) - peek * 23 - reach * 38) - jump * 34 - 14 * pulse(exit / .41);
            angle += jump * (side ? 11 : -11) + duck * (side ? -5 : 5) * (peek + reach);
            return {
              pose,
              x,
              y,
              angle
            };
          }

          if (this.aim >= 0) {
            var p = this.power,
                r = sat((t - this.since) * 8);
            var shake = Math.sin(t * 52) * sat((p - .7) / .3) * 2;
            pose = me ? p > .49 ? Pose.Windup : Pose.Sight : p > .68 ? Pose.Flinch : Pose.Worry;
            x = (this.bearing * (me ? 46 : 23) + (me ? -p * 17 : p * 5)) * r + shake;
            y += (me ? 7 + 11 * p : -8 * p) * r;
            angle += r * (me ? 6 * p : -4 * p) + shake * .5;

            if (me && this.skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Fire) {
              angle += p * r * (8 + 2 * Math.sin(t * 24));
              x -= p * r * 12;
            } else if (me && this.skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Steel) {
              y += p * r * 13;
              angle -= p * r * 9;
              x += p * r * Math.sin(t * 43) * 3;
            }
          } else if (loss < 1.45) {
            var lost = !!(this.lost & 1 << side);
            pose = loss < .16 ? Pose.Flinch : lost ? Pose.Loss : Pose.Cheer;

            var kick = pulse(loss / .31),
                _jump = pulse((loss - .12) / .44) + .66 * pulse((loss - .63) / .38);

            y += lost ? -25 * kick + 11 * pulse((loss - .22) / 1.2) : -22 * _jump;
            angle += lost ? 8 * kick * this.direction + 4 * Math.sin(loss * 19) : 6 * _jump;
            x += lost ? Math.sin(loss * 36) * 6 * (1 - loss / 1.45) : _jump * 6;
          } else if (this.skill && dt < .32) {
            var fire = this.skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Fire,
                attack = this.side === side;

            var snap = pulse(dt / (fire ? .22 : .31)),
                _kick = pulse((dt - .12) / .20);

            if (attack) {
              pose = Pose.Flick;
              x += snap * (fire ? 48 : 20) * (this.lean < 0 ? -1 : 1);
              y += fire ? -41 * snap + 7 * _kick : -23 * snap + 18 * _kick;
              angle += fire ? -15 * snap : 7 * snap - 12 * _kick;
            } else {
              pose = Pose.Flinch;
              y -= 16 * snap;
              angle += snap * (fire ? 8 : -7);
            }
          } else if (dt < .22 || hit > .5 && dt < .39) {
            var k = pulse(dt / .43);
            pose = this.side === side ? Pose.Flick : Pose.Worry;
            x += k * this.lean * 36;
            y -= k * (this.side === side ? 22 + 9 * this.power : 8);
            angle += k * (this.side === side ? -8 : 4);
          } else if (hit < .5) {
            var recoil = pulse(hit / .35) * this.impulse;
            pose = this.victim === side ? this.impulse < .42 ? Pose.Worry : Pose.Flinch : Pose.Sight;
            x += recoil * this.direction * (this.victim === side ? 19 : 6);
            y -= recoil * (this.victim === side ? 18 : 6);
            angle += recoil * this.direction * 9;
          }

          return {
            pose,
            x,
            y,
            angle
          };
        }

        fan(i, t) {
          var delay = [.08, .14, .0, .21][i],
              hit = t - this.struck - delay,
              out = t - this.out - delay;
          var fire = t - this.fired - delay;
          var pose = Fan.Watch,
              x = 0,
              y = 1.8 * Math.sin(3 * t + i * 2),
              angle = 1.4 * Math.sin(2.8 * t + i);

          if (t < this.departure + .7) {
            var age = t - this.arrival - delay,
                exit = t - this.departure - delay;
            var jump = pulse(age / .28),
                duck = sat((age - .16) / .25) * (1 - sat(exit / .32));
            var peek = pulse((age - .55) / .66) + pulse(((age + i * .71) % 3.4 - 2) / 1.1);
            pose = exit > .12 ? Fan.Watch : age < 0 ? Fan.Watch : age < .21 ? Fan.Gasp : Fan.Lean;
            y += duck * ([87, 92, 112, 97][i] - peek * 24) - jump * 22 - 16 * pulse(exit / .42);
            angle += (i % 2 ? 1 : -1) * (jump * 13 + duck * (3 + peek * 7));
            x += (i % 2 ? 1 : -1) * duck * peek * 9;
            return {
              pose,
              x,
              y,
              angle
            };
          }

          if (this.aim >= 0) {
            var k = sat((t - this.since - delay) * 6);
            if (k > .35) pose = Fan.Lean;
            x = k * (6 + this.bearing * 4);
            y += k * (3 + this.power * 3);
            angle -= k * 5;
          } else if (out >= 0 && out < 1.55) {
            var _jump2 = pulse((out - .18) / .40) + .72 * pulse((out - .72) / .36) + .45 * pulse((out - 1.13) / .3);

            pose = out < .23 ? Fan.Gasp : Fan.Jump;
            y -= _jump2 * (17 + 2 * i);
            angle += _jump2 * (i % 2 ? 7 : -6);
            x += _jump2 * (i % 2 ? 4 : -4);
          } else if (hit >= 0 && hit < .52) {
            pose = this.impulse < .42 ? Fan.Lean : Fan.Gasp;
            y -= pulse(hit / .4) * 11 * this.impulse;
            angle += pulse(hit / .4) * 6 * this.impulse;
          } else if (this.skill && fire >= 0 && fire < .42) {
            pose = this.skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Fire ? Fan.Jump : Fan.Gasp;
            y -= pulse(fire / .42) * (this.skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
              error: Error()
            }), Skill) : Skill).Fire ? 16 : 9);
            angle += pulse(fire / .42) * (i % 2 ? 6 : -6);
          } else if (fire >= -delay && fire < .65) {
            pose = Fan.Lean;
            x += 6 * pulse(fire / .6);
          }

          return {
            pose,
            x,
            y,
            angle
          };
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=2d5383ffcc039a721b12956b11cb743770297c35.js.map