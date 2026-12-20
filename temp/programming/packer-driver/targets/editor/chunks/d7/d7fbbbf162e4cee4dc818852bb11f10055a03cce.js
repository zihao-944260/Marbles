System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, sys, AudioClip, AudioSource, Node, resources, Skill, Sound, _crd, clamp;

  function _reportPossibleCrUseOfSkill(extras) {
    _reporterNs.report("Skill", "./Match", _context.meta, extras);
  }

  _export("Sound", void 0);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      sys = _cc.sys;
      AudioClip = _cc.AudioClip;
      AudioSource = _cc.AudioSource;
      Node = _cc.Node;
      resources = _cc.resources;
    }, function (_unresolved_2) {
      Skill = _unresolved_2.Skill;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "3f364VDWB9MKrongkYuxP2P", "Sound", undefined);

      __checkObsolete__(['sys', 'AudioClip', 'AudioSource', 'Node', 'resources']);

      clamp = x => Math.max(0, Math.min(1, x));

      _export("Sound", Sound = class Sound {
        constructor() {
          this.levels = [70, 80];
          this.enabled = [true, true];
          this.storageKey = 'marbles.audio.v1';
          this.quiet = false;
          this.bank = {};
          this.music = null;
          this.requested = false;
          this.started = false;
          this.lastMix = 0;
          this.duckUntil = -1;
          this.band = -1;
          this.held = false;
          this.rolling = false;
          this.pending = 0;
          this.surface = void 0;
          this.lastHit = -10;
          this.previous = 0;
          this.cheerAt = -1;
          this.lastCheer = -10;
          this.lastDrop = -10;

          try {
            const prefs = JSON.parse(sys.localStorage.getItem(this.storageKey) || '{}');

            for (let i = 0; i < 2; i++) {
              var _prefs$levels, _prefs$enabled;

              const n = (_prefs$levels = prefs.levels) == null ? void 0 : _prefs$levels[i],
                    on = (_prefs$enabled = prefs.enabled) == null ? void 0 : _prefs$enabled[i];
              if (Number.isInteger(n) && n >= 0 && n <= 100) this.levels[i] = n;
              if (typeof on === 'boolean') this.enabled[i] = on;
            }
          } catch {}
        }

        save() {
          try {
            sys.localStorage.setItem(this.storageKey, JSON.stringify({
              levels: this.levels,
              enabled: this.enabled
            }));
          } catch {}
        }

        patrol(on) {
          this.quiet = on;

          if (on) {
            this.pauseEffects();
            this.cheerAt = -1;
            if (this.music) this.music.volume = 0;
            this.play('heels', .74);
          }
        }

        get effects() {
          return this.enabled[1] ? this.levels[1] / 80 : 0;
        }

        preview() {
          this.play('clack', .65);
        }

        adjust() {
          if (this.music) this.music.volume = !this.quiet && this.enabled[0] ? .17 * this.levels[0] / 70 : 0;
          if (!this.effects) for (const k in this.bank) this.bank[k].stop();
        }

        menu(dt) {
          if (!this.started) return;
          const target = !this.quiet && this.enabled[0] ? .17 * this.levels[0] / 70 : 0;
          this.music.volume = target + (this.music.volume - target) * Math.exp(-dt / .28);
        }

        pauseEffects() {
          for (const k in this.bank) this.bank[k].stop();

          this.held = this.rolling = false;
        }

        load(parent) {
          resources.load('after-school', AudioClip, (err, clip) => {
            if (err) {
              console.warn('Music load failed', err);
              return;
            }

            if (!parent.isValid) return;
            const n = new Node('After school');
            n.parent = parent;
            const src = n.addComponent(AudioSource);
            src.playOnAwake = false;
            src.loop = true;
            src.volume = 0;
            src.clip = clip;
            this.music = src;
            if (this.requested) this.startMusic();
          });
          resources.loadDir('sfx', AudioClip, (err, clips) => {
            if (err) {
              console.warn('Sound load failed', err);
              return;
            }

            if (!parent.isValid) return;

            for (const clip of clips) {
              const n = new Node(clip.name);
              n.parent = parent;
              const src = n.addComponent(AudioSource);
              src.playOnAwake = false;
              src.loop = clip.name === 'roll' || clip.name === 'hold';
              src.clip = clip;
              this.bank[clip.name] = src;
            }
          });
        } // First gesture unlocks playback. Replays leave the current phrase intact.


        startMusic() {
          this.requested = true;
          if (this.started || !this.music) return;
          this.started = true;
          this.music.play();
        }

        mix(t, velocity) {
          const dt = Math.min(.05, t - this.lastMix);
          this.lastMix = t;
          if (!this.started) return;
          const target = !this.quiet && this.enabled[0] ? (t < this.duckUntil ? .065 : this.held || velocity > 35 ? .09 : .17) * this.levels[0] / 70 : 0;
          const current = this.music.volume;
          const tau = current > target ? .045 : .38;
          if (Math.abs(current - target) > .0005) this.music.volume = target + (current - target) * Math.exp(-dt / tau);
        }

        play(name, gain) {
          const src = this.bank[name];
          if (!src || !this.effects) return;
          src.volume = clamp(gain * this.effects * (this.quiet && name !== 'heels' ? .34 : 1));
          src.play();
        }

        reset() {
          this.quiet = false;

          for (const key in this.bank) this.bank[key].stop();

          this.band = -1;
          this.held = this.rolling = false;
          this.pending = 0;
          this.duckUntil = this.cheerAt = -1;
          this.lastCheer = this.lastDrop = this.lastHit = -10;
        }

        charge(q) {
          const band = q < .03 ? -1 : q < .32 ? 0 : q < .62 ? 1 : q < .92 ? 2 : 3;
          if (band > this.band) this.play('pull' + band, .16 + .11 * q);
          this.band = band;
          const hold = this.bank.hold;
          if (!hold || !this.effects) return;

          if (q > .04) {
            hold.volume = (.018 + .07 * q * q) * this.effects;

            if (!this.held) {
              hold.play();
              this.held = true;
            }
          } else if (this.held) {
            hold.stop();
            this.held = false;
          }
        }

        launch(skill, q) {
          this.charge(0);
          this.duckUntil = this.lastMix + (skill ? .68 : .32);
          this.play('flick', (.18 + .52 * q) * (skill ? .64 : 1));
          if (skill) this.play(skill === (_crd && Skill === void 0 ? (_reportPossibleCrUseOfSkill({
            error: Error()
          }), Skill) : Skill).Fire ? 'fire' : 'steel', .42 + .27 * q);
        }

        contact(v, rubber, kind) {
          // Coalesce substeps and simultaneous impacts, keeping the strongest transient.
          if (v > this.pending) {
            this.pending = v;
            this.surface = rubber ? kind || 'eraser' : undefined;
          }
        }

        drop(t) {
          if (t - this.lastDrop > .11) {
            this.play('drop', .34);
            this.lastDrop = t;
          }

          if (!this.quiet && this.cheerAt < 0 && t - this.lastCheer > 1.72) this.cheerAt = t + .15;
        }

        update(t, velocity) {
          const v = this.pending;
          this.pending = 0;

          if (v >= 35 && (t - this.lastHit > .052 || v > this.previous * 1.55)) {
            const key = this.surface === 'books' ? 'drop' : this.surface === 'case' ? 'clack' : this.surface ? 'rubber' : v < 340 ? 'tick' : v < 1050 ? 'clack' : 'smash';
            this.play(key, (.12 + .74 * Math.sqrt(clamp(v / 2200))) * (this.surface ? .76 : 1));
            this.duckUntil = Math.max(this.duckUntil, t + .26);
            this.previous = v;
            this.lastHit = t;
          }

          if (this.cheerAt >= 0 && t >= this.cheerAt) {
            this.duckUntil = t + 1.47;
            this.play('cheer', .47);
            this.cheerAt = -1;
            this.lastCheer = t;
          }

          this.mix(t, velocity);
          const roll = this.bank.roll;
          if (!roll || !this.effects) return;

          if (velocity > 35) {
            roll.volume = (this.quiet ? .06 : .23) * this.effects * Math.sqrt(clamp((velocity - 35) / 1750));

            if (!this.rolling) {
              roll.play();
              this.rolling = true;
            }
          } else if (this.rolling) {
            roll.stop();
            this.rolling = false;
          }
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=d7fbbbf162e4cee4dc818852bb11f10055a03cce.js.map