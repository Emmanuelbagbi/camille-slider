/* ==========================================================================
   Pages, Preloader, Dual-Mode Home Slider, Work Case Studies, About Minimap,
   Virtual Scroll & Exact Route Transition Choreography
   ========================================================================== */

(function () {
  const R = window.R;
  const { Anima, SLine, RGL } = window.ENGINE_CORE;

  /* --------------------------------------------------------------------------
     Viewport & Router Helpers
     -------------------------------------------------------------------------- */

  function Router(url) {
    const A = window._A;
    const page = A.config.routes[url].page;
    const curr = A.route.new;
    const prev = A.route.old;
    A.route.old = curr;
    A.route.new = { url, page };
    A.is[curr.page] = false;
    A.is[page] = true;
    if (prev.page) A.was[prev.page] = false;
    A.was[curr.page] = true;
  }

  class Win {
    constructor(device) {
      window._A.win = { w: 0, h: 0 };
      this.d = device;
      R.BM(this, ["resize"]);
      new R.ROR(this.resize).on();
      this.resize();
    }
    resize() {
      const A = window._A;
      const w = window.innerWidth;
      const h = window.innerHeight;
      A.win = { w, h };
      A.winSemi = { w: 0.5 * w, h: 0.5 * h };
      A.winRatio = { wh: w / h };
      A.isOver169 = A.winRatio.wh > 16 / 9;
      const psd = A.config.psd[this.d];
      A.psd = { h: psd.h, w: psd.w };
      A.winWpsdW = w / A.psd.w;
      A.winHpsdH = h / A.psd.h;
      A.sFxS = 0.9 * A.win.h;
    }
  }

  /* --------------------------------------------------------------------------
     Virtual Scroll, Smooth Scroll-To, Drag/Touch, Culling & Lazy Image Loader
     -------------------------------------------------------------------------- */

  class SVirtual {
    constructor(opts) {
      this.cbFn = opts.cb;
      this.isOn = false;
      this.isFF = R.Snif.isFirefox;
      this.tick = false;
      this.spaceGap = window.innerHeight - 40;
      R.BM(this, ["fn"]);
      R.L(document.body, "a", "wheel", this.fn);
      R.L(document, "a", "keydown", this.fn);
    }
    init(opts) {
      this.isX = opts.isX;
    }
    on() {
      this.tick = false;
      this.isOn = true;
    }
    off() {
      this.isOn = false;
    }
    resize() {
      this.spaceGap = window._A.win.h - 40;
    }
    fn(e) {
      this.e = e;
      this.eT = e.type;
      this.eK = e.key;
      if (this.eT !== "keydown" || this.eK !== "Tab") {
        // Allow browser reload / devtools shortcuts with Ctrl/Meta/Alt
        if (!(this.eT === "keydown" && (e.ctrlKey || e.metaKey || e.altKey))) {
          R.PD(e);
        }
      }
      if (this.isOn && !this.tick) {
        this.tick = true;
        this.run();
      }
    }
    run() {
      if (this.eT === "wheel") this.w();
      else if (this.eT === "keydown") this.key();
    }
    w() {
      const e = this.e;
      let delta;
      const dy = e.wheelDeltaY || -1 * e.deltaY;
      if (this.isX) {
        const dx = e.wheelDeltaX || -1 * e.deltaX;
        delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      } else {
        delta = dy;
      }
      if (this.isFF && e.deltaMode === 1) delta *= 0.75;
      else delta *= 0.556;
      this.s = -delta;
      this.cb();
    }
    key() {
      const k = this.eK;
      const prev = k === "ArrowUp" || k === "ArrowLeft";
      const next = k === "ArrowDown" || k === "ArrowRight";
      const space = k === " ";
      if (prev || next || space) {
        const A = window._A;
        if (A.mode === "in" && A.is.ho) {
          A.e.ho.gl.arrowSlide(next || space ? 1 : -1);
          this.tick = false;
        } else {
          let step = 100;
          if (prev) step *= -1;
          else if (space) step = this.spaceGap * (this.e.shiftKey ? -1 : 1);
          this.s = step;
          this.cb();
        }
      } else {
        this.tick = false;
      }
    }
    cb() {
      this.cbFn(this.s);
      this.tick = false;
    }
  }

  class SVTo {
    constructor(opts) {
      this.isSTo = false;
      this.sUp = opts.sUp;
      this.boundEls = [];
      R.BM(this, ["wFooterFn", "aLeftFn", "wPreviewFn", "wHeroScrollFn"]);
    }
    init() {
      const A = window._A;
      this.url = A.route.new.url;
      this.isAbout = A.is.ab;
      this.isWork = A.is.wo;
      const pages = R.G.class("page");
      this.pageEl = pages[pages.length - 1];
    }
    stop() {
      if (this.isSTo && this.anim) {
        this.anim.pause();
        this.isSTo = false;
      }
    }
    wFooterFn() {
      this.stop();
      const s = window._A.e.s;
      const curr = R.R(s._[this.url].curr);
      const max = s.max;
      const dist = Math.abs(max - curr);
      const d = dist === 0 ? 0 : R.Lerp(100, 500, R.Clamp(dist / 3000, 0, 1));
      this.play({ start: curr, end: max, d, e: "io1" });
    }
    aLeftFn(e) {
      this.stop();
      const A = window._A;
      const s = A.e.s;
      if (s.isDragging) return;
      const curr = R.R(s._[this.url].curr);
      const leftEl = R.G.id("a-l");
      const rightEl = R.G.id("a-r");
      if (!leftEl || !rightEl) return;
      const ratio = rightEl.offsetHeight / leftEl.offsetHeight;
      const target = R.Clamp(
        (e.pageY - leftEl.getBoundingClientRect().top) * ratio - A.winSemi.h,
        0,
        s.max
      );
      const dist = Math.abs(target - curr);
      const d = dist === 0 ? 0 : R.Lerp(100, 400, R.Clamp(dist / 3000, 0, 1));
      this.play({ start: curr, end: target, d, e: "io1" });
    }
    wPreviewFn(e) {
      this.stop();
      const A = window._A;
      const s = A.e.s;
      const curr = R.R(s._[this.url].step);
      const previewEl = e.target.closest(".w-preview");
      if (!previewEl) return;
      const previews = R.G.class("w-preview-w", this.pageEl);
      const previewWrap = previews[previews.length - 1];
      const idx = R.Index.class(previewEl, "w-preview", previewWrap);
      const sections = R.G.class("w-s", this.pageEl);
      const item = sections[sections.length - 1].children[idx];
      if (!item) return;
      const target =
        item.getBoundingClientRect().top -
        this.y(item) -
        A.e.wo.preview.areaRight;
      const dist = Math.abs(target - curr);
      const d = dist === 0 ? 0 : R.Lerp(100, 400, R.Clamp(dist / 3000, 0, 1));
      this.play({ start: curr, end: target, d, e: "io1" });
    }
    y(el) {
      const m = el.style.transform.match(/^translate3d\((.+)\)$/);
      if (!m) return 0;
      const parts = m[1].split(",");
      return parseFloat(parts[1]) || 0;
    }
    wHeroScrollFn() {
      this.stop();
      const A = window._A;
      const curr = R.R(A.e.s._[this.url].step);
      const target = A.win.h;
      const dist = Math.abs(target - curr);
      const d = dist === 0 ? 0 : R.Lerp(100, 500, R.Clamp(dist / 3000, 0, 1));
      this.play({ start: curr, end: target, d, e: "io1" });
    }
    play(opts) {
      const start = opts.start;
      const end = opts.end;
      this.anim = new R.M({
        d: opts.d,
        e: opts.e,
        update: (v) => {
          this.sUp(R.Lerp(start, end, v.progE));
        },
        cb: () => {
          this.isSTo = false;
        },
      });
      this.isSTo = true;
      this.anim.play();
    }
    on() {
      this.off();
      const root = this.pageEl || document;
      const add = (el, fn) => {
        if (!el) return;
        el.addEventListener("click", fn, false);
        this.boundEls.push({ el, fn });
      };
      if (this.isAbout) {
        add(R.G.id("a-l-w"), this.aLeftFn);
      } else if (this.isWork) {
        const fLinks = R.G.class("w-footer-link", root);
        for (let i = 0; i < fLinks.length; i++) add(fLinks[i], this.wFooterFn);
        const previews = R.G.class("w-preview", root);
        for (let i = 0; i < previews.length; i++) add(previews[i], this.wPreviewFn);
        const scrolls = R.G.class("w-hero-scroll", root);
        for (let i = 0; i < scrolls.length; i++) add(scrolls[i], this.wHeroScrollFn);
      }
    }
    off() {
      for (let i = 0; i < this.boundEls.length; i++) {
        const b = this.boundEls[i];
        b.el.removeEventListener("click", b.fn, false);
      }
      this.boundEls = [];
    }
  }

  class MM {
    constructor(opts) {
      this.cb = opts.cb;
      this.el = R.Has(opts, "el") ? R.Select.el(opts.el)[0] : document;
      R.BM(this, ["run"]);
    }
    on() {
      R.L(this.el, "a", "mousemove", this.run);
    }
    off() {
      R.L(this.el, "r", "mousemove", this.run);
    }
    run(e) {
      this.cb(e.pageX, e.pageY, e);
    }
  }

  class Scroll {
    constructor() {
      window._A.cursor = { x: -1, y: -1 };
      this.rqd = false;
      this.min = 0;
      this.maxStep = 0;
      this.isDown = false;
      this.isDragging = false;
      this.prev = 0;
      this.step = 0;
      this.autoNavTriggered = false;
      R.BM(this, [
        "sFn",
        "sUp",
        "move",
        "down",
        "up",
        "tStart",
        "tMove",
        "tEnd",
      ]);
      this.scrollV = new SVirtual({ cb: this.sFn });
      this.sVTo = new SVTo({ sUp: this.sUp });
      this.mm = new MM({ cb: this.move });
    }
    intro() {
      this._ = {};
      const routes = window._A.config.routes;
      const keys = Object.keys(routes);
      for (let i = 0; i < keys.length; i++) {
        this._[keys[i]] = { curr: 0, targ: 0, step: 0, expand: 0 };
      }
    }
    init(opts) {
      const A = window._A;
      this.url = A.route.new.url;
      this.isHome = A.is.ho;
      this.isWork = A.is.wo;
      this.isX = opts.isX;
      this.autoNavTriggered = false;
      this.scrollV.init(opts);
      this.sVTo.init();

      let initial = 0;
      if (this.isHome && A.mode === "out") {
        const d = A.e.ho.gl.data;
        initial = (d.out.w + d.out.gap.x) * A.index;
      }
      this.sUpAll(initial);
      this.resize();
    }
    resize() {
      const A = window._A;
      this.scrollV.resize();
      this.step = 1.5 * A.win.h;
      if (this.isHome) {
        this.max = A.e.ho.gl.max;
        this.maxStep = this.max;
        this.maxZero = this.max === 0;
      } else {
        const pages = R.G.class("page");
        const page = pages[pages.length - 1];
        this.max = Math.max(page.offsetHeight - A.win.h, 0);
        this.maxStep = this.max;
        if (this.isWork) this.max += this.step;
        this.maxZero = this.max === 0;
      }
      const clamped = this.clamp(this._[this.url].targ);
      this.sUpAll(clamped);
    }
    expand(curr, step) {
      if (this.step === 0) return 0;
      const frac = R.Clamp(curr - step, 0, this.step) / this.step;
      return R.Ease.i2(R.iLerp(0.15, 1, frac));
    }
    sFn(delta) {
      if (this.isDown) return;
      this.sVTo.stop();
      const A = window._A;
      if (this.isHome && A.mode === "in") {
        A.e.ho.gl.change("out");
      } else {
        this.sUp(this.clamp(this._[this.url].targ + delta));
      }
    }
    sUp(val) {
      this._[this.url].targ = val;
    }
    down(e) {
      if (e.ctrlKey || e.target.closest("a") || e.button !== 0) {
        if (e.button !== 0) R.PD(e);
        return;
      }
      this.sVTo.stop();
      this.isDown = true;
      this.isDragging = false;
      this.start = this.isX ? e.pageX : e.pageY;
      this.prev = this.start;
      this.targ = this._[this.url].targ;
      this.targPrev = this.targ;
    }
    move(x, y, e) {
      const A = window._A;
      A.cursor.x = x;
      A.cursor.y = y;
      if (!this.isDown) return;
      R.PD(e);
      const mode = A.mode;
      const axis = this.isX ? x : y;
      if (Math.abs(axis - this.start) < 15) return;

      if (!this.isHome || mode === "out") {
        if (axis > this.prev && this.targ === this.min) {
          this.start = axis - (this.targPrev - this.min) / 3;
        } else if (axis < this.prev && this.targ === this.max) {
          this.start = axis - (this.targPrev - this.max) / 3;
        }
        this.prev = axis;
        this.targ = -3 * (axis - this.start) + this.targPrev;
        this.targ = this.clamp(this.targ);
        this.sUp(this.targ);
      }

      this.isDragging = Math.abs(axis - this.start) > 10;
      if (this.isHome && mode === "in" && this.isDragging) {
        A.e.ho.gl.change("out");
      }
    }
    up(e) {
      if (!this.isDown) return;
      this.isDown = false;
      if (this.isDragging) return;
      const A = window._A;
      if (!this.isHome) return;
      const gl = A.e.ho.gl;
      if (A.mode === "out") {
        if (gl.indexOver > -1) {
          A.index = gl.indexOver;
          gl.change("in");
        }
      } else if (A.mode === "in") {
        gl.inSlide(e);
      }
    }
    tStart(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target.closest("a")) return;
      this.sVTo.stop();
      const t = e.touches[0];
      window._A.cursor.x = t.pageX;
      window._A.cursor.y = t.pageY;
      this.isDown = true;
      this.isDragging = false;
      this.start = this.isX ? t.pageX : t.pageY;
      this.prev = this.start;
      this.targ = this._[this.url].targ;
      this.targPrev = this.targ;
    }
    tMove(e) {
      if (!this.isDown || !e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      this.move(t.pageX, t.pageY, e);
    }
    tEnd(e) {
      if (!this.isDown) return;
      const changed = e.changedTouches && e.changedTouches[0];
      const fakeEvt = changed
        ? { pageX: changed.pageX, pageY: changed.pageY }
        : { pageX: window._A.cursor.x, pageY: window._A.cursor.y };
      if (this.isHome) window._A.e.ho.gl.over();
      this.up(fakeEvt);
    }
    loop() {
      const A = window._A;
      const f = A.lerpP;
      this.rqd = this.unequal();
      if (!this.rqd) return;
      const state = this._[this.url];
      state.curr = R.Damp(state.curr, state.targ, f);
      const stepTarget = this.clampStep(state.targ);
      state.step = R.Damp(state.step, stepTarget, f);
      state.expand = this.expand(state.curr, state.step);

      if (this.isWork && !this.autoNavTriggered && state.curr >= this.max - 2) {
        this.autoNavTriggered = true;
        this.sVTo.off();
        const links = R.G.class("w-footer-a");
        if (links.length > 0) links[links.length - 1].click();
      }
    }
    unequal() {
      const state = this._[this.url];
      return R.R(Math.abs(state.curr - state.targ)) !== 0;
    }
    sUpAll(val) {
      const stepVal = this.clampStep(val);
      const state = this._[this.url];
      state.targ = val;
      state.curr = val;
      state.step = stepVal;
      state.expand = this.expand(val, stepVal);
      this.targ = val;
      this.targPrev = val;
    }
    clamp(val) {
      return R.R(R.Clamp(val, this.min, this.max));
    }
    clampStep(val) {
      return R.R(R.Clamp(val, this.min, this.maxStep));
    }
    l(action) {
      R.L(document, action, "mousedown", this.down);
      R.L(document, action, "mouseup", this.up);
      R.L(document, action, "touchstart", this.tStart);
      R.L(document, action, "touchmove", this.tMove);
      R.L(document, action, "touchend", this.tEnd);
    }
    on() {
      if (this.maxZero) return;
      this.sVTo.on();
      this.scrollV.on();
      this.mm.on();
      this.l("a");
    }
    off() {
      this.sVTo.off();
      this.scrollV.off();
      this.mm.off();
      this.l("r");
    }
  }

  class SIntersect {
    constructor() {
      const A = window._A;
      this.arr = [];
      this.arrL = 0;
      this.notRequired = A.is.ho;
      if (this.notRequired) return;

      this.isWork = A.is.wo;
      const isAbout = A.is.ab;
      this.url = A.route.new.url;
      const pages = R.G.class("page");
      let children = pages[pages.length - 1].children;
      if (isAbout) children = children[0].children;

      for (let i = 0; i < children.length; i++) {
        const el = children[i];
        if (el.classList.contains("w-s")) {
          const items = el.children;
          for (let j = 0; j < items.length; j++) {
            this.arr[this.arrL++] = { dom: items[j], inside: {}, isOut: false };
          }
        } else if (!el.classList.contains("_ns")) {
          this.arr[this.arrL++] = { dom: el, inside: {}, isOut: false };
        }
      }
      this.resize();
    }
    resize() {
      if (this.notRequired) return;
      const A = window._A;
      const prop = this.isWork ? "step" : "curr";
      const offset = R.R(A.e.s._[this.url][prop]);
      const winH = A.win.h;
      for (let i = 0; i < this.arrL; i++) {
        const item = this.arr[i];
        this.draw(item, 0);
        const top = item.dom.getBoundingClientRect().top - winH;
        const span = Math.min(top, 0) + item.dom.offsetHeight + winH;
        item.inside.start = top;
        item.inside.end = span + Math.max(top, 0);
        item.isOut = false;
      }
      this.run();
    }
    run() {
      if (this.notRequired) return;
      const prop = this.isWork ? "step" : "curr";
      const val = R.R(window._A.e.s._[this.url][prop]);
      for (let i = 0; i < this.arrL; i++) {
        const item = this.arr[i];
        if (val > item.inside.start && val <= item.inside.end) {
          if (item.isOut) item.isOut = false;
          this.draw(item, val);
        } else if (!item.isOut) {
          item.isOut = true;
          this.draw(item, val);
        }
      }
    }
    draw(item, y) {
      R.T(item.dom, 0, R.R(-y), "px");
    }
  }

  class LZ {
    initA() {
      const A = window._A;
      this.notRequired = !A.is.wo;
      if (this.notRequired) return;
      this.url = A.route.new.url;
      this.img = [];
      this.imgI = [];
      const pages = R.G.class("page");
      const page = pages[pages.length - 1];
      const els = R.G.class("_lz", page);
      this.lzL = els.length;
      for (let i = 0; i < this.lzL; i++) {
        this.img[i] = {
          src: els[i].dataset.src,
          dom: els[i],
          decode: false,
          show: false,
          limit: { decode: 0, show: 0 },
        };
      }
      this.resizeA();
      this.loop();
    }
    resizeA() {
      if (this.notRequired) return;
      const A = window._A;
      const step = A.e.s._[this.url].step;
      const winH = A.win.h;
      for (let i = 0; i < this.lzL; i++) {
        const el = this.img[i].dom;
        if (R.Is.def(el)) {
          const top = el.getBoundingClientRect().top + step;
          this.img[i].limit = {
            decode: Math.max(top - 2 * winH, 0),
            show: Math.max(top - 0.8 * winH, 0),
          };
        }
      }
    }
    loop() {
      if (this.notRequired) return;
      const step = window._A.e.s._[this.url].step;
      for (let i = 0; i < this.lzL; i++) {
        const item = this.img[i];
        if (step >= item.limit.decode && !item.decode) {
          item.decode = true;
          this.decode(i);
        }
        if (step >= item.limit.show && !item.show) {
          item.show = true;
          this.show(i);
        }
      }
    }
    show(i) {
      this.img[i].dom.classList.add("fx");
    }
    decode(i) {
      const dom = this.img[i].dom;
      const src = this.img[i].src;
      const loader = new Image();
      this.imgI[i] = loader;
      loader.src = src;
      const apply = () => {
        if (R.Is.def(dom)) {
          dom.src = src;
          delete dom.dataset.src;
        }
      };
      if (loader.decode) {
        loader.decode().then(apply).catch(apply);
      } else {
        loader.onload = apply;
      }
    }
    off() {
      if (this.notRequired) return;
      for (let i = 0; i < this.imgI.length; i++) {
        if (R.Is.def(this.imgI[i])) this.imgI[i].src = "data:,";
      }
    }
  }

  /* --------------------------------------------------------------------------
     5x5 Staggered Column WebGL Preloader (Load)
     -------------------------------------------------------------------------- */

  class Load {
    constructor() {
      this.moving = false;
      this.activeAnims = 0;
    }
    intro() {
      const A = window._A;
      this.url = A.route.new.url;
      this.isHome = A.is.ho;
      this.isWork = A.is.wo;
      this.isAbout = A.is.ab;

      const planes = A.rgl._;
      this.texLoad = planes.load.plane;
      this.texL = planes.load.planeL;
      this.tex = [];
      this.y = [];

      if (this.isHome) {
        this.texLarge = planes.large.plane;
        this.texMain = this.texLarge[0];
        this.texSmall = planes.small.plane;
        this.texSmallL = planes.small.planeL;
      } else if (this.isWork) {
        this.texMain = planes[this.url].plane[0];
      } else if (this.isAbout) {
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
      const strideH = tileH + gap;
      const strideW = tileW + gap;
      const halfStrideH = 0.5 * strideH;
      const baseOff = winH + 0.5 * (5 * tileH + 4 * gap - winH);
      const rowSep = 12 * tileH;

      const fullW = winW + 2;
      const fullH = winH + 2;
      const bigGap = (gap * fullW) / tileW;
      const bigStrideH = fullH + bigGap;
      const bigStrideW = fullW + bigGap;

      for (let t = 0; t < this.texL; t++) {
        const isCenter = t === 12;
        const col = Math.floor(t / 5);
        const isOdd = col % 2 === 1;
        const colOff = col - 2;
        const colDist = Math.abs(colOff);
        const row = t % 5;
        const rowOff = row - 2;

        this.y[t] = isOdd
          ? -(baseOff - halfStrideH + (4 - row) * rowSep + colDist * tileH + 20)
          : baseOff + row * rowSep + colDist * tileH + 20;

        const startX = 0.5 * (winW - tileW) + colOff * strideW;
        const endX = 0.5 * (winW - fullW) + colOff * bigStrideW;
        const endY =
          0.5 * (winH - fullH) +
          rowOff * bigStrideH -
          (isOdd ? 0.5 * bigStrideH : 0);
        const startY =
          0.5 * (winH - tileH) + rowOff * strideH - (isOdd ? halfStrideH : 0);

        this.tex[t] = {
          x: startX - endX,
          y: startY - endY,
          w: tileW - fullW,
          h: tileH - fullH,
          scale: isCenter ? 0.5 : 0,
        };

        const plane = isCenter ? this.texMain : this.texLoad[t];
        plane.lerp.x = endX;
        plane.lerp.y = endY;
        plane.lerp.w = fullW;
        plane.lerp.h = fullH;
        plane.intro.x = this.tex[t].x;
        plane.intro.y = this.tex[t].y + this.y[t];
        plane.intro.w = this.tex[t].w;
        plane.intro.h = this.tex[t].h;
        plane.intro.scale = this.tex[t].scale;
      }

      if (this.isHome) {
        const sm = A.e.ho.gl.data.in.small;
        this.bottomY = winH + sm.gap.x - sm.y;
      }
    }
    fx(opts) {
      const isLocal = window._A.config.isLocal;
      if (this.isHome) {
        for (let i = 0; i < this.texSmallL; i++) {
          const target = i === 0 ? this.texSmall[0] : this.texLarge[9 * i];
          target.intro.y = this.bottomY;
        }
      }

      let dur = 5000;
      let delay = opts.delay;
      if (isLocal) {
        dur = 1;
        delay = 0;
      }

      const easeCols = R.Ease4([0.8, 0, 0.1, 1]);
      const easeZoom = R.Ease4([0.72, 0, 0.11, 1]);

      const onDone = () => {
        this.activeAnims = Math.max(this.activeAnims - 1, 0);
        if (this.activeAnims === 0) this.moving = false;
      };

      this.introFx = new R.M({
        d: dur,
        e: "linear",
        delay,
        update: (v) => {
          this.moving = true;
          const p = v.prog;
          const eCols = easeCols(R.iLerp(0, 0.65, p));
          const eZoom = easeZoom(R.iLerp(0.4, 1, p));
          for (let t = 0; t < this.texL; t++) {
            const plane = t === 12 ? this.texMain : this.texLoad[t];
            const colY = R.Lerp(this.y[t], 0, eCols);
            plane.intro.x = R.Lerp(this.tex[t].x, 0, eZoom);
            plane.intro.y = R.Lerp(this.tex[t].y, 0, eZoom) + colY;
            plane.intro.w = R.Lerp(this.tex[t].w, 0, eZoom);
            plane.intro.h = R.Lerp(this.tex[t].h, 0, eZoom);
            plane.intro.scale = R.Lerp(this.tex[t].scale, 0, eZoom);
          }
        },
        cb: onDone,
      });

      const thumbAnims = [];
      if (this.isHome) {
        const td = isLocal ? 1 : 1500;
        const tDelay = isLocal ? 0 : 3200;
        const stagger = isLocal ? 0 : 50;
        for (let i = 0; i < this.texSmallL; i++) {
          thumbAnims[i] = new R.M({
            d: td,
            e: "o6",
            delay: tDelay + stagger * i,
            update: (v) => {
              this.moving = true;
              const target = i === 0 ? this.texSmall[0] : this.texLarge[9 * i];
              target.intro.y = R.Lerp(this.bottomY, 0, v.progE);
            },
            cb: onDone,
          });
        }
      }

      return {
        play: () => {
          this.moving = true;
          this.activeAnims = 1 + (this.isHome ? this.texSmallL : 0);
          this.introFx.play();
          if (this.isHome) {
            for (let i = 0; i < this.texSmallL; i++) thumbAnims[i].play();
          }
        },
      };
    }
  }

  /* --------------------------------------------------------------------------
     Top Navigation (Work / About)
     -------------------------------------------------------------------------- */

  class NavActive {
    constructor() {
      this.page = ["ho", "ab"];
    }
    intro() {
      this.nav = R.G.class("nav-a");
      this.up();
    }
    up() {
      const A = window._A;
      if (A.route.old.page) this.upC(A.route.old.page, "remove");
      this.upC(A.route.new.page, "add");
    }
    upC(page, action) {
      const idx = this.page.indexOf(page);
      if (idx > -1 && this.nav[idx]) {
        R.PE[action === "add" ? "none" : "all"](this.nav[idx]);
        this.nav[idx].classList[action]("on");
      }
    }
  }

  class NavFx {
    intro() {
      this.fx = new Anima({
        descendant: 2,
        el: R.G.id("nav"),
        prop: [["y", 110, -110]],
        delay: 0.05,
      });
    }
    show(opts) {
      const A = window._A;
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : 1500;
      const m = this.fx.motion({ action: "show", d, e: "o6", delay, reverse: false });
      return { play: () => m.play() };
    }
    hide(opts) {
      const A = window._A;
      let delay = opts.delay;
      let d = 500;
      let e = "o2";
      if (opts.mutation) {
        if (A.fromBack) {
          delay = 0;
          d = 0;
        } else {
          d = 600;
          e = "i3";
        }
      }
      const m = this.fx.motion({ action: "hide", d, e, delay, reverse: false });
      return { play: () => m.play() };
    }
  }

  class Nav {
    constructor() {
      this.active = new NavActive();
      this.fx = new NavFx();
    }
    intro() {
      this.active.intro();
      this.fx.intro();
    }
  }

  /* --------------------------------------------------------------------------
     Home Page — Dual-Mode WebGL Slider ("in" Full-Bleed <-> "out" 7:10 Track)
     -------------------------------------------------------------------------- */

  class HomeGLData {
    init() {
      const planes = window._A.rgl._;
      this.largeL = planes.large.planeL;
      this.smallL = planes.small.planeL;
    }
    resize() {
      const A = window._A;
      this.winW = A.win.w;
      this.winH = A.win.h;
      const scale = A.isOver169 ? A.winHpsdH : A.winWpsdW;
      const thumbW = R.R(76 * scale, 0);
      const thumbH = R.R((9 * thumbW) / 16);

      this.in = {
        large: { x: -1, y: -1, w: this.winW + 2, h: this.winH + 2 },
        small: {
          x: R.R(this.winW - 40 - thumbW, 0),
          y: R.R(this.winH - 40 - thumbH, 0),
          w: thumbW,
          h: thumbH,
          gap: { x: R.R(5 * scale, 0) },
        },
      };

      this.out = {
        gap: { x: R.R(30 * scale, 0) },
        w: R.R(350 * scale, 0),
        h: R.R(500 * scale, 0),
      };
      this.out.y = 0.5 * (this.winH - this.out.h);
      this.out.x = 0.5 * (this.winW - this.out.w);
      this.out.gapXW = this.out.w + this.out.gap.x;
      this.out.max =
        this.out.w * (this.smallL - 1) + this.out.gap.x * (this.smallL - 1);
    }
    _in(opts) {
      const active = window._A.index;
      const lg = this.in.large;
      const sm = this.in.small;
      const useDelay = opts.delay;
      const large = [];

      for (let t = 0; t < this.largeL; t++) {
        const h = t % this.smallL;
        const slot = Math.floor(t / this.smallL);
        const o = (large[t] = {
          scale: 1,
          opacity: 1,
          pY: 0,
          _delay: useDelay ? 40 * Math.max(Math.abs(h - active) - 1, 0) : 0,
        });
        if (slot === active) {
          o.y = lg.y;
          o.h = lg.h;
          if (h === active) {
            o.x = lg.x;
            o.w = lg.w;
          } else {
            o.x = h < active ? lg.x : lg.x + lg.w;
            o.w = 0;
          }
        } else {
          o.x = sm.x - (sm.w + sm.gap.x) * (this.smallL - 1 - slot);
          o.y = sm.y;
          o.h = sm.h;
          o.w = h === slot ? sm.w : 0;
        }
      }

      const small = [];
      for (let t = 0; t < this.smallL; t++) {
        small[t] = {
          x: sm.x - (sm.w + sm.gap.x) * (this.smallL - 1 - t),
          w: sm.w,
          h: sm.h,
          scale: 1,
          opacity: 1,
          y: t === active ? sm.y : this.winH + sm.gap.x,
          pY: 0,
          _delay: useDelay ? 240 : 0,
        };
      }
      return { large, small };
    }
    _out(opts) {
      const active = window._A.index;
      const sm = this.in.small;
      const out = this.out;
      const useDelay = opts.delay;
      const large = [];

      for (let t = 0; t < this.largeL; t++) {
        const h = t % this.smallL;
        const slot = Math.floor(t / this.smallL);
        const o = (large[t] = {
          y: out.y,
          h: out.h,
          scale: 1.25,
          opacity: 1,
          pY: 0,
          _delay: useDelay ? (slot === active ? 0 : 40 * h) : 0,
        });
        if (h === slot) {
          o.w = out.w;
          o.x = out.x + (out.w + out.gap.x) * slot;
        } else {
          o.w = 0;
          o.x =
            h > active
              ? out.x + (out.w + out.gap.x) * slot + out.w
              : out.x + (out.w + out.gap.x) * slot;
        }
      }

      const small = [];
      for (let t = 0; t < this.smallL; t++) {
        small[t] = {
          x: sm.x - (sm.w + sm.gap.x) * (this.smallL - 1 - t),
          y: this.winH + sm.gap.x,
          w: sm.w,
          h: sm.h,
          scale: 1,
          opacity: 1,
          pY: 0,
          _delay: 0,
        };
      }
      return { large, small };
    }
  }

  class HomeGL {
    constructor() {
      this.moving = false;
      this.easing = false;
      this.data = new HomeGLData();
    }
    initB() {
      const A = window._A;
      this.url = A.route.new.url;
      const lg = A.rgl._.large;
      const sm = A.rgl._.small;
      this.texLarge = lg.plane;
      this.texLargeL = lg.planeL;
      this.texSmall = sm.plane;
      this.texSmallL = sm.planeL;
      this.prop = lg.lerp.prop;
      this.propL = lg.lerp.propL;
      this.unequal = lg.unequal;

      this.small = { curr: [], targ: [], _delay: [] };
      this.large = { curr: [], targ: [], _delay: [] };
      this.pgn = R.G.id("h-pgn-left");
      this._pgn = { curr: 0, targ: 0 };
      this.cross = R.G.id("h-cross").children;
      this.crossR = 0;
      this.indexOver = -1;
      this.mutationFx = [];
      this.pX = { curr: [], targ: [] };
      for (let i = 0; i < this.texSmallL; i++) {
        this.pX.curr[i] = 0;
        this.pX.targ[i] = 0;
      }

      this.zIndex();
      this.data.init();
      this.resizeB();
    }
    initA() {
      this.resizeA();
    }
    resizeB() {
      const A = window._A;
      this.data.resize();
      this.outGapXW = this.data.out.gapXW;
      this.prlxNorm = A.winSemi.w + 0.5 * this.data.out.w;
      this.max = this.data.out.max;
      this.pgnH = this.pgn ? this.pgn.parentNode.offsetHeight || 20 : 20;
      this._pgn.curr = A.index * this.pgnH;
      this._pgn.targ = A.index * this.pgnH;
    }
    resizeA() {
      const A = window._A;
      this._set({
        _: ["curr", "targ"],
        value: this.data["_" + A.mode]({ delay: false }),
        delay: false,
      });
      this.texSet();
    }
    over() {
      const A = window._A;
      const idx = A.index;
      const mode = A.mode;
      const cx = A.cursor.x;
      const cy = A.cursor.y;
      this.indexOver = -1;

      for (let i = 0; i < this.texSmallL; i++) {
        const plane =
          i === idx && mode === "in"
            ? this.texSmall[i]
            : this.texLarge[i * this.texSmallL + i];
        const r = plane.lerp;
        if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
          this.indexOver = i;
          break;
        }
      }

      // Crisp cursor affordance on interactive WebGL cards & thumbnails
      const app = R.G.id("app");
      if (app && A.is.ho && !A.mutating && !A.introducing) {
        if (mode === "out") {
          app.style.cursor = this.indexOver > -1 ? "pointer" : "grab";
        } else {
          app.style.cursor = this.indexOver > -1 ? "pointer" : "default";
        }
      }
    }
    inSlide(e) {
      const A = window._A;
      const curr = A.index;
      if (this.indexOver === curr) return;
      if (this.indexOver > -1) {
        this.slide(this.indexOver);
      } else if (e.pageX > A.winSemi.w) {
        if (curr < this.texSmallL - 1) this.slide(curr + 1);
      } else if (curr > 0) {
        this.slide(curr - 1);
      }
    }
    arrowSlide(dir) {
      const idx = window._A.index;
      if ((idx === 0 && dir === -1) || (idx === this.texSmallL - 1 && dir === 1))
        return;
      this.slide(idx + dir);
    }
    slide(nextIdx) {
      const A = window._A;
      const mode = A.mode;
      const prevIdx = A.index;
      const count = this.texSmallL;

      // Copy target thumbnail rect into small[nextIdx]
      for (let p = 0; p < this.propL; p++) {
        const k = this.prop[p];
        const srcIdx = count * nextIdx + nextIdx;
        this.small.curr[nextIdx][k] = this.large.curr[srcIdx][k];
        this.small.targ[nextIdx][k] = this.large.targ[srcIdx][k];
      }

      // Transfer active 8-plane slot from prevIdx to nextIdx so curtain wipes smoothly
      const startNext = count * nextIdx;
      for (let t = startNext; t < startNext + count; t++) {
        const src = t - count * (nextIdx - prevIdx);
        for (let p = 0; p < this.propL; p++) {
          const k = this.prop[p];
          this.large.curr[t][k] = this.large.curr[src][k];
          this.large.targ[t][k] = this.large.targ[src][k];
        }
      }

      // Restore prevIdx slot from small[prevIdx] thumbnail
      const startPrev = count * prevIdx;
      for (let t = startPrev; t < startPrev + count; t++) {
        const h = t % count;
        const slot = Math.floor(t / count);
        for (let p = 0; p < this.propL; p++) {
          const k = this.prop[p];
          if (k === "w") {
            this.large.curr[t][k] = slot === h ? this.small.curr[prevIdx][k] : 0;
            this.large.targ[t][k] = slot === h ? this.small.targ[prevIdx][k] : 0;
          } else {
            this.large.curr[t][k] = this.small.curr[prevIdx][k];
            this.large.targ[t][k] = this.small.targ[prevIdx][k];
          }
        }
      }

      const offY = A.win.h + this.data.in.small.gap.x;
      this.small.curr[prevIdx].y = offY;
      this.small.targ[prevIdx].y = offY;

      A.index = nextIdx;
      this.zIndex();

      const dir = prevIdx < nextIdx ? 1 : -1;
      this.crossR += 90 * dir;
      this.cross[0].style.transform = `rotate(${this.crossR}deg)`;
      this.cross[1].style.transform = `rotate(${this.crossR}deg)`;

      const hideTitle = A.e.ho.fxTitle.hide({ index: prevIdx, delay: 0 });
      const showTitle = A.e.ho.fxTitle.show({ index: nextIdx, delay: 300 });
      this._pgn.targ = nextIdx * this.pgnH;

      // Interrupt preloader zoom cleanly if user interacts immediately
      if (R.Is.def(A.e.load.introFx)) {
        A.e.load.introFx.pause();
        const p0 = this.texLarge[0];
        p0.intro.x = p0.intro.y = p0.intro.w = p0.intro.h = p0.intro.scale = 0;
      }

      this._set({
        _: ["targ"],
        value: this.data["_" + mode]({ delay: false }),
        delay: false,
      });
      hideTitle.play();
      showTitle.play();
    }
    change(mode) {
      const A = window._A;
      const idx = A.index;
      const toIn = mode === "in";
      A.mode = mode;
      this._pgn.targ = idx * this.pgnH;

      const titleFx = A.e.ho.fxTitle[toIn ? "show" : "hide"]({
        index: idx,
        delay: toIn ? 240 : 0,
      });
      const midCross = A.e.ho.fxCross.middle({
        a: toIn ? "hide" : "show",
        delay: toIn ? 0 : 300,
      });
      const sideCross = A.e.ho.fxCross.side({
        a: toIn ? "show" : "hide",
        delay: toIn ? 500 : 0,
      });

      this.zIndex();

      let shiftX;
      if (toIn) {
        shiftX = -R.R(A.e.s._[this.url].curr);
        A.e.s.sUpAll(0);
      } else {
        shiftX = R.Clamp(this.outGapXW * idx, 0, this.data.out.max);
        A.e.s.sUpAll(shiftX);
      }

      for (let i = 0; i < this.texLargeL; i++) {
        this.large.curr[i].x += shiftX;
        this.large.targ[i].x += shiftX;
      }

      this._set({
        _: ["targ"],
        value: this.data["_" + A.mode]({ delay: true }),
        delay: true,
      });

      midCross.play();
      sideCross.play();
      titleFx.play();
    }
    loop() {
      this.over();
      this.texSet();
    }
    texSet() {
      const A = window._A;
      const isOut = A.mode === "out";
      const f = A.lerpP;
      const scrollCurr = A.e.s._[this.url].curr;

      if (isOut) {
        const active = R.Clamp(
          Math.floor(scrollCurr / (this.data.out.w + this.data.out.gap.x) + 0.5),
          0,
          this.texSmallL - 1
        );
        this._pgn.targ = active * this.pgnH;
      }

      this._pgn.curr = R.Damp(this._pgn.curr, this._pgn.targ, f);
      if (this.pgn) R.T(this.pgn, 0, R.R(-this._pgn.curr), "px");

      this.moving = this.easing;

      for (let i = 0; i < this.texLargeL; i++) {
        const plane = this.texLarge[i];
        const curr = this.large.curr[i];
        const targ = this.large.targ[i];
        if (!curr || !targ) continue;
        for (let p = 0; p < this.propL; p++) {
          const k = this.prop[p];
          if (this.unequal({ prop: k, a: curr, b: targ })) {
            curr[k] = R.Damp(curr[k], targ[k], f);
            this.moving = true;
          }
          plane.lerp[k] = curr[k];
          if (k === "x") plane.lerp[k] -= scrollCurr;
        }
      }

      for (let i = 0; i < this.texSmallL; i++) {
        const plane = this.texSmall[i];
        const curr = this.small.curr[i];
        const targ = this.small.targ[i];
        if (!curr || !targ) continue;
        for (let p = 0; p < this.propL; p++) {
          const k = this.prop[p];
          if (this.unequal({ prop: k, a: curr, b: targ })) {
            curr[k] = R.Damp(curr[k], targ[k], f);
            this.moving = true;
          }
          plane.lerp[k] = curr[k];
        }
      }

      for (let i = 0; i < this.texSmallL; i++) {
        if (isOut) {
          this.pX.targ[i] =
            -0.25 *
            R.Clamp(
              (scrollCurr - this.data.out.gapXW * i) / this.prlxNorm,
              -1,
              1
            );
          this.pX.curr[i] = this.pX.targ[i];
        } else {
          this.pX.targ[i] = 0;
          this.pX.curr[i] = R.Damp(this.pX.curr[i], this.pX.targ[i], f);
        }
        if (R.R(Math.abs(this.pX.curr[i] - this.pX.targ[i]), 6) !== 0) {
          this.moving = true;
        }
        const diag = i * this.texSmallL + i;
        this.texLarge[diag].lerp.pX = this.pX.curr[i];
      }
    }
    _set(opts) {
      const targets = opts._;
      const val = opts.value;
      const useDelay = opts.delay;

      for (let r = 0; r < this.texSmallL; r++) {
        const item = val.small[r];
        const d = useDelay ? item._delay : 0;
        for (let t = 0; t < targets.length; t++) {
          const bucket = this.small[targets[t]];
          const delays = this.small._delay;
          if (R.Is.def(delays[r])) delays[r].stop();
          delays[r] = new R.Delay(() => {
            bucket[r] = {};
            for (let p = 0; p < this.propL; p++) {
              const k = this.prop[p];
              bucket[r][k] = item[k];
            }
          }, d);
          delays[r].run();
        }
      }

      for (let r = 0; r < this.texLargeL; r++) {
        const item = val.large[r];
        const d = useDelay ? item._delay : 0;
        for (let t = 0; t < targets.length; t++) {
          const bucket = this.large[targets[t]];
          const delays = this.large._delay;
          if (R.Is.def(delays[r])) delays[r].stop();
          delays[r] = new R.Delay(() => {
            bucket[r] = {};
            for (let p = 0; p < this.propL; p++) {
              const k = this.prop[p];
              bucket[r][k] = item[k];
            }
          }, d);
          delays[r].run();
        }
      }
    }
    hide() {
      const A = window._A;
      const winH = A.win.h;
      const isIn = A.mode === "in";
      if (!isIn) {
        A.index = R.Clamp(
          Math.floor(
            A.e.s._[this.url].curr / (this.data.out.w + this.data.out.gap.x) +
              0.5
          ),
          0,
          this.texSmallL - 1
        );
      }
      const idx = A.index;
      const downY = winH + this.data.in.small.gap.x - this.data.in.small.y;
      const upOutY = -(this.data.out.y + this.data.out.h + this.data.out.gap.x);
      const dur = A.fromBack ? 1 : 1300;

      const delays = [];
      let lastIdx = 0;
      let maxDelay = 0;
      for (let i = 0; i < this.texSmallL; i++) {
        if (A.fromBack) delays[i] = i === this.texSmallL - 1 ? 1 : 0;
        else if (isIn) delays[i] = 40 * i;
        else delays[i] = 20 * Math.abs(i - Math.max(idx - 2, 0));
        if (delays[i] >= maxDelay) {
          maxDelay = delays[i];
          lastIdx = i;
        }
      }

      this.mutationFxPause();
      const smStart = this.texSmall.map((p) => p.ease.y);
      const lgStart = this.texLarge.map((p) => p.ease.y);

      for (let i = 0; i < this.texSmallL; i++) {
        const base = this.texSmallL * i;
        this.mutationFx[i] = new R.M({
          d: dur,
          e: [0.64, 0, 0.12, 1],
          delay: delays[i],
          update: (v) => {
            this.easing = true;
            this.moving = true;
            this.texSmall[i].ease.y = R.Lerp(smStart[i], downY, v.progE);
            if (isIn) {
              if (i === 0) {
                for (let j = 0; j < this.texSmallL; j++) {
                  const pIdx = j + this.texSmallL * idx;
                  this.texLarge[pIdx].ease.y = R.Lerp(
                    lgStart[pIdx],
                    -(winH + 2),
                    v.progE
                  );
                  this.texLarge[pIdx].ease.pY = R.Lerp(0, -0.6, v.progE);
                }
              }
              if (i !== idx) {
                for (let j = 0; j < this.texSmallL; j++) {
                  const pIdx = j + base;
                  this.texLarge[pIdx].ease.y = R.Lerp(
                    lgStart[pIdx],
                    downY,
                    v.progE
                  );
                }
              }
            } else {
              for (let j = 0; j < this.texSmallL; j++) {
                const pIdx = j + base;
                this.texLarge[pIdx].ease.y = R.Lerp(
                  lgStart[pIdx],
                  upOutY,
                  v.progE
                );
              }
            }
          },
          cb: i === lastIdx ? () => this.reset(true) : false,
        });
      }

      return {
        play: () => {
          for (let i = 0; i < this.texSmallL; i++) this.mutationFx[i].play();
        },
      };
    }
    show() {
      const A = window._A;
      const idx = A.index;
      const winH = A.win.h;
      const isIn = A.mode === "in";
      const sm = this.data.in.small;
      const downY = winH + sm.gap.x - sm.y;
      const fromBelowOutY = this.data.out.y + this.data.out.h;
      const dur = A.fromBack ? 1 : 1300;

      const delays = [];
      let lastIdx = 0;
      let maxDelay = 0;
      for (let i = 0; i < this.texSmallL; i++) {
        if (A.fromBack) delays[i] = i === this.texSmallL - 1 ? 1 : 0;
        else if (isIn) delays[i] = 40 * i;
        else delays[i] = 20 * Math.abs(i - Math.max(idx - 2, 0));
        if (delays[i] >= maxDelay) {
          maxDelay = delays[i];
          lastIdx = i;
        }
      }

      const activeDiag = this.texSmallL * idx + idx;
      if (isIn) this.texLarge[activeDiag].ease.scale = 0.15;

      this.mutationFxPause();

      for (let i = 0; i < this.texSmallL; i++) {
        const base = this.texSmallL * i;
        this.texSmall[i].ease.y = downY;
        if (isIn) {
          if (i !== idx) {
            for (let j = 0; j < this.texSmallL; j++) {
              this.texLarge[j + base].ease.y = downY;
            }
          }
        } else {
          for (let j = 0; j < this.texSmallL; j++) {
            this.texLarge[j + base].ease.y = fromBelowOutY;
          }
        }

        this.mutationFx[i] = new R.M({
          d: dur,
          e: "o6",
          delay: delays[i],
          update: (v) => {
            this.easing = true;
            this.moving = true;
            this.texSmall[i].ease.y = R.Lerp(downY, 0, v.progE);
            if (isIn) {
              if (i === 0) {
                for (let j = 0; j < this.texSmallL; j++) {
                  const pIdx = j + this.texSmallL * A.index;
                  this.texLarge[pIdx].ease.y = 0;
                  this.texLarge[pIdx].ease.pY = 0;
                }
                this.texLarge[activeDiag].ease.scale = R.Lerp(0.15, 0, v.progE);
              }
              if (i !== A.index) {
                for (let j = 0; j < this.texSmallL; j++) {
                  this.texLarge[j + base].ease.y = R.Lerp(downY, 0, v.progE);
                }
              }
            } else {
              for (let j = 0; j < this.texSmallL; j++) {
                this.texLarge[j + base].ease.y = R.Lerp(
                  fromBelowOutY,
                  0,
                  v.progE
                );
              }
            }
          },
          cb: i === lastIdx ? () => this.reset(false) : false,
        });
      }

      return {
        play: () => {
          for (let i = 0; i < this.texSmallL; i++) this.mutationFx[i].play();
        },
      };
    }
    mutationFxPause() {
      for (let i = 0; i < this.texSmallL; i++) {
        if (R.Is.def(this.mutationFx[i])) this.mutationFx[i].pause();
      }
    }
    reset(collapseHeight) {
      for (let i = 0; i < this.texLargeL; i++) {
        if (collapseHeight) this.texLarge[i].lerp.h = 0;
        this.texLarge[i].ease.y = 0;
        this.texLarge[i].ease.pY = 0;
        this.texLarge[i].ease.scale = 0;
      }
      for (let i = 0; i < this.texSmallL; i++) {
        if (collapseHeight) this.texSmall[i].lerp.h = 0;
        this.texSmall[i].ease.y = 0;
        this.texSmall[i].ease.pY = 0;
        this.texSmall[i].ease.scale = 0;
      }
      this.moving = false;
      this.easing = false;
    }
    zIndex() {
      for (let i = 0; i < this.texLargeL; i++) {
        const slot = Math.floor(i / this.texSmallL);
        this.texLarge[i].zIndex = slot === window._A.index ? 0 : 1;
      }
    }
  }

  class FxTitle {
    init() {
      this.title = R.G.class("h-title");
      this.fx = [];
      for (let i = 0; i < this.title.length; i++) {
        this.fx[i] = new Anima({
          descendant: 1,
          el: this.title[i],
          prop: [["y", 140, -140]],
        });
      }
    }
    show(opts) {
      const A = window._A;
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : 1500;
      const m = this.fx[opts.index].motion({
        action: "show",
        d,
        e: "o6",
        delay,
        reverse: false,
      });
      return {
        play: () => {
          R.PE.all(this.title[opts.index]);
          m.play();
        },
      };
    }
    hide(opts) {
      const A = window._A;
      let delay = opts.delay;
      let d = 500;
      let e = "o2";
      if (opts.mutation) {
        if (A.fromBack) {
          delay = 0;
          d = 0;
        } else {
          d = 600;
          e = "i3";
        }
      }
      const m = this.fx[opts.index].motion({
        action: "hide",
        d,
        e,
        delay,
        reverse: false,
      });
      return {
        play: () => {
          R.PE.none(this.title[opts.index]);
          m.play();
        },
      };
    }
  }

  class FxCross {
    init() {
      this.svg = R.G.id("h-cross").children;
      this.coord = {
        hide: [
          "11,11.75 11,11.75 11,10.249 11,10.249 11,11",
          "11.75,11 11.75,11 10.249,11 10.249,11 11,10.999",
        ],
        show: [
          "22,11.751 0,11.751 0,10.249 22,10.249 22,11",
          "11.751,0 11.751,22 10.249,22 10.249,0 11,0",
        ],
      };
      this.morph = [[], [], []];
    }
    middle(opts) {
      const A = window._A;
      const isShow = opts.a === "show";
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : isShow ? 1200 : 250;
      const e = isShow ? "o6" : "o2";

      for (let i = 0; i < 2; i++) {
        if (R.Is.def(this.morph[2][i])) this.morph[2][i].pause();
        this.morph[2][i] = new R.M({
          el: this.svg[2].children[0].children[i],
          svg: { type: "polygon", end: this.coord[opts.a][i] },
          d,
          e,
          delay,
          r: 6,
        });
      }
      return {
        play: () => {
          for (let i = 0; i < 2; i++) this.morph[2][i].play();
        },
      };
    }
    side(opts) {
      const A = window._A;
      const isShow = opts.a === "show";
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : isShow ? 1200 : 250;
      const e = isShow ? "o6" : "o2";

      for (let c = 0; c < 2; c++) {
        for (let i = 0; i < 2; i++) {
          if (R.Is.def(this.morph[c][i])) this.morph[c][i].pause();
          this.morph[c][i] = new R.M({
            el: this.svg[c].children[0].children[i],
            svg: { type: "polygon", end: this.coord[opts.a][i] },
            d,
            e,
            delay,
            r: 6,
          });
        }
      }
      return {
        play: () => {
          for (let c = 0; c < 2; c++) {
            for (let i = 0; i < 2; i++) this.morph[c][i].play();
          }
        },
      };
    }
  }

  class FxPgn {
    init() {
      this.left = new Anima({
        descendant: 0,
        el: R.G.id("h-pgn-left-w"),
        prop: [["x", -110, -110]],
        delay: 0,
      });
      this.right = new Anima({
        descendant: 0,
        el: R.G.id("h-pgn-right"),
        prop: [["x", 110, 110]],
        delay: 0,
      });
      this.scale = new R.M({
        el: "#h-pgn-middle",
        p: { scaleX: [0, 1] },
        r: 6,
      });
    }
    show(opts) {
      const A = window._A;
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : 1500;
      const l = this.left.motion({ action: "show", d, e: "o6", delay, reverse: false });
      const r = this.right.motion({ action: "show", d, e: "o6", delay, reverse: false });
      return {
        play: () => {
          this.scale.play({ d, e: "o6", delay });
          l.play();
          r.play();
        },
      };
    }
    hide(opts) {
      const A = window._A;
      let delay = opts.delay;
      let d = 500;
      let e = "o2";
      if (opts.mutation) {
        if (A.fromBack) {
          delay = 0;
          d = 0;
        } else {
          d = 600;
          e = "i3";
        }
      }
      const l = this.left.motion({ action: "hide", d, e, delay, reverse: false });
      const r = this.right.motion({ action: "hide", d, e, delay, reverse: false });
      return {
        play: () => {
          this.scale.play({ d, e, delay, reverse: true });
          l.play();
          r.play();
        },
      };
    }
  }

  class HomeOver {
    constructor() {
      R.BM(this, ["fn"]);
    }
    init() {
      this.no = R.G.class("h-title-no");
      this.fx = [];
      this.visible = [];
      for (let i = 0; i < this.no.length; i++) {
        this.fx[i] = new Anima({
          descendant: 1,
          el: this.no[i],
          prop: [["y", 112, -112]],
        });
        this.visible[i] = false;
      }
    }
    fn(e) {
      const isEnter = e.type === "mouseenter";
      const idx = R.Index.class(e.target, "h-title-a");
      if (idx < 0 || !this.fx[idx]) return;
      this.visible[idx] = isEnter;
      this.fx[idx]
        .motion({
          action: isEnter ? "show" : "hide",
          d: isEnter ? 1200 : 300,
          e: isEnter ? "o6" : "o2",
          delay: 0,
          reverse: false,
        })
        .play();
    }
    hide(opts) {
      const idx = opts.index;
      if (!this.visible[idx]) return { play: () => {} };
      const d = opts.mutation && window._A.fromBack ? 0 : 600;
      const m = this.fx[idx].motion({
        action: "hide",
        d,
        e: "i3",
        delay: 0,
        reverse: false,
      });
      const slide = new R.M({
        el: this.no[idx],
        p: { y: [0, -300] },
        d,
        e: "i3",
      });
      return {
        play: () => {
          m.play();
          slide.play();
        },
      };
    }
    on() {
      R.L(".h-title-a", "a", "mouseenter", this.fn);
      R.L(".h-title-a", "a", "mouseleave", this.fn);
    }
    off() {
      R.L(".h-title-a", "r", "mouseenter", this.fn);
      R.L(".h-title-a", "r", "mouseleave", this.fn);
    }
  }

  class Home {
    constructor() {
      this.gl = new HomeGL();
      this.fxTitle = new FxTitle();
      this.fxCross = new FxCross();
      this.fxPgn = new FxPgn();
      this.over = new HomeOver();
    }
    initB() {
      this.notRequired = !window._A.is.ho;
      if (!this.notRequired) this.gl.initB();
    }
    initA() {
      if (this.notRequired) return;
      this.gl.initA();
      this.fxTitle.init();
      this.fxCross.init();
      this.fxPgn.init();
      this.over.init();
    }
    resizeB() {
      if (!this.notRequired) this.gl.resizeB();
    }
    resizeA() {
      if (!this.notRequired) this.gl.resizeA();
    }
    loop() {
      if (!this.notRequired || this.gl.moving) this.gl.loop();
    }
    on() {
      if (!this.notRequired) this.over.on();
    }
    off() {
      this.over.off();
      const app = R.G.id("app");
      if (app) app.style.cursor = "default";
    }
  }

  /* --------------------------------------------------------------------------
     Work Case Study Page — Hero Parallax, Progress, Minimap & Expanding Footer
     -------------------------------------------------------------------------- */

  class WorkGL {
    constructor() {
      this.moving = false;
      this.easing = false;
    }
    initB() {
      const A = window._A;
      this.url = A.route.new.url;
      const pt = A.rgl._[this.url];
      this.tex = pt.plane;
      this.texL = pt.planeL;
      this.prop = pt.lerp.prop;
      this.propL = pt.lerp.propL;

      const footers = R.G.class("w-footer");
      const progs = R.G.class("w-progress");
      const exps = R.G.class("w-footer-exp");
      const last = footers.length - 1;
      this.footer = footers[last];
      this.progress = progs[last];
      this.footerExp = exps[last].children[0];
      this.footerExpValue = 0;
      R.T(this.progress, 0, -100);
      this.targ = [];
      this.expand = [];
    }
    initA() {
      this.resizeA();
    }
    resizeA() {
      const A = window._A;
      const step = A.e.s._[this.url].step;
      const winW = A.win.w;
      const winH = A.win.h;
      const scale = A.isOver169 ? A.winHpsdH : A.winWpsdW;

      this.targ[0] = { x: 0, y: 0, w: winW, h: winH, scale: 1, opacity: 1, pY: 0 };
      this.expand[0] = { x: 0, y: 0, w: 0, h: 0, scale: 0, opacity: 0, pY: 0 };

      const cardW = 350 * scale;
      const cardH = 500 * scale;
      const cardX = 0.5 * (winW - cardW);
      const cardY =
        this.footer.getBoundingClientRect().top + step + 0.5 * (winH - cardH);

      this.targ[1] = {
        x: cardX,
        y: cardY,
        w: cardW,
        h: cardH,
        scale: 1.25,
        opacity: 1,
        pY: 0,
      };
      this.expand[1] = {
        x: -cardX - 1,
        y: -0.5 * (winH + 2 - cardH),
        w: winW + 2 - cardW,
        h: winH + 2 - cardH,
        scale: -0.25,
        opacity: 0,
        pY: 0,
      };
      this.texSet();
    }
    loop() {
      this.texSet();
      const A = window._A;
      const s = A.e.s._[this.url];
      const max = A.e.s.max || 1;
      R.T(this.progress, 0, R.R(R.Lerp(-100, 0, s.curr / max)));
      this.tex[0].lerp.pY = R.Lerp(0, -0.3, R.Clamp(s.step, 0, A.win.h) / A.win.h);
    }
    texSet() {
      const s = window._A.e.s._[this.url];
      const step = s.step;
      const exp = s.expand;
      this.moving = this.easing;

      const pct = R.R(100 * exp, 0);
      if (this.footerExpValue !== pct) {
        this.footerExpValue = pct;
        this.footerExp.textContent = pct;
      }

      for (let i = 0; i < this.texL; i++) {
        const plane = this.tex[i];
        const t = this.targ[i];
        const ex = this.expand[i];
        for (let p = 0; p < this.propL; p++) {
          const k = this.prop[p];
          plane.lerp[k] = t[k] + ex[k] * exp;
          if (k === "y") plane.lerp[k] -= step;
        }
      }
    }
    hide() {
      const winH = window._A.win.h;
      const p0 = this.tex[0];
      const p1 = this.tex[1];
      this.mutationFxPause();
      return {
        play: () => {
          p0.ease.y = winH;
          p0.ease.pY = 0;
          p0.lerp.h = 0;
          p1.lerp.h = 0;
        },
      };
    }
    showFromHome() {
      const A = window._A;
      const winH = A.win.h;
      const hero = this.tex[0];
      const d = A.fromBack ? 1 : 1290;
      this.mutationFxPause();
      hero.ease.y = winH;
      hero.ease.pY = 0.6;
      this.mutationFx = new R.M({
        d,
        e: [0.64, 0, 0.12, 1],
        update: (v) => {
          this.easing = true;
          this.moving = true;
          hero.ease.y = R.Lerp(winH, 0, v.progE);
          hero.ease.pY = R.Lerp(0.6, 0, v.progE);
        },
        cb: () => {
          this.easing = false;
          this.moving = false;
        },
      });
      return { play: () => this.mutationFx.play() };
    }
    showFromWork() {
      const A = window._A;
      const winH = A.win.h;
      const newHero = A.rgl._[A.route.new.url].plane[0];
      const oldFooter = A.rgl._[A.route.old.url].plane[1];
      const d = A.fromBack ? 1 : 1290;
      const oldProgress = R.G.class("w-progress")[0];

      this.mutationFxPause();
      oldFooter.ease.y = 0;
      oldFooter.ease.pY = 0;
      newHero.ease.y = winH;
      newHero.ease.pY = 0.6;
      const easeCurve = R.Ease4([0.64, 0, 0.12, 1]);

      this.mutationFx = new R.M({
        d,
        e: [0.64, 0, 0.12, 1],
        update: (v) => {
          this.easing = true;
          this.moving = true;
          if (oldProgress) R.T(oldProgress, 0, R.Lerp(0, -100, v.progE));
          oldFooter.ease.y = R.Lerp(0, -(winH + 2), v.progE);
          oldFooter.ease.pY = R.Lerp(0, -0.6, v.progE);
          const progNew = easeCurve(R.iLerp(0, 0.99, v.prog));
          newHero.ease.y = R.Lerp(winH, 0, progNew);
          newHero.ease.pY = R.Lerp(0.6, 0, progNew);
        },
        cb: () => {
          oldFooter.lerp.h = 0;
          oldFooter.ease.y = 0;
          oldFooter.ease.pY = 0;
          this.easing = false;
          this.moving = false;
        },
      });
      return { play: () => this.mutationFx.play() };
    }
    mutationFxPause() {
      if (R.Is.def(this.mutationFx)) this.mutationFx.pause();
    }
  }

  class FxHero {
    init() {
      const pages = R.G.class("page");
      const page = pages[pages.length - 1];
      this.h1 = R.G.class("w-hero-txt-h1", page);
      this.h1L = this.h1.length;
      this.pgnLeft = R.G.class("w-hero-pgn-left", page)[0];
      this.pgnMiddle = R.G.class("w-hero-pgn-middle", page)[0];
      this.pgnRight = R.G.class("w-hero-pgn-right", page)[0];
      this.roleTitle = R.G.class("w-hero-txt-role-title", page)[0].children[0];
      this.roleP = new SLine({ el: R.G.class("w-hero-txt-role-p", page)[0] });
      this.team = R.G.class("w-hero-txt-team", page);
      this.teamL = this.team.length;
      this.scroll = R.G.class("w-hero-txt-scroll", page)[0].children[0];
      this.arrow = R.G.class("w-hero-txt-icon-arrow", page)[0];
      this.border = R.G.class("w-hero-txt-icon-border-path", page)[0];
      this.visible = false;
      this.resizeA();
    }
    resizeA() {
      const y = this.visible ? 0 : 110;
      this.roleP.resize({
        tag: {
          start: `<span class="w-hero-txt-role-p-fx"><span style="transform: translate3d(0,${y}%,0);">`,
          end: "</span></span>",
        },
      });
      this.pFx = R.G.class("w-hero-txt-role-p-fx", this.roleP.el);
      this.pFxL = this.pFx.length;
    }
    show(opts) {
      const A = window._A;
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const step = instant ? 0 : 70;
      const d = instant ? 0 : 1500;
      const lineD = instant ? 1 : 1600;

      const tl = new R.TL();
      for (let i = 0; i < this.h1L; i++) {
        tl.from({
          el: this.h1[i],
          p: { y: [110, 0] },
          d,
          e: "o6",
          delay: i === 0 ? delay : step,
        });
      }
      tl.from({ el: this.roleTitle, p: { y: [110, 0] }, d, e: "o6", delay: step });
      for (let i = 0; i < this.pFxL; i++) {
        tl.from({
          el: this.pFx[i].children[0],
          p: { y: [110, 0] },
          d,
          e: "o6",
          delay: step,
        });
      }
      for (let i = 0; i < this.teamL; i++) {
        tl.from({ el: this.team[i], p: { y: [110, 0] }, d, e: "o6", delay: step });
      }
      tl.from({ el: this.scroll, p: { y: [110, 0] }, d, e: "o6" });
      tl.from({ el: this.arrow, p: { opacity: [0, 1] }, d, e: "o1" });
      tl.from({ el: this.arrow, p: { y: [-14, 0, "px"] }, d, e: "o6" });

      const pgnTl = new R.TL();
      pgnTl.from({
        el: this.pgnLeft,
        p: { x: [-110, 0] },
        d,
        e: "o6",
        delay: delay + 2 * step,
      });
      pgnTl.from({ el: this.pgnMiddle, p: { scaleX: [0, 1] }, d, e: "o6", r: 6 });
      pgnTl.from({ el: this.pgnRight, p: { x: [110, 0] }, d, e: "o6" });

      const borderAnim = new R.M({
        el: this.border,
        line: { start: 0, end: 100 },
        d: lineD,
        e: "io5",
        delay,
      });

      return {
        play: () => {
          this.visible = true;
          tl.play();
          pgnTl.play();
          borderAnim.play();
        },
      };
    }
  }

  class FxFooter {
    init() {
      const titles = R.G.class("w-footer-link-title");
      const tags = R.G.class("w-footer-link-tagline");
      const exps = R.G.class("w-footer-exp");
      const last = titles.length - 1;
      this.fx0 = new R.M({ el: exps[last].children[0], p: { y: [0, -110] } });
      this.fx1 = new R.M({ el: tags[last].children[0], p: { y: [0, -110] } });
      this.fx2 = new R.M({ el: titles[last].children[0], p: { y: [0, -110] } });
    }
    hide(opts) {
      const instant = opts.mutation && window._A.fromBack;
      const d0 = instant ? 0 : opts.delay;
      const d1 = instant ? 0 : opts.delay + 20;
      const d2 = instant ? 0 : opts.delay + 26;
      const d = instant ? 0 : 600;
      return {
        play: () => {
          this.fx0.play({ d, e: "i3", delay: d0 });
          this.fx1.play({ d, e: "i3", delay: d1 });
          this.fx2.play({ d, e: "i3", delay: d2 });
        },
      };
    }
  }

  class FxBack {
    init() {
      const backs = R.G.class("w-back");
      this.back = backs[backs.length - 1];
      this.fx = new Anima({
        descendant: 1,
        el: this.back,
        prop: [["y", 110, -110]],
      });
    }
    show(opts) {
      const A = window._A;
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : 1500;
      const m = this.fx.motion({ action: "show", d, e: "o6", delay, reverse: false });
      return {
        play: () => {
          R.PE.all(this.back);
          m.play();
        },
      };
    }
    hide(opts) {
      const instant = opts.mutation && window._A.fromBack;
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : 500;
      const m = this.fx.motion({ action: "hide", d, e: "o2", delay, reverse: false });
      return {
        play: () => {
          R.PE.none(this.back);
          m.play();
        },
      };
    }
  }

  class WorkPreview {
    init() {
      this.url = window._A.route.new.url;
      const previews = R.G.class("w-preview-w");
      const areas = R.G.class("w-preview-area");
      const sections = R.G.class("w-s");
      const last = previews.length - 1;
      this.preview = previews[last];
      this.area = areas[last];
      this.section = sections[last];
      this.resizeA();
    }
    resizeA() {
      const A = window._A;
      const winH = A.win.h;
      const winW = A.win.w;
      const mt = parseInt(getComputedStyle(this.section).marginTop, 10) || 0;
      const previewH = this.preview.offsetHeight;
      const sectionH = this.section.offsetHeight || 1;
      const rect = this.preview.getBoundingClientRect();
      this.areaRight = winW - (rect.left + this.preview.offsetWidth);
      this.prlx = Math.max(previewH + 2 * this.areaRight - winH, 0);
      const ratio = previewH / sectionH;

      this.area.style.height = winH * ratio + 7 + "px";
      this.previewMax = sectionH - previewH;
      this.previewStart = winH + mt - this.areaRight;
      this.previewEnd = this.previewStart + this.previewMax + this.prlx;
      this.areaMax =
        (this.prlx > 0 ? sectionH - (winH - 2 * this.areaRight) : this.previewMax) *
        ratio;
    }
    loop() {
      const step = window._A.e.s._[this.url].step;
      if (step < this.previewStart) {
        R.T(this.preview, 0, -R.R(step), "px");
        R.T(this.area, 0, -R.R(step), "px");
      } else if (step <= this.previewEnd) {
        R.T(
          this.preview,
          0,
          -R.R(
            this.previewStart +
              R.Remap(this.previewStart, this.previewEnd, 0, this.prlx, step)
          ),
          "px"
        );
        R.T(
          this.area,
          0,
          -R.R(
            this.previewStart -
              R.Remap(
                this.previewStart,
                this.previewEnd,
                0,
                this.areaMax - this.prlx,
                step
              )
          ),
          "px"
        );
      } else {
        R.T(this.preview, 0, -R.R(step - this.previewMax), "px");
        R.T(this.area, 0, -R.R(step - this.previewMax - this.areaMax), "px");
      }
    }
  }

  class Work {
    constructor() {
      this.gl = new WorkGL();
      this.fxHero = new FxHero();
      this.fxFooter = new FxFooter();
      this.fxBack = new FxBack();
      this.preview = new WorkPreview();
    }
    initB() {
      this.notRequired = !window._A.is.wo;
      if (!this.notRequired) this.gl.initB();
    }
    initA() {
      if (this.notRequired) return;
      this.gl.initA();
      this.fxHero.init();
      this.fxFooter.init();
      this.fxBack.init();
      this.preview.init();
    }
    resizeA() {
      if (this.notRequired) return;
      this.gl.resizeA();
      this.preview.resizeA();
      this.fxHero.resizeA();
    }
    loop() {
      if (!this.notRequired || this.gl.moving) {
        this.gl.loop();
        if (!this.notRequired) this.preview.loop();
      }
    }
  }

  /* --------------------------------------------------------------------------
     About Page — Right Editorial Reveals & Left Live 19.2% Typographic Minimap
     -------------------------------------------------------------------------- */

  class FxAboutLeft {
    init() {
      this.left = R.G.id("a-l");
      this.leftPreview = R.G.id("a-lp");
      this.leftSection = R.G.class("a-l-s");
      this.leftSectionL = this.leftSection.length;
    }
    show(opts) {
      const A = window._A;
      const instant =
        (opts.mutation && A.fromBack) || (A.config.isLocal && A.introducing);
      const delay = instant ? 0 : opts.delay;
      const d = instant ? 0 : 1500;
      const introD = instant ? 0 : 200;
      const step = instant ? 0 : 50;
      const lpD = instant ? 0 : 500;

      const tl = new R.TL();
      for (let i = 0; i < this.leftSectionL; i++) {
        tl.from({
          el: this.leftSection[i],
          p: { opacity: [0, 0.85] },
          d,
          e: "o1",
          delay: i === 0 ? delay + introD : step,
        });
        tl.from({
          el: this.leftSection[i],
          p: { y: [80, 0, "px"] },
          d,
          e: "o6",
        });
      }
      const lpTl = new R.TL();
      lpTl.from({
        el: this.leftPreview,
        p: { opacity: [0, 0.85] },
        d,
        e: "o1",
        delay: delay + lpD,
      });

      return {
        play: () => {
          tl.play();
          lpTl.play();
        },
      };
    }
  }

  class SFx {
    init() {
      this.url = window._A.route.new.url;
      this.trigger = [];
      this.tl = [];
      this.isVisible = [];
      this.limit = [];
      this.first = true;

      this.heroP = R.G.id("a-r-hero").children;
      this.heroPL = this.heroP.length;
      this.slineHeroP = [];
      for (let i = 0; i < this.heroPL; i++) {
        this.slineHeroP[i] = new SLine({ el: this.heroP[i] });
      }

      const sectionIds = [
        "a-r-experience",
        "a-r-recognition",
        "a-r-clients",
        "a-r-contact",
        "a-r-credits",
      ];
      this.sections = sectionIds.map((id) => {
        const sec = R.G.id(id);
        return {
          h2: R.G.tag("h2", sec)[0].children[0],
          lis: R.G.tag("ul", sec)[0].children,
        };
      });

      this.resize();
    }
    resize() {
      let idx = 0;
      const baseD = 1500;
      const ease = "o6";

      for (let i = 0; i < this.heroPL; i++) {
        this.trigger[idx] = this.heroP[i];
        const lim = this.limitSet(idx);
        const y = this.isVisible[idx] ? 0 : 110;
        this.slineHeroP[i].resize({
          tag: {
            start: `<span class="sfx-y"><span style="transform: translate3d(0,${y}%,0);">`,
            end: "</span></span>",
          },
        });
        const spans = R.G.class("sfx-y", this.slineHeroP[i].el);
        if (!this.isVisible[idx]) {
          this.tl[idx] = new R.TL();
          const d = lim.fromBack ? 0 : baseD;
          const step = lim.fromBack ? 0 : 100;
          for (let j = 0; j < spans.length; j++) {
            this.tl[idx].from({
              el: spans[j].children[0],
              p: { y: [110, 0] },
              d,
              e: ease,
              delay: j === 0 ? lim.delay : step,
            });
          }
        }
        idx++;
      }

      for (let s = 0; s < this.sections.length; s++) {
        const sec = this.sections[s];
        this.trigger[idx] = sec.h2;
        const hLim = this.limitSet(idx);
        if (!this.isVisible[idx]) {
          this.tl[idx] = new R.TL();
          this.tl[idx].from({
            el: sec.h2,
            p: { y: [110, 0] },
            d: hLim.fromBack ? 0 : baseD,
            e: ease,
            delay: hLim.delay,
          });
        }
        idx++;

        for (let i = 0; i < sec.lis.length; i++) {
          this.trigger[idx] = sec.lis[i];
          const lLim = this.limitSet(idx);
          const lines = R.G.class("sfx-y", sec.lis[i]);
          if (!this.isVisible[idx]) {
            this.tl[idx] = new R.TL();
            const d = lLim.fromBack ? 0 : baseD;
            const step = lLim.fromBack ? 0 : 100;
            for (let j = 0; j < lines.length; j++) {
              this.tl[idx].from({
                el: lines[j].children[0],
                p: { y: [110, 0] },
                d,
                e: ease,
                delay: j === 0 ? lLim.delay : step,
              });
            }
          }
          idx++;
        }
      }

      this.triggerL = this.trigger.length;
      if (this.first) {
        for (let i = 0; i < this.triggerL; i++) this.isVisible[i] = false;
        this.first = false;
      }
    }
    loop() {
      const curr = window._A.e.s._[this.url].curr;
      for (let i = 0; i < this.triggerL; i++) {
        if (curr > this.limit[i] && !this.isVisible[i]) {
          this.isVisible[i] = true;
          if (this.tl[i]) this.tl[i].play();
        }
      }
    }
    limitSet(i) {
      const A = window._A;
      const instant = A.config.isLocal && A.introducing;
      const fromBack = A.fromBack;
      const top =
        this.trigger[i].getBoundingClientRect().top + A.e.s._[this.url].curr;
      const inFirstScreen = top < A.win.h;
      this.limit[i] = inFirstScreen ? -1 : top - A.sFxS;
      const delay = !inFirstScreen || fromBack || instant ? 0 : 700 + 200 * i;
      return { fromBack: inFirstScreen && fromBack, delay };
    }
  }

  class AboutPreview {
    init() {
      this.url = window._A.route.new.url;
      this.leftW = R.G.id("a-l-w");
      this.left = R.G.id("a-l");
      this.preview = R.G.id("a-lp");
      this.resize();
    }
    resize() {
      const A = window._A;
      const winH = A.win.h;
      R.T(this.leftW, 0, 0, "px");
      R.T(this.preview, 0, 0, "px");
      const h = this.left.offsetHeight;
      const top = this.left.getBoundingClientRect().top;
      this.leftArea = winH < top + h ? winH - top : h;
      this.max = Math.max(h - this.leftArea, 0);
      this.maxP = Math.max(this.leftArea - this.preview.offsetHeight, 0);
    }
    loop() {
      const A = window._A;
      const curr = A.e.s._[this.url].curr;
      const max = A.e.s.max || 1;
      const leftY = R.Remap(0, max, 0, this.max, curr);
      const boxY = R.Remap(0, max, 0, this.maxP, curr);
      R.T(this.leftW, 0, -R.R(leftY), "px");
      R.T(this.preview, 0, R.R(boxY), "px");
    }
  }

  class About {
    constructor() {
      this.fx = new FxAboutLeft();
      this.sFx = new SFx();
      this.preview = new AboutPreview();
    }
    init() {
      this.notRequired = !window._A.is.ab;
      if (this.notRequired) return;
      this.fx.init();
      this.sFx.init();
      this.preview.init();
    }
    resize() {
      if (this.notRequired) return;
      this.sFx.resize();
      this.preview.resize();
    }
    loop() {
      if (this.notRequired) return;
      this.sFx.loop();
      this.preview.loop();
    }
  }

  /* --------------------------------------------------------------------------
     Master Engine, Page Choreography & SPA Mutation Controller
     -------------------------------------------------------------------------- */

  class Engine {
    constructor() {
      const A = window._A;
      A.lerpP = 0.083;
      A.index = 0;
      A.mode = "in";
      R.BM(this, ["resize", "loop"]);
      this.raf = new R.RafR(this.loop);
      this.s = new Scroll();
      this.lz = new LZ();
      this.load = new Load();
      this.nav = new Nav();
      this.ho = new Home();
      this.wo = new Work();
      this.ab = new About();
    }
    intro() {
      this.s.intro();
      this.nav.intro();
    }
    init() {
      const A = window._A;
      if (A.is.wo) A.index = A.config.routes[A.route.new.url].index;
      this.ho.initB();
      this.wo.initB();
      this.s.init({ isX: A.is.ho });
      this.sIntersect = new SIntersect();
      this.lz.initA();
      this.ho.initA();
      this.wo.initA();
      this.ab.init();
    }
    resize() {
      this.ho.resizeB();
      this.s.resize();
      if (this.sIntersect) this.sIntersect.resize();
      this.ho.resizeA();
      this.wo.resizeA();
      this.ab.resize();
      this.load.resizeA();
      this.lz.resizeA();
    }
    run() {
      new R.ROR(this.resize).on();
      this.raf.run();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (!window._A.is.ho) {
            this.wo.resizeA();
            this.ab.resize();
            this.s.resize();
            if (this.sIntersect) this.sIntersect.resize();
          }
        });
      }
    }
    on() {
      this.ho.on();
      this.s.on();
    }
    loop() {
      this.s.loop();
      this.lz.loop();
      this.wo.loop();
      this.ho.loop();
      this.ab.loop();
      if (this.s.rqd && this.sIntersect) this.sIntersect.run();
    }
    off() {
      this.s.off();
      this.lz.off();
      this.ho.off();
    }
  }

  class Page {
    constructor(opts) {
      const A = window._A;
      const e = A.e;
      const isLocal = A.config.isLocal;
      const isIntro = opts.intro;
      const fromBack = A.fromBack;
      const isHo = A.is.ho;
      const isWo = A.is.wo;
      const isAb = A.is.ab;
      const wasHo = A.was.ho;
      const wasWo = A.was.wo;

      const queue = [];

      if (isIntro) {
        if (isHo) {
          const unlockAt = isLocal ? 0 : 4000;
          queue.push(e.load.fx({ delay: 0 }));
          queue.push(e.ho.fxTitle.show({ index: A.index, delay: 3200 }));
          queue.push(e.ho.fxCross.side({ a: "show", delay: 3500 }));
          queue.push(e.ho.fxPgn.show({ mutation: false, delay: 3800 }));
          queue.push(e.nav.fx.show({ mutation: false, delay: 3800 }));
          new R.Delay(() => {
            e.on();
            R.PE.none(R.G.id("load"));
            A.mutating = false;
            A.introducing = false;
          }, unlockAt).run();
        } else if (isWo) {
          const unlockAt = isLocal ? 0 : 4000;
          queue.push(e.load.fx({ delay: 0 }));
          queue.push(e.wo.fxHero.show({ delay: 3400 }));
          queue.push(e.wo.fxBack.show({ delay: 3800 }));
          new R.Delay(() => {
            e.on();
            A.mutating = false;
            A.introducing = false;
            R.PE.none(R.G.id("load"));
          }, unlockAt).run();
        } else if (isAb) {
          const unlockAt = isLocal ? 0 : 1200;
          queue.push(e.ab.fx.show({ mutation: false, delay: 1000 }));
          queue.push(e.nav.fx.show({ mutation: false, delay: 1000 }));
          new R.Delay(() => {
            e.on();
            A.mutating = false;
            A.introducing = false;
            R.PE.none(R.G.id("load"));
          }, unlockAt).run();
        }
      } else if (isHo) {
        const crossDelay = fromBack ? 1 : 200;
        const unlockAt = fromBack ? 1 : 300;
        if (wasWo) {
          queue.push(e.wo.gl.hide());
          queue.push(e.nav.fx.show({ mutation: true, delay: 0 }));
        }
        queue.push(e.ho.gl.show());
        if (A.mode === "out") {
          queue.push(
            e.ho.fxCross.middle({ mutation: true, a: "show", delay: crossDelay })
          );
        } else {
          queue.push(
            e.ho.fxTitle.show({ mutation: true, index: A.index, delay: 0 })
          );
          queue.push(
            e.ho.fxCross.side({ mutation: true, a: "show", delay: crossDelay })
          );
        }
        queue.push(e.ho.fxPgn.show({ mutation: true, delay: 0 }));
        new R.Delay(() => {
          e.on();
          A.mutating = false;
        }, unlockAt).run();
      } else if (isWo) {
        const heroDelay = fromBack ? 1 : 800;
        const backDelay = fromBack ? 1 : heroDelay + 300;
        const finishAt = fromBack ? 1 : 1300;
        if (wasHo) {
          queue.push(e.nav.fx.hide({ mutation: true, delay: 0 }));
          queue.push(e.ho.fxCross.side({ mutation: true, a: "hide", delay: 0 }));
          queue.push(
            e.ho.fxTitle.hide({ mutation: true, index: A.index, delay: 0 })
          );
          queue.push(e.ho.over.hide({ mutation: true, index: A.index }));
          queue.push(e.ho.fxPgn.hide({ mutation: true, delay: 0 }));
          queue.push(e.ho.gl.hide());
          queue.push(e.wo.gl.showFromHome());
        } else if (wasWo) {
          queue.push(e.wo.fxFooter.hide({ mutation: true, delay: 0 }));
          queue.push(e.wo.gl.showFromWork());
        }
        queue.push(e.wo.fxHero.show({ mutation: true, delay: heroDelay }));
        queue.push(e.wo.fxBack.show({ mutation: true, delay: backDelay }));
        new R.Delay(() => {
          A.page.removeOld();
          e.on();
          A.mutating = false;
        }, finishAt).run();
      } else if (wasHo && isAb) {
        const abDelay = fromBack ? 1 : 800;
        const finishAt = fromBack ? 1 : 1300;
        if (A.mode === "out") {
          queue.push(e.ho.fxCross.middle({ mutation: true, a: "hide", delay: 0 }));
        } else {
          queue.push(e.ho.fxCross.side({ mutation: true, a: "hide", delay: 0 }));
          queue.push(
            e.ho.fxTitle.hide({ mutation: true, index: A.index, delay: 0 })
          );
        }
        queue.push(e.ho.fxPgn.hide({ mutation: true, delay: 0 }));
        queue.push(e.ho.gl.hide());
        queue.push(e.ab.fx.show({ mutation: true, delay: abDelay }));
        new R.Delay(() => {
          A.page.removeOld();
          e.on();
          A.mutating = false;
        }, finishAt).run();
      } else if (isAb) {
        // Fallback e.g. Work -> About via browser history
        queue.push(e.nav.fx.show({ mutation: true, delay: 0 }));
        queue.push(e.ab.fx.show({ mutation: true, delay: fromBack ? 1 : 200 }));
        new R.Delay(() => {
          e.on();
          A.mutating = false;
        }, fromBack ? 1 : 300).run();
      }

      return {
        play: () => {
          for (let i = 0; i < queue.length; i++) queue[i].play();
        },
      };
    }
  }

  class IntroFx {
    constructor() {
      this.no = R.G.id("load-no").children[0];
      this.bg = R.G.id("load-bg");
    }
    run() {
      const d = window._A.config.isLocal ? 0 : 1000;
      const page = new Page({ intro: true });
      const tl = new R.TL();
      tl.from({ el: this.no, p: { y: [0, -110] }, d, e: "i4" });
      page.play();
      tl.play();
      R.O(this.bg, 0);
    }
  }

  class Intro {
    constructor(initCb) {
      const A = window._A;
      A.introducing = true;
      R.T(R.G.id("load-no").children[0], 0, 0);
      this.introFx = new IntroFx();
      initCb(() => {
        A.rgl = new RGL();
        A.rgl.load(() => this.cb());
      });
    }
    cb() {
      const A = window._A;
      A.rgl.intro();
      A.e.intro();
      A.e.init();
      A.e.load.intro();
      A.rgl.run();
      A.e.run();
      this.introFx.run();
    }
  }

  class SailFx {
    constructor() {
      this.sail = R.G.id("sail");
      this.sailFx = new R.M({ el: this.sail, p: { opacity: [0, 1] } });
    }
    fadeOut(opts) {
      const d = window._A.fromBack ? 0 : 400;
      this.sailFx.play({ d, e: "linear", cb: opts.cb });
    }
    fadeIn() {
      const d = window._A.fromBack ? 0 : 1000;
      new Page({ intro: false }).play();
      this.sailFx.play({ reverse: true, d, e: "o3", cb: false });
    }
    tr() {
      new Page({ intro: false }).play();
    }
  }

  class Mutation {
    constructor() {
      this.mutationFx = new SailFx();
    }
    out() {
      const A = window._A;
      const is = A.is;
      const was = A.was;
      this.hToW = was.ho && is.wo;
      this.wToW = was.wo && is.wo;
      this.hToA = was.ho && is.ab;

      A.e.off();
      if (is.ho || is.ab) A.e.nav.active.up();

      if (this.hToW || this.wToW || this.hToA) {
        if (this.wToW) A.e.wo.fxBack.hide({ mutation: true, delay: 0 }).play();
        A.page.update();
      } else {
        if (was.wo) A.e.wo.fxBack.hide({ mutation: true, delay: 0 }).play();
        this.mutationFx.fadeOut({ cb: () => A.page.update() });
      }
    }
    in() {
      const A = window._A;
      if (this.hToW || this.wToW || this.hToA) {
        A.page.insertNew();
        A.e.init();
        this.mutationFx.tr();
      } else {
        A.page.removeOld();
        A.page.insertNew();
        A.e.init();
        this.mutationFx.fadeIn();
      }
    }
  }

  class Controller {
    constructor(opts) {
      const A = window._A;
      A.mutating = true;
      A.page = {};
      A.fromBack = false;
      this.useHash = location.protocol === "file:";
      this.TransitionM = opts.transition.mutation;
      this.device = opts.device;
      R.BM(this, ["eD"]);

      new Win(this.device);
      A.e = new opts.engine();
      this.onPopstate();
      R.L(document.body, "a", "click", this.eD);
      new opts.transition.intro((done) => this.intro(done));
    }
    getCurrentRoute() {
      if (this.useHash) {
        const h = location.hash.replace(/^#/, "");
        return h || "/";
      }
      const p = location.pathname;
      return p === "/index.html" ? "/" : p;
    }
    onPopstate() {
      window.addEventListener("popstate", () => {
        const A = window._A;
        if (R.Is.und(A.config.routes)) return;
        const target = this.getCurrentRoute();
        const route = A.config.routes[target] ? target : "/";
        if (A.mutating) {
          this.pushHistory();
          return;
        }
        if (route === A.route.new.url) return;
        A.mutating = true;
        this.out(route, "back");
      });
    }
    eD(e) {
      const A = window._A;
      let node = e.target;
      let isLink = false;
      let isSubmit = false;
      while (node && node !== document) {
        const tag = node.tagName;
        if (tag === "A") {
          isLink = true;
          break;
        }
        if ((tag === "INPUT" || tag === "BUTTON") && node.type === "submit") {
          isSubmit = true;
          break;
        }
        node = node.parentNode;
      }

      if (isLink) {
        const rawHref = node.getAttribute("href") || "";
        const prefix = rawHref.substring(0, 3);
        if (
          node.hasAttribute("target") ||
          prefix === "mai" ||
          prefix === "tel" ||
          rawHref.startsWith("http")
        ) {
          return;
        }
        R.PD(e);
        if (A.mutating) return;
        const cleanPath = rawHref.replace(/^#/, "") || "/";
        const resolved = A.config.routes[cleanPath] ? cleanPath : "/";
        if (resolved !== A.route.new.url) {
          A.mutating = true;
          this.out(resolved, node);
        }
      } else if (isSubmit) {
        R.PD(e);
      }
    }
    intro(cb) {
      const A = window._A;
      const initial = this.getCurrentRoute();
      const payload = window.SITE_DATA.buildSitePayload(initial);
      const activeUrl = payload.activeRoute;
      const activePage = payload.routes[activeUrl].page;

      A.config.routes = payload.routes;
      A.data = payload.data;
      A.route.new = { url: activeUrl, page: activePage };
      A.is = { 404: false, ho: false, wo: false, ab: false };
      A.is[activePage] = true;

      this.cache = payload.cache;
      document.title = this.cache[activeUrl].title;
      document.body.insertAdjacentHTML("afterbegin", payload.body);
      this.main = R.G.id("main");
      this.transitionM = new this.TransitionM();
      cb();
    }
    out(url, target) {
      Router(url);
      const A = window._A;
      A.target = target;
      A.fromBack = target === "back";
      A.page.update = () => this.in();
      this.transitionM.out();
    }
    in() {
      const A = window._A;
      const entry = this.cache[A.route.new.url];
      document.title = entry.title;
      if (A.target !== "back") this.pushHistory();
      A.page.insertNew = () => {
        this.main.insertAdjacentHTML("beforeend", entry.html);
      };
      A.page.removeOld = () => {
        if (this.main.children.length > 1) {
          this.main.removeChild(this.main.children[0]);
        }
      };
      this.transitionM.in();
    }
    pushHistory() {
      const url = window._A.route.new.url;
      try {
        if (this.useHash) {
          history.pushState({ page: url }, "", "#" + url);
        } else {
          history.pushState({ page: url }, "", url);
        }
      } catch (_) {
        location.hash = "#" + url;
      }
    }
  }

  window.SITE_APP = {
    Engine,
    Intro,
    Mutation,
    Controller,
  };
})();
