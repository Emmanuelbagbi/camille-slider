/**
 * Core Motion, Easing, RAF, DOM, Matrix4 & WebGL 1.0 Renderer Engine
 * Implements frame-rate independent exponential damping, exact cubic-bezier
 * curves, SVG polygon/stroke-dash animation, dynamic text line splitting,
 * and pixel-mapped perspective WebGL plane rendering with cover/parallax shaders.
 */
(function () {
  const R = {};
  window.R = R;

  // =========================================================================
  // Math, Interpolation & Easing
  // =========================================================================

  R.Clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  R.Lerp = (a, b, t) => a * (1 - t) + b * t;
  R.iLerp = (a, b, v) => R.Clamp((v - a) / (b - a), 0, 1);
  R.Remap = (a1, b1, a2, b2, v) => R.Lerp(a2, b2, R.iLerp(a1, b1, v));
  R.Mod = (n, m) => ((n % m) + m) % m;
  R.Dist = (dx, dy) => Math.sqrt(dx * dx + dy * dy);
  R.R = (val, decimals) => {
    const scale = decimals === undefined ? 100 : 10 ** decimals;
    return Math.round(val * scale) / scale;
  };
  R.Une = (a, b, decimals) => R.R(Math.abs(a - b), decimals) !== 0;
  R.Has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  R.BM = (ctx, names) => {
    for (let i = names.length; i--; ) {
      ctx[names[i]] = ctx[names[i]].bind(ctx);
    }
  };
  R.Is = {
    str: (v) => typeof v === "string",
    obj: (v) => v === Object(v),
    arr: (v) => Array.isArray(v),
    def: (v) => v !== undefined,
    und: (v) => v === undefined,
  };
  R.Rand = {
    range: (a, b, d) => R.R(Math.random() * (b - a) + a, d),
    uniq: (len) => {
      const out = [];
      for (let i = 0; i < len; i++) out[i] = i;
      for (let i = len; i--; ) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    },
  };

  R.Ease = {
    linear: (t) => t,
    i1: (t) => 1 - Math.cos(t * (0.5 * Math.PI)),
    o1: (t) => Math.sin(t * (0.5 * Math.PI)),
    io1: (t) => -0.5 * (Math.cos(Math.PI * t) - 1),
    i2: (t) => t * t,
    o2: (t) => t * (2 - t),
    io2: (t) => (t < 0.5 ? 2 * t * t : (4 - 2 * t) * t - 1),
    i3: (t) => t * t * t,
    o3: (t) => --t * t * t + 1,
    io3: (t) => (t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1),
    i4: (t) => t * t * t * t,
    o4: (t) => 1 - --t * t * t * t,
    io4: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - 8 * --t * t * t * t),
    i5: (t) => t * t * t * t * t,
    o5: (t) => 1 + --t * t * t * t * t,
    io5: (t) => (t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * --t * t * t * t * t),
    i6: (t) => (t === 0 ? 0 : 2 ** (10 * (t - 1))),
    o6: (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)),
    io6: (t) =>
      t === 0 || t === 1
        ? t
        : (t /= 0.5) < 1
        ? 0.5 * 2 ** (10 * (t - 1))
        : 0.5 * (2 - 2 ** (-10 * --t)),
  };

  // Exact cubic-bezier solver (Newton-Raphson + bisection LUT)
  const bezA = (a1, a2) => 1 - 3 * a2 + 3 * a1;
  const bezB = (a1, a2) => 3 * a2 - 6 * a1;
  const calcBezier = (t, a1, a2) => ((bezA(a1, a2) * t + bezB(a1, a2)) * t + 3 * a1) * t;
  const getSlope = (t, a1, a2) => 3 * bezA(a1, a2) * t * t + 2 * bezB(a1, a2) * t + 3 * a1;

  function binarySubdivide(x, a, b, mX1, mX2) {
    let currX, currT, i = 0;
    do {
      currT = a + 0.5 * (b - a);
      currX = calcBezier(currT, mX1, mX2) - x;
      if (currX > 0) b = currT;
      else a = currT;
    } while (Math.abs(currX) > 1e-7 && ++i < 10);
    return currT;
  }

  function newtonRaphson(x, guessT, mX1, mX2) {
    for (let i = 0; i < 4; ++i) {
      const slope = getSlope(guessT, mX1, mX2);
      if (slope === 0) return guessT;
      guessT -= (calcBezier(guessT, mX1, mX2) - x) / slope;
    }
    return guessT;
  }

  R.Ease4 = (pts) => {
    const x1 = pts[0], y1 = pts[1], x2 = pts[2], y2 = pts[3];
    const samples = new Float32Array(11);
    if (x1 !== y1 || x2 !== y2) {
      for (let i = 0; i < 11; ++i) samples[i] = calcBezier(0.1 * i, x1, x2);
    }
    return (t) => {
      if ((x1 === y1 && x2 === y2) || t === 0 || t === 1) return t;
      let start = 0;
      let idx = 1;
      for (; idx !== 10 && samples[idx] <= t; ++idx) start += 0.1;
      --idx;
      const dist = (t - samples[idx]) / (samples[idx + 1] - samples[idx]);
      const guess = start + 0.1 * dist;
      const slope = getSlope(guess, x1, x2);
      const solvedT =
        slope >= 0.001
          ? newtonRaphson(t, guess, x1, x2)
          : slope === 0
          ? guess
          : binarySubdivide(t, start, start + 0.1, x1, x2);
      return calcBezier(solvedT, y1, y2);
    };
  };

  // =========================================================================
  // DOM, Events & Browser Sniffing
  // =========================================================================

  R.Cr = (tag) => document.createElement(tag);
  R.G = {
    id: (id, ctx) => (ctx || document).getElementById(id),
    class: (cls, ctx) => (ctx || document).getElementsByClassName(cls),
    tag: (tag, ctx) => (ctx || document).getElementsByTagName(tag),
  };
  R.Ga = (el, attr) => el.getAttribute(attr);
  R.index = (el, list) => {
    for (let i = 0; i < list.length; i++) if (el === list[i]) return i;
    return -1;
  };
  R.Index = {
    list: (el) => R.index(el, el.parentNode.children),
    class: (el, cls, ctx) => R.index(el, R.G.class(cls, ctx)),
  };
  R.PD = (e) => {
    if (e.cancelable) e.preventDefault();
  };
  R.O = (el, val) => {
    el.style.opacity = val;
  };
  R.pe = (el, val) => {
    el.style.pointerEvents = val;
  };
  R.PE = {
    all: (el) => R.pe(el, "all"),
    none: (el) => R.pe(el, "none"),
  };
  R.T = (el, x, y, unit) => {
    const u = unit === undefined ? "%" : unit;
    el.style.transform = "translate3d(" + x + u + "," + y + u + ",0)";
  };

  R.Select = {
    el: (target) => {
      if (!target) return [];
      if (R.Is.str(target)) {
        const name = target.substring(1);
        if (target.charAt(0) === "#") {
          const node = R.G.id(name);
          return node ? [node] : [];
        }
        return R.G.class(name);
      }
      return [target];
    },
  };

  R.L = (target, mode, eventName, handler) => {
    const els = R.Select.el(target);
    const prefix = eventName.substring(0, 3);
    const opts =
      prefix === "whe" || prefix === "mou" || prefix === "tou" || prefix === "poi"
        ? { passive: false }
        : false;
    const method = mode === "a" ? "addEventListener" : "removeEventListener";
    for (let i = 0; i < els.length; i++) {
      if (els[i]) els[i][method](eventName, handler, opts);
    }
  };

  R.Snif = {
    uA: navigator.userAgent.toLowerCase(),
    get iPadIOS13() {
      return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    },
    get isMobile() {
      return /mobi|android|tablet|ipad|iphone/.test(this.uA) || this.iPadIOS13;
    },
    get isFirefox() {
      return this.uA.indexOf("firefox") > -1;
    },
  };

  R.Svg = {
    shapeL: (el) => {
      if (el.tagName === "circle") return 2 * R.Ga(el, "r") * Math.PI;
      if (el.tagName === "line") {
        const dx = R.Ga(el, "x2") - R.Ga(el, "x1");
        const dy = R.Ga(el, "y2") - R.Ga(el, "y1");
        return Math.sqrt(dx * dx + dy * dy);
      }
      if (el.tagName === "polyline") {
        let total = 0, prevX = 0, prevY = 0;
        const n = el.points.numberOfItems;
        for (let i = 0; i < n; i++) {
          const pt = el.points.getItem(i);
          if (i > 0) total += R.Dist(pt.x - prevX, pt.y - prevY);
          prevX = pt.x;
          prevY = pt.y;
        }
        return total;
      }
      return el.getTotalLength();
    },
    split: (str) => {
      const out = [];
      const parts = str.trim().split(/\s+/);
      for (let i = 0; i < parts.length; i++) {
        const sub = parts[i].split(",");
        for (let j = 0; j < sub.length; j++) {
          const token = sub[j];
          out.push(isNaN(token) ? token : +token);
        }
      }
      return out;
    },
  };

  // =========================================================================
  // Visibility-Aware Global RAF Scheduler, Delay, Timer & ResizeObserver
  // =========================================================================

  let RD = 1;
  const FR = 1000 / 60;

  R.Damp = (curr, targ, factor) =>
    R.Lerp(curr, targ, 1 - Math.exp(Math.log(1 - factor) * RD));

  class TabVisibility {
    constructor() {
      this._ = [];
      this.pauseAt = 0;
      R.BM(this, ["onVisibility"]);
      R.L(document, "a", "visibilitychange", this.onVisibility);
    }
    add(listener) {
      this._.push(listener);
    }
    onVisibility() {
      const now = performance.now();
      let dt = 0;
      const fn = document.hidden
        ? ((this.pauseAt = now), "stop")
        : ((dt = now - this.pauseAt), "start");
      for (let i = this._.length; i--; ) {
        this._[i][fn](dt);
      }
    }
  }

  R.Tab = new TabVisibility();

  class RafLoop {
    constructor() {
      this._ = [];
      this.on = true;
      this.t = null;
      R.BM(this, ["loop", "tOff", "tOn"]);
      R.Tab.add({ stop: this.tOff, start: this.tOn });
      this.raf();
    }
    tOff() {
      this.on = false;
    }
    tOn(dt) {
      this.t = null;
      for (let i = this._.length; i--; ) {
        this._[i].sT += dt;
      }
      this.on = true;
    }
    add(item) {
      this._.push(item);
    }
    remove(id) {
      for (let i = this._.length; i--; ) {
        if (this._[i].id === id) {
          this._.splice(i, 1);
          return;
        }
      }
    }
    loop(now) {
      if (this.on) {
        if (!this.t) this.t = now;
        RD = Math.min((now - this.t) / FR, 4);
        this.t = now;
        for (let i = this._.length; i--; ) {
          const item = this._[i];
          if (item !== undefined) {
            if (!item.sT) item.sT = now;
            item.cb(now - item.sT);
          }
        }
      }
      this.raf();
    }
    raf() {
      requestAnimationFrame(this.loop);
    }
  }

  const GlobalRaf = new RafLoop();
  let nextRafId = 0;

  R.RafR = class {
    constructor(cb) {
      this.cb = cb;
      this.on = false;
      this.id = nextRafId++;
    }
    run() {
      if (!this.on) {
        GlobalRaf.add({ id: this.id, cb: this.cb });
        this.on = true;
      }
    }
    stop() {
      if (this.on) {
        GlobalRaf.remove(this.id);
        this.on = false;
      }
    }
  };

  R.Delay = class {
    constructor(cb, d) {
      this.cb = cb;
      this.d = d;
      R.BM(this, ["loop"]);
      this.r = new R.RafR(this.loop);
    }
    run() {
      if (this.d === 0) this.cb();
      else this.r.run();
    }
    stop() {
      this.r.stop();
    }
    loop(elapsed) {
      const clamped = R.Clamp(elapsed, 0, this.d);
      if (R.Clamp(clamped / this.d, 0, 1) === 1) {
        this.stop();
        this.cb();
      }
    }
  };

  R.Timer = class {
    constructor(opts) {
      this._ = new R.Delay(opts.cb, opts.delay);
    }
    run() {
      this._.stop();
      this._.run();
    }
  };

  class ResizeManager {
    constructor() {
      this.tick = false;
      this._ = [];
      R.BM(this, ["fn", "gRaf", "run"]);
      this.t = new R.Timer({ delay: 40, cb: this.gRaf });
      this.r = new R.RafR(this.run);
      R.L(window, "a", "resize", this.fn);
      R.L(window, "a", "orientationchange", this.fn);
    }
    add(item) {
      this._.push(item);
    }
    remove(id) {
      for (let i = this._.length; i--; ) {
        if (this._[i].id === id) {
          this._.splice(i, 1);
          return;
        }
      }
    }
    fn(e) {
      this.e = e;
      this.t.run();
    }
    gRaf() {
      if (!this.tick) {
        this.tick = true;
        this.r.run();
      }
    }
    run() {
      for (let i = 0; i < this._.length; i++) {
        this._[i].cb(this.e);
      }
      this.r.stop();
      this.tick = false;
    }
  }

  const GlobalRO = new ResizeManager();
  let nextRoId = 0;

  R.ROR = class {
    constructor(cb) {
      this.cb = cb;
      this.id = nextRoId++;
    }
    on() {
      GlobalRO.add({ id: this.id, cb: this.cb });
    }
    off() {
      GlobalRO.remove(this.id);
    }
  };

  // =========================================================================
  // Motion Tween (R.M), Timeline (R.TL), Masked Stagger (Anima), Line Split (SLine)
  // =========================================================================

  R.M = class {
    constructor(opts) {
      R.BM(this, ["gRaf", "run", "uSvg", "uLine", "uProp"]);
      this.v = this.vInit(opts);
      this.r = new R.RafR(this.run);
    }

    vInit(opts) {
      const v = {
        el: R.Select.el(opts.el),
        e: { curve: opts.e || "linear" },
        d: { origin: opts.d || 0, curr: 0 },
        delay: opts.delay || 0,
        cb: opts.cb || false,
        r: opts.r || 2,
        prog: 0,
        progE: 0,
        elapsed: 0,
      };
      v.elL = v.el.length;

      if (R.Has(opts, "update")) {
        v.up = () => opts.update(v);
      } else if (R.Has(opts, "svg")) {
        v.up = this.uSvg;
      } else if (R.Has(opts, "line")) {
        v.up = this.uLine;
      } else {
        v.up = this.uProp;
      }

      const p = opts.p || false;
      const svg = opts.svg || false;
      const line = opts.line || false;
      let hasRotate = false;

      if (p) {
        v.prop = {};
        v.propI = {};
        const keys = Object.keys(p);
        v.propL = keys.length;
        for (let i = v.propL; i--; ) {
          const key = keys[i];
          v.prop[i] = {
            name: key,
            origin: { start: p[key][0], end: p[key][1] },
            curr: p[key][0],
            start: p[key][0],
            end: p[key][1],
            unit: p[key][2] || "%",
          };
          const ch = key.charAt(0);
          const slot = ch === "r" && hasRotate ? "r2" : ch;
          hasRotate = ch === "r";
          v.propI[slot] = i;
        }
      } else if (svg) {
        v.svg = {
          type: svg.type,
          attr: svg.type === "polygon" ? "points" : "d",
          end: svg.end,
          originArr: {},
          arr: {},
          val: [],
        };
        v.svg.start = svg.start || R.Ga(v.el[0], v.svg.attr);
        v.svg.curr = v.svg.start;
        v.svg.originArr.start = R.Svg.split(v.svg.start);
        v.svg.originArr.end = R.Svg.split(v.svg.end);
        v.svg.arr.start = v.svg.originArr.start;
        v.svg.arr.end = v.svg.originArr.end;
        v.svg.arrL = v.svg.arr.start.length;
      } else if (line) {
        v.line = {
          dashed: line.dashed,
          coeff: {
            start: R.Is.def(line.start) ? (100 - line.start) / 100 : 1,
            end: R.Is.def(line.end) ? (100 - line.end) / 100 : 0,
          },
          shapeL: [],
          origin: { start: [], end: [] },
          curr: [],
          start: [],
          end: [],
        };
        for (let i = 0; i < v.elL; i++) {
          const shape = line.elWL || v.el[i];
          v.line.shapeL[i] = R.Svg.shapeL(shape);
          v.el[i].style.strokeDasharray = v.line.shapeL[i];
          v.line.origin.start[i] = v.line.coeff.start * v.line.shapeL[i];
          v.line.origin.end[i] = v.line.coeff.end * v.line.shapeL[i];
          v.line.curr[i] = v.line.origin.start[i];
          v.line.start[i] = v.line.origin.start[i];
          v.line.end[i] = v.line.origin.end[i];
        }
      }
      return v;
    }

    play(opts) {
      this.pause();
      this.vUpd(opts);
      this.delay.run();
    }

    pause() {
      this.r.stop();
      if (this.delay) this.delay.stop();
    }

    vUpd(opts) {
      const o = opts || {};
      const dir = R.Has(o, "reverse") && o.reverse ? "start" : "end";

      if (R.Has(this.v, "prop")) {
        for (let i = this.v.propL; i--; ) {
          this.v.prop[i].end = this.v.prop[i].origin[dir];
          this.v.prop[i].start = this.v.prop[i].curr;
          if (R.Has(o, "p") && R.Has(o.p, this.v.prop[i].name)) {
            if (R.Has(o.p[this.v.prop[i].name], "newEnd")) {
              this.v.prop[i].end = o.p[this.v.prop[i].name].newEnd;
            }
            if (R.Has(o.p[this.v.prop[i].name], "newStart")) {
              this.v.prop[i].start = o.p[this.v.prop[i].name].newStart;
            }
          }
        }
      } else if (R.Has(this.v, "svg")) {
        this.v.svg.arr.start =
          R.Has(o, "svg") && R.Has(o.svg, "start")
            ? o.svg.start
            : R.Svg.split(this.v.svg.curr);
        this.v.svg.arr.end =
          R.Has(o, "svg") && R.Has(o.svg, "end")
            ? o.svg.end
            : this.v.svg.originArr[dir];
      } else if (R.Has(this.v, "line")) {
        for (let i = 0; i < this.v.elL; i++) {
          this.v.line.start[i] = this.v.line.curr[i];
        }
        if (R.Has(o, "line") && R.Has(o.line, "end")) {
          this.v.line.coeff.end = (100 - o.line.end) / 100;
          for (let i = 0; i < this.v.elL; i++) {
            this.v.line.end[i] = this.v.line.coeff.end * this.v.line.shapeL[i];
          }
        } else {
          for (let i = 0; i < this.v.elL; i++) {
            this.v.line.end[i] = this.v.line.origin[dir][i];
          }
        }
      }

      this.v.d.curr = R.Has(o, "d")
        ? o.d
        : R.R(this.v.d.origin - this.v.d.curr + this.v.elapsed);
      this.v.e.curve = o.e || this.v.e.curve;
      this.v.e.calc = R.Is.str(this.v.e.curve)
        ? R.Ease[this.v.e.curve]
        : R.Ease4(this.v.e.curve);
      this.v.delay = (R.Has(o, "delay") ? o : this.v).delay;
      this.v.cb = (R.Has(o, "cb") ? o : this.v).cb;
      this.v.prog = this.v.progE = this.v.d.curr === 0 ? 1 : 0;
      this.delay = new R.Delay(this.gRaf, this.v.delay);
    }

    gRaf() {
      this.r.run();
    }

    run(elapsed) {
      if (this.v.prog === 1) {
        this.pause();
        this.v.up();
        if (this.v.cb) this.v.cb();
      } else {
        this.v.elapsed = R.Clamp(elapsed, 0, this.v.d.curr);
        this.v.prog = R.Clamp(this.v.elapsed / this.v.d.curr, 0, 1);
        this.v.progE = this.v.e.calc(this.v.prog);
        this.v.up();
      }
    }

    uProp() {
      const p = this.v.prop;
      const idx = this.v.propI;
      for (let i = this.v.propL; i--; ) {
        p[i].curr = this.lerp(p[i].start, p[i].end);
      }
      const x = R.Has(idx, "x") ? p[idx.x].curr + p[idx.x].unit : 0;
      const y = R.Has(idx, "y") ? p[idx.y].curr + p[idx.y].unit : 0;
      const tr = x + y === 0 ? 0 : "translate3d(" + x + "," + y + ",0)";
      const r1 = R.Has(idx, "r") ? p[idx.r].name + "(" + p[idx.r].curr + "deg)" : 0;
      const r2 = R.Has(idx, "r2") ? p[idx.r2].name + "(" + p[idx.r2].curr + "deg)" : 0;
      const sc = R.Has(idx, "s") ? p[idx.s].name + "(" + p[idx.s].curr + ")" : 0;
      const transform =
        tr + r1 + r2 + sc === 0 ? 0 : [tr, r1, r2, sc].filter((v) => v !== 0).join(" ");
      const op = R.Has(idx, "o") ? p[idx.o].curr : -1;

      for (let i = this.v.elL; i--; ) {
        const el = this.v.el[i];
        if (!el) continue;
        if (transform !== 0) el.style.transform = transform;
        if (op >= 0) el.style.opacity = op;
      }
    }

    uSvg() {
      const svg = this.v.svg;
      let built = "";
      for (let i = 0; i < svg.arrL; i++) {
        svg.val[i] = isNaN(svg.arr.start[i])
          ? svg.arr.start[i]
          : this.lerp(svg.arr.start[i], svg.arr.end[i]);
        built += svg.val[i] + " ";
      }
      svg.curr = built.trim();
      for (let i = 0; i < this.v.elL; i++) {
        if (this.v.el[i]) this.v.el[i].setAttribute(svg.attr, svg.curr);
      }
    }

    uLine() {
      const ln = this.v.line;
      for (let i = 0; i < this.v.elL; i++) {
        const style = this.v.el[i].style;
        ln.curr[i] = this.lerp(ln.start[i], ln.end[i]);
        style.strokeDashoffset = ln.curr[i];
        if (this.v.prog === 0) style.opacity = 1;
      }
    }

    lerp(a, b) {
      return R.R(R.Lerp(a, b, this.v.progE), this.v.r);
    }
  };

  R.TL = class {
    constructor() {
      this._ = [];
      this.d = 0;
    }
    from(opts) {
      this.d += R.Has(opts, "delay") ? opts.delay : 0;
      opts.delay = this.d;
      this._.push(new R.M(opts));
    }
    play(opts) {
      for (let i = 0; i < this._.length; i++) this._[i].play(opts);
    }
    pause() {
      for (let i = 0; i < this._.length; i++) this._[i].pause();
    }
  };

  class AnimaItem {
    constructor(opts) {
      this.propArr = opts.prop;
      this.propArrL = this.propArr.length;
      this.prop = [];
      this.prog = {
        show: {
          start: opts.index * opts.delay,
          end: 1 - (opts.length - 1 - opts.index) * opts.delay,
        },
        hide: { start: 0, end: 1 },
      };
      this.curr = [];
      for (let i = 0; i < this.propArrL; i++) {
        const spec = this.propArr[i];
        this.curr[i] = spec[1];
        this.prop[i] = { round: spec[0] === "y" || spec[0] === "x" ? 3 : 6 };
      }
    }
    prepare(opts) {
      this.isShow = opts.isShow;
      const running = opts.isRunning;
      for (let i = 0; i < this.propArrL; i++) {
        const [name, startVal, endVal] = this.propArr[i];
        if (name === "opacity") {
          if (this.isShow) {
            this.prop[i].start = running ? this.curr[i] : startVal;
            this.prop[i].end = endVal;
          } else {
            this.prop[i].start = this.curr[i];
            this.prop[i].end = startVal;
          }
        } else {
          if (this.isShow) {
            this.prop[i].start = running ? this.curr[i] : startVal;
            this.prop[i].end = 0;
          } else {
            this.prop[i].start = this.curr[i];
            this.prop[i].end = opts.propEndIsEnd ? endVal : startVal;
          }
        }
      }
      const range = this.isShow && !running ? this.prog.show : this.prog.hide;
      this.prog.start = range.start;
      this.prog.end = range.end;
    }
    loop(opts) {
      const els = opts.el;
      const elL = opts.elL;
      const xy = [0, 0];
      const remapped = R.Remap(this.prog.start, this.prog.end, 0, 1, opts.prog);
      const eased = opts.rEase(remapped);
      let rot = "";
      let op = "";
      for (let i = 0; i < this.propArrL; i++) {
        const name = this.propArr[i][0];
        const p = this.prop[i];
        this.curr[i] = R.R(R.Lerp(p.start, p.end, eased), p.round);
        if (name === "y") xy[1] = this.curr[i];
        else if (name === "x") xy[0] = this.curr[i];
        else if (name === "rotateX") rot = " rotateX(" + this.curr[i] + "deg)";
        else if (name === "opacity") op = this.curr[i];
      }
      for (let i = 0; i < elL; i++) {
        const st = els[i].style;
        st.transform = "translate3d(" + xy[0] + "%," + xy[1] + "%,0)" + rot;
        if (op !== "") st.opacity = op;
      }
    }
  }

  class AnimaLine {
    constructor(opts) {
      this.delay = opts.delay;
      this.random = opts.random;
      this.element = [];
      this.elementL = [];
      this.obj = [];
      this.objL = opts.el.length;
      this.randUniq = [];
      for (let i = 0; i < this.objL; i++) {
        this.element[i] = opts.descendant === 2 ? opts.el[i].children : [opts.el[i]];
        this.elementL[i] = this.element[i].length;
        this.obj[i] = new AnimaItem({
          index: opts.indexStart + i,
          length: opts.objLength,
          delay: this.delay,
          prop: opts.prop,
        });
        this.randUniq[i] = i;
      }
    }
    prepare(opts) {
      if (!opts.isRunning && this.random) {
        this.randUniq = R.Rand.uniq(this.objL);
      }
      for (let i = 0; i < this.objL; i++) this.obj[i].prepare(opts);
    }
    loop(opts) {
      for (let i = 0; i < this.objL; i++) {
        this.obj[i].loop({
          el: this.element[this.randUniq[i]],
          elL: this.elementL[i],
          prog: opts.prog,
          rEase: opts.rEase,
        });
      }
    }
  }

  class Anima {
    constructor(opts) {
      this.delay = opts.delay || 0;
      const together = opts.lineStartTogether || false;
      const descendant = opts.descendant;
      const random = opts.random || false;
      let el = opts.el;
      if (R.Is.und(el.length)) el = [el];
      this.lineL = el.length;
      this.start = opts.prop[0][1];
      this.objLength = this.lineL;
      const firstChildren = el[0].children;
      if (descendant > 0 && this.lineL === 1 && firstChildren.length > 1) {
        this.objLength = firstChildren.length;
      }
      this.line = [];
      this.isRunning = false;
      let offset = 0;
      for (let i = 0; i < this.lineL; i++) {
        const targets = descendant === 0 ? [el[i]] : el[i].children;
        this.line[i] = new AnimaLine({
          length: this.lineL,
          objLength: this.objLength,
          indexStart: offset,
          descendant,
          el: targets,
          prop: opts.prop,
          delay: this.delay,
          random,
        });
        if (!together) offset += this.line[i].objL;
      }
    }

    motion(opts) {
      if (this.letterAnim) this.letterAnim.pause();
      const isShow = opts.action === "show";
      const d = opts.d;
      const easeFn = R.Ease[opts.e];
      const lines = this.line;
      const lineL = this.lineL;
      const curr0 = lines[0].obj[0].curr[0];
      let propEndIsEnd = false;
      if (!isShow) {
        propEndIsEnd =
          (this.start < 0 && curr0 > 0) ||
          (this.start > 0 && curr0 < 0) ||
          Math.abs(curr0) < Math.abs(0.3 * this.start);
      }
      let delay = opts.delay;
      if (isShow && this.isRunning) delay = 0;
      for (let i = 0; i < lineL; i++) {
        lines[i].prepare({ isShow, isRunning: this.isRunning, propEndIsEnd });
      }
      const norm = isShow ? 1 - (this.objLength - 1) * this.delay : 1;
      this.letterAnim = new R.M({
        delay,
        d: d / norm,
        update: (v) => {
          for (let i = 0; i < lineL; i++) {
            lines[i].loop({ prog: v.prog, rEase: easeFn });
          }
        },
        cb: () => {
          this.isRunning = false;
        },
      });
      return {
        play: () => {
          this.isRunning = true;
          this.letterAnim.play();
        },
      };
    }
  }

  class SLine {
    constructor(opts) {
      this.el = R.Select.el(opts.el)[0];
      this.txt = this.el.innerHTML;
      const tmp = R.Cr("div");
      tmp.innerHTML = this.txt;
      const nodes = tmp.childNodes;
      this.arr = [];
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (node.nodeType === 3) {
          const words = node.nodeValue.split(" ");
          for (let j = 0; j < words.length; j++) {
            this.arr.push({ type: "txt", word: words[j] === "" ? " " : words[j] });
          }
        } else if (node.tagName === "BR") {
          this.arr.push({ type: "br" });
        } else if (node.tagName === "A") {
          const parts = node.outerHTML.split(node.textContent);
          this.arr.push({
            type: "a",
            start: parts[0],
            end: parts[1],
            word: node.textContent.split(" "),
          });
        }
      }
      this.arrL = this.arr.length;
    }

    resize(opts) {
      this.el.innerHTML = this.txt;
      const maxWidth = this.el.offsetWidth;
      const probe = R.Cr("div");
      const ps = probe.style;
      ps.visibility = "hidden";
      ps.position = "absolute";
      ps.whiteSpace = "nowrap";
      const cs = window.getComputedStyle(this.el);
      ps.fontFamily = cs.getPropertyValue("font-family");
      ps.fontSize = cs.getPropertyValue("font-size");
      ps.fontWeight = cs.getPropertyValue("font-weight");
      ps.letterSpacing = cs.getPropertyValue("letter-spacing");
      document.body.prepend(probe);

      const lines = [];
      let measure = "";
      let lineHtml = "";

      for (let i = 0; i < this.arrL; i++) {
        const item = this.arr[i];
        if (item.type === "txt") {
          const w = item.word;
          const sp = w === " " ? "" : " ";
          probe.innerHTML = measure + w;
          if (probe.offsetWidth >= maxWidth && lineHtml.trim() !== "") {
            lines.push(lineHtml.trim());
            measure = w + sp;
            lineHtml = w + sp;
          } else {
            measure += w + sp;
            lineHtml += w + sp;
          }
        } else if (item.type === "a") {
          measure = measure.replace(/\s?$/, "");
          lineHtml = lineHtml.replace(/\s?$/, "");
          for (let j = 0; j < item.word.length; j++) {
            const w = item.word[j];
            const isLast = j === item.word.length - 1;
            const sp = isLast ? "" : " ";
            probe.innerHTML = measure + w;
            if (probe.offsetWidth >= maxWidth && lineHtml.trim() !== "") {
              lines.push(j === 0 ? lineHtml.trim() : lineHtml.trim() + item.end);
              measure = w + sp;
              lineHtml = isLast ? item.start + w + item.end + sp : item.start + w + sp;
            } else {
              measure += w + sp;
              let seg = w;
              if (j === 0) seg = item.start + seg;
              if (isLast) seg += item.end;
              lineHtml += seg + sp;
            }
          }
        } else if (item.type === "br") {
          lines.push(lineHtml.trim());
          measure = "";
          lineHtml = "";
        }
      }

      const trimmed = lineHtml.trim();
      if (trimmed !== "" && trimmed !== lines[lines.length - 1]) {
        lines.push(trimmed);
      }

      let out = "";
      for (let i = 0; i < lines.length; i++) {
        out += opts.tag.start + (lines[i] === "" ? "&nbsp;" : lines[i]) + opts.tag.end;
      }
      probe.parentNode.removeChild(probe);
      this.el.innerHTML = out;
    }
  }

  // =========================================================================
  // 4x4 Matrix Math & Pixel-Exact Perspective Camera
  // =========================================================================

  function mat4Create() {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  }

  function mat4Identity(m) {
    m[0] = 1; m[1] = 0; m[2] = 0; m[3] = 0;
    m[4] = 0; m[5] = 1; m[6] = 0; m[7] = 0;
    m[8] = 0; m[9] = 0; m[10] = 1; m[11] = 0;
    m[12] = 0; m[13] = 0; m[14] = 0; m[15] = 1;
    return m;
  }

  function mat4Invert(out, a) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

    const b00 = a00 * a11 - a01 * a10;
    const b01 = a00 * a12 - a02 * a10;
    const b02 = a00 * a13 - a03 * a10;
    const b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11;
    const b05 = a02 * a13 - a03 * a12;
    const b06 = a20 * a31 - a21 * a30;
    const b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30;
    const b09 = a21 * a32 - a22 * a31;
    const b10 = a21 * a33 - a23 * a31;
    const b11 = a22 * a33 - a23 * a32;

    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return out;
    det = 1 / det;

    out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
    out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
    out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
    out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
    out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
    out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
    out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
    out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
    out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return out;
  }

  function mat4Perspective(out, fovy, aspect, near, far) {
    const f = 1 / Math.tan(0.5 * fovy);
    const nf = 1 / (near - far);
    out[0] = f / aspect; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = f; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = (far + near) * nf; out[11] = -1;
    out[12] = 0; out[13] = 0; out[14] = 2 * far * near * nf; out[15] = 0;
    return out;
  }

  function mat4Multiply(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

    let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

    b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
    out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

    b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
    out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;

    b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
    out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    return out;
  }

  function mat4Translate(out, v) {
    const x = v[0], y = v[1], z = v[2];
    out[12] = out[0] * x + out[4] * y + out[8] * z + out[12];
    out[13] = out[1] * x + out[5] * y + out[9] * z + out[13];
    out[14] = out[2] * x + out[6] * y + out[10] * z + out[14];
    out[15] = out[3] * x + out[7] * y + out[11] * z + out[15];
    return out;
  }

  function mat4Scale(out, v) {
    const x = v[0], y = v[1], z = v[2];
    out[0] *= x; out[1] *= x; out[2] *= x; out[3] *= x;
    out[4] *= y; out[5] *= y; out[6] *= y; out[7] *= y;
    out[8] *= z; out[9] *= z; out[10] *= z; out[11] *= z;
    return out;
  }

  class Camera {
    constructor() {
      this.near = 1;
      this.far = 2000;
      this.fov = 45;
      this.aspect = 1;
      this.projectionMatrix = mat4Create();
      this.matrixCamera = mat4Create();
    }
    resize(opts) {
      if (opts) this.aspect = opts.aspect;
      const rad = this.fov * (Math.PI / 180);
      this.projectionMatrix = mat4Perspective(
        this.projectionMatrix,
        rad,
        this.aspect,
        this.near,
        this.far
      );
      const semi = window._A.winSemi;
      this.posOrigin = {
        x: semi.w,
        y: -semi.h,
        z: semi.h / Math.tan((Math.PI * this.fov) / 360),
      };
      window._A.rgl.uProjectionMatrix(this.projectionMatrix);
    }
    render(offset) {
      mat4Identity(this.matrixCamera);
      mat4Translate(this.matrixCamera, [
        this.posOrigin.x + offset.x,
        this.posOrigin.y + offset.y,
        this.posOrigin.z + offset.z,
      ]);
      return mat4Invert(this.matrixCamera, this.matrixCamera);
    }
  }

  // =========================================================================
  // WebGL Texture Loader, Shader Program, Geometry & PlaneTex Renderer
  // =========================================================================

  class TextureLoader {
    constructor(gl) {
      this.gl = gl;
      this.tex = {};
      this.cacheBySrc = {};
    }

    run(cb) {
      const A = window._A;
      this.cb = cb;
      const activeUrl = A.route.new.url;
      this.dom = R.G.id("load-no").children[0];
      this.no = 0;
      this.texL = 0;
      this.displayPct = 0;
      this.startTime = performance.now();
      this.minPreloadMs = 650; // Crisp observable 0% -> 100% preloader count-up
      R.BM(this, ["loop"]);
      this.raf = new R.RafR(this.loop);

      const keys = Object.keys(A.data);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const entry = A.data[key];
        if (entry.preload || activeUrl === key) {
          this.loadGroup(key, entry);
        }
      }
      this.raf.run();
    }

    loadGroup(url, media) {
      this.tex[url] = [];
      for (let i = 0; i < media.texL; i++) {
        this.texL++;
        this.loadOne(url, i, media.tex[i]);
      }
    }

    loadOne(url, index, src) {
      const existing = this.cacheBySrc[src];
      if (existing) {
        if (existing.ready) {
          this.tex[url][index] = existing.record;
          this.no++;
        } else {
          existing.waiters.push(() => {
            this.tex[url][index] = existing.record;
            this.no++;
          });
        }
        return;
      }

      const slot = { ready: false, record: null, waiters: [] };
      this.cacheBySrc[src] = slot;

      const img = new Image();
      img.crossOrigin = "anonymous";
      const finalize = () => {
        const attrib = this.texInit(img);
        slot.record = { attrib, element: img, type: "img" };
        slot.ready = true;
        this.tex[url][index] = slot.record;
        this.no++;
        for (let i = 0; i < slot.waiters.length; i++) slot.waiters[i]();
        slot.waiters.length = 0;
      };
      img.onload = finalize;
      img.onerror = () => {
        // Fallback 1x1 dark texture if an image ever fails to load
        const c = document.createElement("canvas");
        c.width = 16;
        c.height = 9;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, 0, 16, 9);
        const attrib = this.texInit(c);
        slot.record = { attrib, element: c, type: "img" };
        slot.ready = true;
        this.tex[url][index] = slot.record;
        this.no++;
        for (let i = 0; i < slot.waiters.length; i++) slot.waiters[i]();
        slot.waiters.length = 0;
      };
      img.src = src;
    }

    texInit(source) {
      const gl = this.gl;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return texture;
    }

    loop() {
      const realRatio = this.texL === 0 ? 1 : this.no / this.texL;
      const timeRatio = R.Clamp((performance.now() - this.startTime) / this.minPreloadMs, 0, 1);
      const targetPct = Math.round(100 * Math.min(realRatio, timeRatio));

      if (targetPct !== this.displayPct) {
        this.displayPct = targetPct;
        this.dom.textContent = targetPct + "%";
      }

      if (this.no === this.texL && timeRatio >= 1) {
        this.dom.textContent = "100%";
        this.raf.stop();
        this.cb();
      }
    }
  }

  let programIdCounter = 1;

  class Program {
    constructor(opts) {
      const rgl = window._A.rgl;
      this.gl = rgl.gl;
      this.renderer = rgl.renderer;
      this.uniform = opts.uniform || {};
      this.id = programIdCounter++;
      this.program = this.createProgram();
      this.uniform.g = { type: "Matrix4fv" };
      this.uniform.h = { type: "Matrix4fv" };
      this.getLocations(this.uniform, "Uniform");
      rgl.uProjectionMatrix = (mat) => {
        this.uniform.g.value = mat;
      };
    }

    createProgram() {
      const gl = this.gl;
      const vsSrc =
        "precision highp float;" +
        "attribute vec2 c;" +
        "attribute vec2 f;" +
        "varying vec2 a;" +
        "uniform vec2 d;" +
        "uniform vec2 e;" +
        "uniform mat4 g;" +
        "uniform mat4 h;" +
        "void main(){" +
        "  gl_Position = g * h * vec4(c.x, c.y, 0.0, 1.0);" +
        "  a = (f - 0.5) / d + 0.5 + e;" +
        "}";
      const fsSrc =
        "precision highp float;" +
        "varying vec2 a;" +
        "uniform sampler2D b;" +
        "void main(){" +
        "  gl_FragColor = texture2D(b, a);" +
        "}";

      const vs = this.compileShader(vsSrc, gl.VERTEX_SHADER);
      const fs = this.compileShader(fsSrc, gl.FRAGMENT_SHADER);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return prog;
    }

    compileShader(src, type) {
      const sh = this.gl.createShader(type);
      this.gl.shaderSource(sh, src);
      this.gl.compileShader(sh);
      return sh;
    }

    getLocations(map, kind) {
      for (const key in map) {
        if (R.Has(map, key)) {
          map[key].location = this.gl["get" + kind + "Location"](this.program, key);
        }
      }
    }

    setUniforms() {
      for (const key in this.uniform) {
        if (!R.Has(this.uniform, key)) continue;
        const u = this.uniform[key];
        const fn = "uniform" + u.type;
        if (u.type.substring(0, 6) === "Matrix") {
          this.gl[fn](u.location, false, u.value);
        } else {
          this.gl[fn](u.location, u.value);
        }
      }
    }

    use() {
      if (this.renderer.programCurrId !== this.id) {
        this.gl.useProgram(this.program);
        this.renderer.programCurrId = this.id;
      }
    }
  }

  class Geo {
    constructor(opts) {
      const rgl = window._A.rgl;
      this.gl = rgl.gl;
      this.renderer = rgl.renderer;
      this.program = opts.program;
      this.mode = opts.mode;
      this.face = opts.face;
      this.attrib = opts.attrib;
      if (this.renderer.vertexArray) this.renderer.vertexArray.bind(null);
      this.program.getLocations(this.attrib, "Attrib");
      this.modelMatrix = mat4Create();
    }

    setVAO() {
      const va = this.renderer.vertexArray;
      if (va) {
        this.vao = va.create();
        va.bind(this.vao);
        this.setAttribs();
        va.bind(null);
      } else {
        this.setAttribs();
      }
    }

    setAttribs() {
      const gl = this.gl;
      for (const key in this.attrib) {
        if (!R.Has(this.attrib, key)) continue;
        const attr = this.attrib[key];
        const isIdx = key === "index";
        const ctor = attr.data.constructor;
        attr.type =
          ctor === Float32Array
            ? gl.FLOAT
            : ctor === Uint16Array
            ? gl.UNSIGNED_SHORT
            : gl.UNSIGNED_INT;
        attr.count = attr.data.length / attr.size;
        attr.target = isIdx ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
        attr.buffer = gl.createBuffer();
        gl.bindBuffer(attr.target, attr.buffer);
        gl.bufferData(attr.target, attr.data, gl.STATIC_DRAW);
        if (!isIdx) {
          gl.enableVertexAttribArray(attr.location);
          gl.vertexAttribPointer(attr.location, attr.size, attr.type, false, 0, 0);
        }
      }
    }

    bindFallbackAttribs() {
      const gl = this.gl;
      for (const key in this.attrib) {
        if (!R.Has(this.attrib, key)) continue;
        const attr = this.attrib[key];
        gl.bindBuffer(attr.target, attr.buffer);
        if (key !== "index") {
          gl.enableVertexAttribArray(attr.location);
          gl.vertexAttribPointer(attr.location, attr.size, attr.type, false, 0, 0);
        }
      }
    }

    draw(plane) {
      const gl = this.gl;
      const renderer = this.renderer;
      renderer.setFaceCulling(this.face);
      this.program.use();

      mat4Identity(this.modelMatrix);
      mat4Multiply(this.modelMatrix, this.modelMatrix, renderer.viewMatrix);

      const lr = plane.lerp;
      const ez = plane.ease;
      const it = plane.intro;
      const x = lr.x + it.x;
      const y = lr.y + ez.y + it.y;
      const w = lr.w + it.w;
      const h = lr.h + it.h;
      const sc = lr.scale + it.scale + ez.scale;

      mat4Translate(this.modelMatrix, [x, -y, 0]);
      mat4Scale(this.modelMatrix, [w, h, 1]);

      let coverY = 1;
      let coverX = plane.media.ratio.wh / (w / h || 1);
      if (coverX < 1) {
        coverY = 1 / coverX;
        coverX = 1;
      }

      const u = this.program.uniform;
      u.d.value = [coverX * sc, coverY * sc];
      u.e.value = [lr.pX, (lr.pY + ez.pY) / coverY];
      u.h.value = this.modelMatrix;

      this.program.setUniforms();
      gl.bindTexture(gl.TEXTURE_2D, this.attrib.f.tex);
      if (renderer.vertexArray) {
        renderer.vertexArray.bind(this.vao);
      } else {
        this.bindFallbackAttribs();
      }
      const idxAttr = this.attrib.index;
      gl.drawElements(gl[this.mode], idxAttr.count, idxAttr.type, 0);
    }
  }

  function createUnitPlane(pts) {
    const hPts = pts.h;
    const vPts = pts.v;
    const cols = hPts - 1;
    const rows = vPts - 1;
    const dx = 1 / cols;
    const dy = 1 / rows;

    const pos = [];
    for (let r = 0; r < vPts; r++) {
      const py = r * dy - 1;
      for (let c = 0; c < hPts; c++) {
        pos.push(c * dx, py);
      }
    }

    const index = [];
    for (let r = 0; r < rows; r++) {
      const rowA = hPts * r;
      const rowB = rowA + hPts;
      for (let c = 0; c < hPts; c++) {
        const b = rowB + c;
        index.push(rowA + c, b);
        if (c === cols && r < rows - 1) {
          index.push(b, hPts * (r + 1));
        }
      }
    }

    const uv = [];
    for (let r = 0; r < vPts; r++) {
      const vy = 1 - r / rows;
      for (let c = 0; c < hPts; c++) {
        uv.push(c / cols, vy);
      }
    }
    return { pos, index, texture: uv };
  }

  class PlaneTex {
    constructor(opts) {
      const texList = window._A.rgl.renderer.texture.tex[opts.url];
      const count = texList.length;
      this.planeL = opts.isHomeLarge ? count * count : count;
      this.lerp = {
        prop: ["x", "y", "w", "h", "scale", "opacity", "pY"],
        r6: ["scale", "opacity", "pY"],
        propL: 7,
      };
      R.BM(this, ["unequal"]);

      const baseLerp = { x: 0, y: 0, w: 0, h: 0, opacity: 1, scale: 1, pY: 0, pX: 0 };
      const baseEase = { y: 0, pY: 0, scale: 0 };
      const baseIntro = { x: 0, y: 0, w: 0, h: 0, scale: 0 };
      const meshData = createUnitPlane({ h: 2, v: 2 });

      this.plane = [];
      for (let i = 0; i < this.planeL; i++) {
        const texRecord = texList[i % count];
        const el = texRecord.element;
        const w = el.naturalWidth || el.width || 1600;
        const h = el.naturalHeight || el.height || 900;
        const geo = new Geo({
          program: opts.p,
          mode: "TRIANGLE_STRIP",
          face: "FRONT",
          attrib: {
            c: { size: 2, data: new Float32Array(meshData.pos) },
            index: { size: 1, data: new Uint16Array(meshData.index) },
            f: { size: 2, tex: texRecord.attrib, data: new Float32Array(meshData.texture) },
          },
        });
        geo.setVAO();
        this.plane[i] = {
          zIndex: 0,
          lerp: { ...baseLerp },
          ease: { ...baseEase },
          intro: { ...baseIntro },
          tex: texRecord,
          media: {
            obj: el,
            dimension: { width: w, height: h },
            ratio: { wh: w / h, hw: h / w },
          },
          out: false,
          geo,
        };
      }
    }

    draw(activeFrame) {
      const A = window._A;
      const winW = A.win.w;
      const winH = A.win.h;

      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < this.planeL; i++) {
          const p = this.plane[i];
          if (p.zIndex !== pass) continue;
          const x = p.lerp.x + p.intro.x;
          const y = p.lerp.y + p.ease.y + p.intro.y;
          const w = p.lerp.w + p.intro.w;
          const h = p.lerp.h + p.intro.h;
          const visible =
            x < winW && x + w > 0 && y < winH && y + h > 0 &&
            p.lerp.opacity > 0 && w > 0 && h > 0;

          if (visible && (activeFrame || A.mutating)) {
            if (p.out) p.out = false;
            p.geo.draw(p);
          } else if (!p.out) {
            p.out = true;
            p.geo.draw(p);
          }
        }
      }
    }

    unequal(opts) {
      const prec = this.lerp.r6.includes(opts.prop) ? 6 : 2;
      return R.R(Math.abs(opts.a[opts.prop] - opts.b[opts.prop]), prec) !== 0;
    }
  }

  class Renderer {
    constructor(opts) {
      this.gl = window._A.rgl.gl;
      this.page = opts.page;
      this.state = { cullFace: null };
      this.hadDrawLastFrame = false;
      this.setBlendFunc();

      const ext = this.gl.getExtension("OES_vertex_array_object");
      if (ext) {
        this.vertexArray = {
          create: ext.createVertexArrayOES.bind(ext),
          bind: ext.bindVertexArrayOES.bind(ext),
        };
      } else {
        this.vertexArray = null;
      }

      this.programCurrId = null;
      this.viewport = { width: null, height: null };
      this.camera = new Camera();
      this.texture = new TextureLoader(this.gl);
      this.texture.run(opts.cb);
    }

    setFaceCulling(face) {
      if (this.state.cullFace !== face) {
        this.state.cullFace = face;
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.cullFace(this.gl[face]);
      }
    }

    setBlendFunc() {
      const gl = this.gl;
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    resize() {
      const A = window._A;
      const win = A.win;
      const dpr = win.w > 600 ? 1.5 : 3;
      this.width = win.w;
      this.height = win.h;
      const cw = Math.round(this.width * dpr);
      const ch = Math.round(this.height * dpr);
      this.gl.canvas.width = cw;
      this.gl.canvas.height = ch;
      this.camera.resize({ aspect: cw / ch });
      A.rgl.clear();
      this.resizing = true;
      if (this.viewport.width !== cw || this.viewport.height !== ch) {
        this.viewport.width = cw;
        this.viewport.height = ch;
        this.gl.viewport(0, 0, cw, ch);
        this.viewMatrix = this.camera.render({ x: 0, y: 0, z: 0 });
      }
    }

    render(planes) {
      const A = window._A;
      const route = A.route;
      const oldPage = route.old.page;
      const newPage = route.new.page;
      const isNewGL = this.page.includes(newPage);
      const isOldGL = this.page.includes(oldPage);

      let active = this.resizing || A.e.s.rqd || A.e.load.moving;
      if (this.resizing) this.resizing = false;
      if (!active && isOldGL && A.e[oldPage].gl.moving) active = true;
      if (!active && isNewGL && A.e[newPage].gl.moving) active = true;

      const list = [];
      if (isOldGL) {
        if (isNewGL) list.push(route.new.url);
        if (A.mutating || A.e[oldPage].gl.moving) list.push(route.old.url);
      } else {
        if (A.e.load.moving) list.push("load");
        if (isNewGL) list.push(route.new.url);
      }

      if (list.length === 0) {
        if (this.hadDrawLastFrame) {
          A.rgl.clear();
          this.hadDrawLastFrame = false;
        }
        return;
      }

      if (active || A.mutating) {
        A.rgl.clear();
      }

      for (let i = 0; i < list.length; i++) {
        const key = list[i];
        if (key === "/") {
          planes.large.draw(active);
          planes.small.draw(active);
        } else if (planes[key]) {
          planes[key].draw(active);
        }
      }
      this.hadDrawLastFrame = true;
    }
  }

  class RGL {
    constructor() {
      const canvas = R.G.id("gl");
      this.gl = canvas.getContext("webgl", { antialias: true, alpha: true });
      this._ = {};
      R.BM(this, ["resize", "loop"]);
      this.raf = new R.RafR(this.loop);
    }

    load(cb) {
      this.renderer = new Renderer({ page: ["ho", "wo"], cb });
      this.program = new Program({
        uniform: {
          d: { type: "2fv", value: [1, 1] },
          e: { type: "2fv", value: [0, 0] },
        },
      });
    }

    intro() {
      const data = window._A.data;
      const keys = Object.keys(data);
      this._.load = new PlaneTex({ p: this.program, url: "load" });
      this._.large = new PlaneTex({ p: this.program, url: "/", isHomeLarge: true });
      this._.small = new PlaneTex({ p: this.program, url: "/" });
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (key !== "/" && key !== "load") {
          this._[key] = new PlaneTex({ p: this.program, url: key });
        }
      }
    }

    run() {
      new R.ROR(this.resize).on();
      this.resize();
      this.raf.run();
    }

    resize() {
      this.renderer.resize();
    }

    loop() {
      this.renderer.render(this._);
    }

    clear() {
      this.gl.clearColor(0, 0, 0, 0);
      this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    }
  }

  // =========================================================================
  // 5x5 Staggered Column WebGL Preloader Mosaic
  // =========================================================================

  class Load {
    constructor() {
      this.moving = false;
    }

    intro() {
      const A = window._A;
      this.url = A.route.new.url;
      this.isHome = A.is.ho;
      this.isWork = A.is.wo;
      this.isAbout = A.is.ab;

      const glPlanes = A.rgl._;
      this.texLoad = glPlanes.load.plane;
      this.texL = glPlanes.load.planeL;
      this.tex = [];
      this.y = [];

      if (this.isHome) {
        this.texLarge = glPlanes.large.plane;
        this.texMain = this.texLarge[0];
        this.texSmall = glPlanes.small.plane;
        this.texSmallL = glPlanes.small.planeL;
      } else if (this.isWork) {
        this.texMain = glPlanes[this.url].plane[0];
      } else {
        this.texMain = this.texLoad[12];
      }

      this.resizeA();
    }

    resizeA() {
      const A = window._A;
      if (!A.introducing) return;

      const winW = A.win.w;
      const winH = A.win.h;
      const gap = 30 * A.winWpsdW;
      const tileW = (winW - 4 * gap) / 4;
      const tileH = (tileW * winH) / winW;
      const stepY = tileH + gap;
      const stepX = tileW + gap;
      const halfStepY = 0.5 * stepY;
      const n = winH + 0.5 * (5 * tileH + 4 * gap - winH);
      const p = 12 * tileH;

      const fullW = winW + 2;
      const fullH = winH + 2;
      const bigGap = (gap * fullW) / tileW;
      const fullStepY = fullH + bigGap;
      const fullStepX = fullW + bigGap;

      for (let t = 0; t < this.texL; t++) {
        const isCenter = t === 12;
        const col = Math.floor(t / 5);
        const isOdd = col % 2 === 1;
        const colOff = col - 2;
        const colDist = Math.abs(colOff);
        const row = t % 5;
        const rowOff = row - 2;

        this.y[t] = isOdd
          ? -(n - halfStepY + (4 - row) * p + colDist * tileH + 20)
          : n + row * p + colDist * tileH + 20;

        const gridX = 0.5 * (winW - tileW) + colOff * stepX;
        const gridY = 0.5 * (winH - tileH) + rowOff * stepY - (isOdd ? halfStepY : 0);
        const expX = 0.5 * (winW - fullW) + colOff * fullStepX;
        const expY = 0.5 * (winH - fullH) + rowOff * fullStepY - (isOdd ? 0.5 * fullStepY : 0);

        this.tex[t] = {
          x: gridX - expX,
          y: gridY - expY,
          w: tileW - fullW,
          h: tileH - fullH,
          scale: isCenter ? 0.5 : 0,
        };

        const plane = isCenter ? this.texMain : this.texLoad[t];
        plane.lerp.x = expX;
        plane.lerp.y = expY;
        plane.lerp.w = fullW;
        plane.lerp.h = fullH;
        plane.intro.x = this.tex[t].x;
        plane.intro.y = this.tex[t].y + this.y[t];
        plane.intro.w = this.tex[t].w;
        plane.intro.h = this.tex[t].h;
        plane.intro.scale = this.tex[t].scale;
      }

      if (this.isHome) {
        const small = A.e.ho.gl.data.in.small;
        this.bottomY = winH + small.gap.x - small.y;
      }
    }

    fx(opts) {
      if (this.isHome) {
        for (let k = 0; k < this.texSmallL; k++) {
          (k === 0 ? this.texSmall : this.texLarge)[9 * k].intro.y = this.bottomY;
        }
      }

      const easeCols = R.Ease4([0.8, 0, 0.1, 1]);
      const easeZoom = R.Ease4([0.72, 0, 0.11, 1]);

      this.introFx = new R.M({
        d: 5000,
        e: "linear",
        delay: opts.delay,
        update: (v) => {
          this.moving = true;
          const prog = v.prog;
          const colP = easeCols(R.iLerp(0, 0.65, prog));
          const zoomP = easeZoom(R.iLerp(0.4, 1, prog));
          for (let t = 0; t < this.texL; t++) {
            const plane = t === 12 ? this.texMain : this.texLoad[t];
            const colOffset = R.Lerp(this.y[t], 0, colP);
            plane.intro.x = R.Lerp(this.tex[t].x, 0, zoomP);
            plane.intro.y = R.Lerp(this.tex[t].y, 0, zoomP) + colOffset;
            plane.intro.w = R.Lerp(this.tex[t].w, 0, zoomP);
            plane.intro.h = R.Lerp(this.tex[t].h, 0, zoomP);
            plane.intro.scale = R.Lerp(this.tex[t].scale, 0, zoomP);
          }
        },
        cb: () => {
          this.moving = false;
        },
      });

      const thumbAnims = [];
      if (this.isHome) {
        for (let k = 0; k < this.texSmallL; k++) {
          thumbAnims[k] = new R.M({
            d: 1500,
            e: "o6",
            delay: 3200 + 50 * k,
            update: (v) => {
              this.moving = true;
              (k === 0 ? this.texSmall : this.texLarge)[9 * k].intro.y = R.Lerp(
                this.bottomY,
                0,
                v.progE
              );
            },
            cb: () => {
              this.moving = false;
            },
          });
        }
      }

      return {
        play: () => {
          this.introFx.play();
          if (this.isHome) {
            for (let k = 0; k < this.texSmallL; k++) thumbAnims[k].play();
          }
        },
      };
    }
  }

  window.ENGINE_CORE = {
    Anima,
    SLine,
    RGL,
    Load,
  };
})();
