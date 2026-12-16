/* =========================================================
   Birthday surprise — behaviour.
   Everything personal is in config.js, so you rarely need to edit this file.
   ========================================================= */
(() => {
  "use strict";

  /* ---------- Settings (with safe fallbacks) ---------- */
  const USER = typeof CONFIG !== "undefined" ? CONFIG : {};
  const C = Object.assign(
    {
      name: "Maryam", from: "", secretCode: "1219", hint: "", candles: 5,
      message: "Wishing you happiness, success, and beautiful moments in life!",
      letter: [], closing: "Stay happy, stay blessed and keep smiling always.",
      reasons: [], gifts: [], giftBonus: "", fortunes: [], photos: [], music: "",
    },
    USER
  );
  C.secretCode = String(C.secretCode);
  C.candles = Math.max(1, Math.min(9, Number(C.candles) || 5));

  /* ---------- Helpers ---------- */
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) { /* ignore */ } };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;
  const SVGNS = "http://www.w3.org/2000/svg";

  /* =========================================================
     Background sky: stars at dusk/night, soft bokeh by day
     ========================================================= */
  const sky = (() => {
    const cv = $("sky-canvas");
    const c = cv.getContext("2d");
    let w = 0, h = 0, mood = "dusk", stars = [], bokeh = [], shoots = [], raf = 0, nextShoot = 0;

    function seed() {
      stars = []; bokeh = [];
      const n = Math.max(40, Math.min(120, Math.round((w * h) / 9000)));
      for (let i = 0; i < n; i++) stars.push({ x: rand(0, w), y: rand(0, h), r: rand(0.4, 1.7), tw: rand(0, 6.28), sp: rand(0.6, 2), a: rand(0.35, 0.95) });
      for (let i = 0; i < 20; i++) bokeh.push({ x: rand(0, w), y: rand(0, h), r: rand(8, 34), vy: -rand(0.1, 0.32), vx: rand(-0.12, 0.12), a: rand(0.14, 0.3), c: pick(["255,255,255", "255,160,196", "246,213,143"]) });
    }
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduceMotion) draw(0);
    }
    function draw(t) {
      c.clearRect(0, 0, w, h);
      if (mood === "day") {
        for (const b of bokeh) {
          b.x += b.vx; b.y += b.vy;
          if (b.y < -40) { b.y = h + 40; b.x = rand(0, w); }
          c.fillStyle = `rgba(${b.c},${b.a * 0.55})`;
          c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fill();
          c.strokeStyle = `rgba(${b.c},${b.a})`; c.lineWidth = 1.2; c.stroke();
        }
        return;
      }
      c.fillStyle = "#fff";
      for (const s of stars) {
        let a = s.a * (0.55 + 0.45 * Math.sin(t * 0.001 * s.sp + s.tw));
        if (mood === "dusk") a *= Math.max(0, 1 - s.y / (h * 0.85));
        c.globalAlpha = a;
        c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.283); c.fill();
      }
      c.globalAlpha = 1;
      for (const m of shoots) {
        m.x += m.vx; m.y += m.vy; m.life -= 0.016;
        const g = c.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
        g.addColorStop(0, `rgba(255,244,214,${Math.max(0, m.life)})`);
        g.addColorStop(1, "rgba(255,244,214,0)");
        c.strokeStyle = g; c.lineWidth = 2; c.lineCap = "round";
        c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); c.stroke();
      }
      shoots = shoots.filter((m) => m.life > 0 && m.x > -80 && m.y < h + 80);
      if (mood === "night" && t > nextShoot) { shoot(); nextShoot = t + rand(3500, 7000); }
    }
    function shoot() {
      const sp = rand(7, 10);
      shoots.push({ x: rand(w * 0.35, w), y: rand(0, h * 0.35), vx: -sp, vy: sp * 0.5, life: 1 });
      loop();
    }
    function loop() {
      if (raf || reduceMotion) return;
      const tick = (t) => { draw(t); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }
    function setMood(m) { mood = m; if (reduceMotion) draw(0); }

    window.addEventListener("resize", resize);
    resize();
    loop();
    return { setMood, shoot };
  })();

  /* =========================================================
     Confetti, sparkles and fireworks (no libraries)
     ========================================================= */
  const fx = (() => {
    const cv = $("confetti");
    const c = cv.getContext("2d");
    const COLORS = ["#ff4d88", "#ffd36e", "#c9b3ff", "#ff9fbf", "#7fe0ee", "#ffffff", "#f0508a"];
    const HEART = new Path2D("M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z");
    let P = [], w = 0, h = 0, raf = 0, last = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resize);
    resize();

    function add(o) {
      P.push(Object.assign({ rot: 0, vr: 0, g: 0.2, drag: 0.992, life: 1, decay: 0, shape: "rect", size: 9, color: "#fff", sw: rand(0, 6.28), sway: 0 }, o));
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }

    function drawStar(r) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 ? r * 0.45 : r;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        c[i ? "lineTo" : "moveTo"](Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath(); c.fill();
    }

    function paint(p) {
      c.save();
      c.globalAlpha = Math.max(0, Math.min(1, p.life));
      c.translate(p.x, p.y);
      if (p.shape === "spark") {
        c.strokeStyle = p.color; c.lineWidth = 2; c.lineCap = "round";
        c.beginPath(); c.moveTo(0, 0); c.lineTo(-p.vx * 3, -p.vy * 3); c.stroke();
        c.restore(); return;
      }
      c.rotate(p.rot);
      if (p.tilt !== undefined) c.scale(1, Math.cos(p.tilt));
      c.fillStyle = p.color;
      if (p.shape === "circle") { c.beginPath(); c.arc(0, 0, p.size / 2, 0, 6.283); c.fill(); }
      else if (p.shape === "heart") { c.scale(p.size / 22, p.size / 22); c.translate(-12, -12); c.fill(HEART); }
      else if (p.shape === "star") drawStar(p.size / 1.6);
      else c.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      c.restore();
    }

    function frame(now) {
      const dt = Math.min(2, (now - last) / 16.67 || 1);
      last = now;
      c.clearRect(0, 0, w, h);
      for (const p of P) {
        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.g * dt;
        if (p.sway) p.sw += 0.05 * dt;
        p.x += p.vx * dt + (p.sway ? Math.sin(p.sw) * p.sway * dt : 0);
        p.y += p.vy * dt;
        p.rot += (p.vr || 0) * dt;
        if (p.tilt !== undefined) p.tilt += p.vt * dt;
        if (p.decay) p.life -= p.decay * dt;
        paint(p);
      }
      P = P.filter((p) => p.life > 0 && p.y < h + 40);
      raf = P.length ? requestAnimationFrame(frame) : 0;
      if (!P.length) c.clearRect(0, 0, w, h);
    }

    const piece = () => ({
      color: pick(COLORS), shape: pick(["rect", "rect", "rect", "circle", "heart", "star"]),
      size: rand(8, 15), rot: rand(0, 6.28), vr: rand(-0.2, 0.2), tilt: rand(0, 6.28), vt: rand(0.05, 0.18),
    });

    function cannon(x, y, deg, count, power) {
      for (let i = 0; i < count; i++) {
        const a = ((deg + rand(-28, 28)) * Math.PI) / 180;
        const v = power * rand(0.45, 1.15);
        add(Object.assign(piece(), { x, y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, g: 0.24, drag: 0.985, sway: 0.4 }));
      }
    }
    function rain(count) {
      for (let i = 0; i < count; i++) {
        add(Object.assign(piece(), { x: rand(0, w), y: rand(-160, -10), vx: rand(-1, 1), vy: rand(1.6, 3.6), g: 0.012, drag: 1, sway: 0.8 }));
      }
    }
    function sparks(x, y, colors, count = 46) {
      for (let i = 0; i < count; i++) {
        const a = rand(0, 6.283), v = rand(1.5, 6);
        add({ shape: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.06, drag: 0.972, decay: 0.014, color: pick(colors) });
      }
    }

    return {
      confetti() {
        if (reduceMotion) return;
        const small = w < 500;
        const n = small ? 34 : 60;
        cannon(0, h, 62, n, small ? 17 : 21);
        cannon(w, h, 118, n, small ? 17 : 21);
        setTimeout(() => rain(small ? 55 : 100), 500);
        setTimeout(() => rain(small ? 45 : 80), 1500);
        setTimeout(() => rain(small ? 30 : 60), 2600);
      },
      pop(x, y, count = 26) {
        if (reduceMotion) return;
        for (let i = 0; i < count; i++) {
          const a = rand(0, 6.283), v = rand(2, 8);
          add(Object.assign(piece(), { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, g: 0.2, drag: 0.97, decay: 0.012, size: rand(7, 12) }));
        }
      },
      fireworks() {
        if (reduceMotion) return;
        const sets = [["#ffd36e", "#fff3c4"], ["#ff6f9c", "#ffd0e0"], ["#c9b3ff", "#ffffff"]];
        for (let i = 0; i < 6; i++) {
          setTimeout(() => sparks(w * rand(0.15, 0.85), h * rand(0.18, 0.5), pick(sets)), i * 420);
        }
      },
      clear() { P = []; c.clearRect(0, 0, w, h); },
    };
  })();

  /* =========================================================
     Floating hearts (story only)
     ========================================================= */
  const hearts = (() => {
    const box = $("hearts");
    let timer = 0;
    const PATH = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
    const spawn = () => {
      if (box.childElementCount > 14) return;
      const s = el("span");
      const size = rand(14, 30);
      s.style.cssText = `left:${rand(0, 96)}vw;width:${size}px;height:${size}px;animation-duration:${rand(8, 14)}s`;
      s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${PATH}" fill="${pick(["#ff6f9c", "#ff9fbf", "#f0508a", "#ffc2d6", "#f6d58f"])}" fill-opacity="0.8"/></svg>`;
      box.appendChild(s);
      setTimeout(() => s.remove(), 14500);
    };
    return {
      start() { if (reduceMotion || timer) return; spawn(); timer = setInterval(spawn, 900); },
      stop() { clearInterval(timer); timer = 0; box.textContent = ""; },
    };
  })();

  /* =========================================================
     Sound (all synthesised in the browser, no audio files)
     ========================================================= */
  const sound = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    const btn = $("sound-btn");
    let ctx = null, master = null, wet = null, on = true, file = null;

    function ensure() {
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = on ? 0.9 : 0;
        master.connect(ctx.destination);
        const d = ctx.createDelay(1); d.delayTime.value = 0.26;
        const fb = ctx.createGain(); fb.gain.value = 0.32;
        const wg = ctx.createGain(); wg.gain.value = 0.38;
        d.connect(fb); fb.connect(d); d.connect(wg); wg.connect(master);
        wet = d;
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }

    // A soft music-box note
    function note(freq, at = 0, dur = 1.1, vol = 0.2) {
      const a = ensure(); if (!a) return;
      const t = a.currentTime + at;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const o1 = a.createOscillator(); o1.type = "sine"; o1.frequency.value = freq;
      const o2 = a.createOscillator(); o2.type = "triangle"; o2.frequency.value = freq * 2;
      const g2 = a.createGain(); g2.gain.value = 0.28;
      o1.connect(g); o2.connect(g2); g2.connect(g);
      g.connect(master); g.connect(wet);
      o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    }

    function noise(at, dur, f0, f1, vol) {
      const a = ensure(); if (!a) return;
      const t = a.currentTime + at;
      const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(); src.buffer = buf;
      const f = a.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.9;
      f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t);
    }

    // "Happy Birthday to You" (public domain), 24 beats
    const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    const SONG = [
      ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
      ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
      ["G4", 0.75], ["G4", 0.25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 1],
      ["F5", 0.75], ["F5", 0.25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2],
    ];
    const BEAT = 0.5;

    btn.addEventListener("click", () => {
      on = !on;
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", on ? "Sound is on. Tap to mute." : "Sound is off. Tap to turn on.");
      ensure();
      if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05);
      if (file) file.muted = !on;
    });

    return {
      ensure,
      playFile(src) {
        this.stopFile();
        file = new Audio(src);
        file.loop = true;
        file.volume = 0.85;
        file.muted = !on;
        file.play().catch(() => { /* blocked or missing file: stay silent */ });
      },
      stopFile() { if (file) { file.pause(); file = null; } },
      get audible() { return on && !!AC; },
      tune() { let t = 0.1; SONG.forEach(([n, b]) => { note(N[n], t, Math.max(0.8, b * BEAT * 1.7), 0.22); t += b * BEAT; }); },
      pop(i = 0) { note(520 + i * 85, 0, 0.4, 0.13); noise(0, 0.07, 3000, 1200, 0.06); },
      whoosh() { noise(0, 0.7, 700, 2600, 0.22); },
      scratch() { noise(0, 0.1, 2200, 4800, 0.05); },
      sparkle() { [784, 988, 1175, 1568, 1976].forEach((f, i) => note(f, i * 0.09, 1.2, 0.14)); },
      tada() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.1, 1.5, 0.17)); setTimeout(() => this.sparkle(), 450); },
      chime(i = 0) { [659.25, 783.99, 987.77].forEach((f, k) => note(f * (1 + i * 0.12), k * 0.08, 1, 0.13)); },
      tick() { note(1046.5, 0, 0.3, 0.07); },
    };
  })();

  /* =========================================================
     Scene control
     ========================================================= */
  const screens = { code: $("screen-code"), cake: $("screen-cake"), wish: $("screen-wish") };
  const MOOD = { code: "dusk", cake: "night", wish: "night" };
  let current = "code";

  function setMood(m) { body.dataset.mood = m; sky.setMood(m === "day" ? "day" : m); }

  function focusHeading(root) {
    const hd = root.querySelector("h1, h2");
    if (hd) { hd.setAttribute("tabindex", "-1"); hd.focus({ preventScroll: true }); }
  }

  function showScreen(name) {
    if (name === current) return;
    const from = screens[current], to = screens[name];
    current = name;
    setMood(MOOD[name]);
    from.classList.remove("is-active");
    from.classList.add("is-leaving");
    setTimeout(() => {
      from.classList.remove("is-leaving");
      to.classList.add("is-active");
      focusHeading(to);
    }, 400);
  }

  /* ---------- Personalise static text ---------- */
  document.title = `A Birthday Surprise for ${C.name} 🎀`;

  /* =========================================================
     Bow artwork (used on the gate and on the cake)
     ========================================================= */
  function bowMarkup(id) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fb5"/><stop offset="1" stop-color="#d42f6c"/></linearGradient></defs>
      <path d="M76 58 L46 102 L63 97 L71 108 L85 62Z" fill="url(#${id})"/>
      <path d="M84 58 L114 102 L97 97 L89 108 L75 62Z" fill="url(#${id})"/>
      <path class="loop-l" d="M80 54 C62 20 14 8 10 36 C6 64 52 70 80 58Z" fill="url(#${id})"/>
      <path class="loop-r" d="M80 54 C98 20 146 8 150 36 C154 64 108 70 80 58Z" fill="url(#${id})"/>
      <path d="M78 52 C64 32 32 24 26 37 C22 51 54 58 78 57" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M82 52 C96 32 128 24 134 37 C138 51 106 58 82 57" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="knot" cx="80" cy="56" rx="13" ry="12" fill="url(#${id})"/>
      <path d="M72 51 C76 47 84 47 88 51" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2" stroke-linecap="round"/>`;
  }
  $("gate-bow").innerHTML = `<svg viewBox="0 0 160 110" aria-hidden="true">${bowMarkup("gateBow")}</svg>`;

  /* =========================================================
     1. SECRET CODE
     ========================================================= */
  const codeBox = $("code-field");
  const codeError = $("code-error");
  const codeBtn = $("code-btn");
  const numericCode = /^\d+$/.test(C.secretCode);
  const cells = [];
  let unlocking = false;

  for (let i = 0; i < C.secretCode.length; i++) {
    const inp = document.createElement("input");
    inp.type = "text";
    inp.maxLength = 1;
    inp.autocomplete = "off";
    inp.autocapitalize = "off";
    inp.spellcheck = false;
    inp.inputMode = numericCode ? "numeric" : "text";
    inp.setAttribute("aria-label", `Code character ${i + 1} of ${C.secretCode.length}`);
    codeBox.appendChild(inp);
    cells.push(inp);
  }
  const readCode = () => cells.map((x) => x.value).join("");

  function setCell(i, ch) {
    cells[i].value = ch;
    cells[i].classList.toggle("is-filled", !!ch);
  }

  cells.forEach((inp, i) => {
    inp.addEventListener("focus", () => inp.select());
    inp.addEventListener("input", () => {
      let v = inp.value;
      if (numericCode) v = v.replace(/\D/g, "");
      setCell(i, v.slice(-1));
      codeError.textContent = "";
      if (v && i < cells.length - 1) cells[i + 1].focus();
      if (readCode().length === cells.length) setTimeout(checkCode, 160);
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !inp.value && i > 0) { setCell(i - 1, ""); cells[i - 1].focus(); e.preventDefault(); }
      else if (e.key === "ArrowLeft" && i > 0) { cells[i - 1].focus(); e.preventDefault(); }
      else if (e.key === "ArrowRight" && i < cells.length - 1) { cells[i + 1].focus(); e.preventDefault(); }
      else if (e.key === "Enter") { checkCode(); }
    });
    inp.addEventListener("paste", (e) => {
      e.preventDefault();
      let text = (e.clipboardData || window.clipboardData).getData("text").trim();
      if (numericCode) text = text.replace(/\D/g, "");
      [...text].slice(0, cells.length - i).forEach((ch, k) => setCell(i + k, ch));
      cells[Math.min(i + text.length, cells.length - 1)].focus();
      if (readCode().length === cells.length) setTimeout(checkCode, 160);
    });
  });

  function checkCode() {
    if (unlocking) return;
    const value = readCode();
    if (value.toLowerCase() === C.secretCode.toLowerCase()) {
      unlocking = true;
      codeError.textContent = "";
      cells.forEach((x) => (x.disabled = true));
      codeBtn.disabled = true;
      sound.ensure();
      sound.chime(1);
      buzz(20);
      $("gate-bow").classList.add("is-open");
      const r = $("gate-bow").getBoundingClientRect();
      fx.pop(r.left + r.width / 2, r.top + r.height / 2, 30);
      setTimeout(() => showScreen("cake"), 950);
      return;
    }
    codeError.textContent = value.length < cells.length
      ? "Type the whole code to open your surprise 💗"
      : "That is not the right code. Try again 💗";
    codeBox.classList.remove("shake"); void codeBox.offsetWidth; codeBox.classList.add("shake");
    if (value.length === cells.length) {
      cells.forEach((x) => x.classList.add("is-wrong"));
      setTimeout(() => { cells.forEach((x, i) => { setCell(i, ""); x.classList.remove("is-wrong"); }); cells[0].focus(); }, 650);
    }
  }
  codeBtn.addEventListener("click", checkCode);

  if (C.hint) {
    const hintBtn = $("hint-btn");
    hintBtn.hidden = false;
    hintBtn.addEventListener("click", () => {
      codeError.textContent = "Hint: " + C.hint;
      hintBtn.hidden = true;
    });
  }

  // Only auto-open the keyboard on devices with a real pointer (it would cover the card on phones)
  window.addEventListener("load", () => {
    if (window.matchMedia("(hover: hover)").matches) cells[0].focus({ preventScroll: true });
  });

  /* =========================================================
     2. CAKE
     ========================================================= */
  function buildCake(name, n) {
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const T3 = { x: 104, y: 126, w: 112, h: 56 };
    const T2 = { x: 72, y: 182, w: 176, h: 60 };
    const T1 = { x: 34, y: 242, w: 252, h: 64 };

    const frost = (t, count) => {
      const step = t.w / count;
      let out = `<rect x="${t.x - 3}" y="${t.y - 7}" width="${t.w + 6}" height="18" rx="9" fill="url(#cakeCream)"/>`;
      for (let i = 0; i < count; i++) {
        const len = 6 + rnd() * 13;
        out += `<rect x="${(t.x + step * (i + 0.5) - step * 0.31).toFixed(1)}" y="${t.y + 2}" width="${(step * 0.62).toFixed(1)}" height="${(len + 6).toFixed(1)}" rx="${(step * 0.31).toFixed(1)}" fill="url(#cakeCream)"/>`;
      }
      return out;
    };
    const body = (t, id) => `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="12" fill="url(#${id})"/><rect x="${t.x + 9}" y="${t.y + 14}" width="7" height="${t.h - 28}" rx="3.5" fill="#fff" opacity="0.2"/>`;

    const colors = ["#ffffff", "#ffd36e", "#c9b3ff", "#e5407a", "#8fe3d0"];
    const sprinkles = (t, y0, y1, count, skip) => {
      let out = "";
      for (let i = 0; i < count; i++) {
        const x = t.x + 14 + rnd() * (t.w - 28), y = y0 + rnd() * (y1 - y0);
        if (skip(x)) continue;
        out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="7" height="2.6" rx="1.3" fill="${colors[(rnd() * colors.length) | 0]}" transform="rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }
      return out;
    };

    let pearls = "";
    for (let x = 46; x <= 274; x += 13) pearls += `<circle cx="${x}" cy="299" r="3.6" fill="#fff" stroke="rgba(240,113,159,0.5)" stroke-width="1"/>`;

    const cherry = (x) => `<path d="M${x} 168 q4 -10 11 -13" stroke="#5f8a3a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="173" r="7.5" fill="#e0314f"/><circle cx="${x - 2.5}" cy="170.5" r="2" fill="#fff" opacity="0.65"/>`;

    const gap = n > 1 ? Math.min(20, 92 / (n - 1)) : 0;
    let candles = "";
    for (let i = 0; i < n; i++) {
      const x = 160 + (i - (n - 1) / 2) * gap;
      candles += `<g class="candle" transform="translate(${x.toFixed(1)} 92)" style="--d:${(-i * 0.05).toFixed(2)}s">
        <rect x="-11" y="-36" width="22" height="74" fill="transparent"/>
        <rect x="-4" y="0" width="8" height="36" rx="2" fill="url(#cakeStripe${i % 2})"/>
        <line x1="0" y1="0" x2="0" y2="-5" stroke="#5b3a3a" stroke-width="1.6" stroke-linecap="round"/>
        <circle class="halo" cx="0" cy="-16" r="26" fill="url(#cakeHalo)"/>
        <g transform="translate(0 -4)"><g class="flame">
          <path d="M0 -26 C7 -15 9 -7 0 2 C-9 -7 -7 -15 0 -26Z" fill="url(#cakeFlame)"/>
          <path d="M0 -14 C3.5 -8 4 -4 0 0 C-4 -4 -3.5 -8 0 -14Z" fill="#fff6c9"/>
        </g></g>
        <path class="smoke" d="M0 -8 C-6 -16 6 -22 0 -32"/>
      </g>`;
    }

    const fs = Math.max(18, Math.min(36, 210 / Math.max(name.length, 1)));
    const nameZone = (x) => x > 78 && x < 242;

    return `<svg viewBox="0 0 320 334" aria-hidden="true">
      <defs>
        <linearGradient id="cakeT1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9bbd"/><stop offset="1" stop-color="#ee6f9d"/></linearGradient>
        <linearGradient id="cakeT2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcade"/><stop offset="1" stop-color="#ffa6c3"/></linearGradient>
        <linearGradient id="cakeT3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7fa"/><stop offset="1" stop-color="#ffdbe7"/></linearGradient>
        <linearGradient id="cakeCream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffe6ee"/></linearGradient>
        <linearGradient id="cakeGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6d58f"/><stop offset="0.5" stop-color="#d9a441"/><stop offset="1" stop-color="#f6d58f"/></linearGradient>
        <linearGradient id="cakePlate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#f3dcc2"/></linearGradient>
        <linearGradient id="cakeFlame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset="1" stop-color="#ffd75e"/></linearGradient>
        <radialGradient id="cakeHalo"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
        <pattern id="cakeStripe0" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><rect width="4" height="8" fill="#ff7fa8"/></pattern>
        <pattern id="cakeStripe1" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><rect width="4" height="8" fill="#f1c35c"/></pattern>
        <filter id="cakeBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>

      <ellipse cx="160" cy="320" rx="124" ry="9" fill="rgba(20,4,20,0.4)" filter="url(#cakeBlur)"/>
      <ellipse cx="160" cy="311" rx="140" ry="15" fill="url(#cakePlate)" stroke="#f6d58f" stroke-width="1.5"/>
      <ellipse cx="160" cy="308" rx="124" ry="10" fill="#fff" opacity="0.55"/>

      ${body(T1, "cakeT1")}${frost(T1, 17)}
      ${sprinkles(T1, 270, 294, 34, nameZone)}${pearls}
      <text class="cake-name" x="160" y="284" text-anchor="middle" font-size="${fs.toFixed(0)}">${"\u200b"}</text>

      ${body(T2, "cakeT2")}${frost(T2, 12)}
      ${sprinkles(T2, 204, 236, 22, (x) => x > 124 && x < 196)}
      <rect x="${T2.x}" y="214" width="${T2.w}" height="11" fill="url(#cakeGold)"/>
      <svg x="136" y="199" width="48" height="33" viewBox="0 0 160 110" overflow="visible">${bowMarkup("cakeBow")}</svg>

      ${body(T3, "cakeT3")}${frost(T3, 8)}
      <ellipse cx="160" cy="126" rx="58" ry="8" fill="url(#cakeCream)"/>
      ${cherry(92)}${cherry(228)}
      ${candles}
    </svg>`;
  }

  const cake = $("cake");
  const cakeWrap = $("cake-wrap");
  const cakeSub = $("cake-sub");
  const lightBtn = $("light-btn");
  const blowBtn = $("blow-btn");
  const micBtn = $("mic-btn");
  const micStatus = $("mic-status");
  const CAKE_INTRO = "Light the candles and we will sing for you.";
  let cakeState = "idle"; // idle | singing | ready | done
  let cakeTimers = [];
  const later = (fn, ms) => { cakeTimers.push(setTimeout(fn, ms)); };
  const clearCakeTimers = () => { cakeTimers.forEach(clearTimeout); cakeTimers = []; };
  const candleList = () => [...cake.querySelectorAll(".candle")];
  const burning = () => candleList().filter((x) => x.classList.contains("is-lit") && !x.classList.contains("is-out"));

  function renderCake() {
    cake.innerHTML = buildCake(C.name, C.candles);
    // Put the name on the cake with textContent (safe for any characters)
    cake.querySelector(".cake-name").textContent = C.name;
  }
  function updateGlow() { cakeWrap.style.setProperty("--lit", (burning().length / C.candles).toFixed(2)); }

  lightBtn.addEventListener("click", () => {
    if (cakeState !== "idle") return;
    cakeState = "singing";
    sound.ensure();
    lightBtn.hidden = true;
    cakeSub.textContent = "Lighting them one by one…";
    const cs = candleList();
    cs.forEach((cd, i) => later(() => { cd.classList.add("is-lit"); sound.pop(i); buzz(12); updateGlow(); }, 250 + i * 320));
    later(sing, 250 + cs.length * 320 + 250);
  });

  function sing() {
    const audible = sound.audible;
    if (C.music) {
      sound.playFile(C.music);
      cakeSub.textContent = `This one is for you, ${C.name} 💗`;
      later(() => { cakeSub.textContent = "Close your eyes and make a wish…"; }, 4500);
      later(ready, audible ? 9000 : 3000);
    } else if (audible) {
      const lines = ["Happy birthday to you…", "Happy birthday to you…", `Happy birthday, dear ${C.name}…`, "Happy birthday to you! 🎉"];
      lines.forEach((l, i) => later(() => { cakeSub.textContent = l; }, i * 3000));
      sound.tune();
      later(ready, 12400);
    } else {
      cakeSub.textContent = `Happy birthday, dear ${C.name}! 🎉`;
      later(ready, 2800);
    }
  }

  function ready() {
    cakeState = "ready";
    cakeSub.textContent = "Make a wish, then blow them out.";
    cake.classList.add("can-blow");
    blowBtn.hidden = false;
    micBtn.hidden = !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  function blowOut(only) {
    if (cakeState !== "ready") return;
    const targets = only ? [only] : burning();
    targets.forEach((cd, i) => { cd.style.setProperty("--out", (only ? 0 : i * 0.12) + "s"); cd.classList.add("is-out"); });
    sound.whoosh();
    buzz(30);
    updateGlow();
    if (!burning().length) finishCake();
  }
  blowBtn.addEventListener("click", () => blowOut());
  cake.addEventListener("click", (e) => {
    const cd = e.target.closest && e.target.closest(".candle");
    if (cd && cd.classList.contains("is-lit") && !cd.classList.contains("is-out")) blowOut(cd);
  });

  function finishCake() {
    cakeState = "done";
    stopMic();
    cake.classList.remove("can-blow");
    blowBtn.hidden = true; micBtn.hidden = true;
    cakeSub.textContent = "Beautiful. Now make a wish.";
    later(() => sound.sparkle(), 500);
    later(() => showScreen("wish"), 2300);
  }

  /* Optional: blow into the microphone */
  let mic = null;
  async function startMic() {
    if (mic || cakeState !== "ready") return;
    const ac = sound.ensure();
    micStatus.hidden = false;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (_) {
      micStatus.classList.remove("is-live");
      micStatus.textContent = "The microphone is not available. Tap “Blow them out” instead.";
      return;
    }
    if (!ac) { stream.getTracks().forEach((t) => t.stop()); return; }
    const src = ac.createMediaStreamSource(stream);
    const an = ac.createAnalyser(); an.fftSize = 1024;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    const t0 = performance.now();
    let base = 0, nb = 0, loudSince = 0;
    mic = { stream, src, raf: 0 };
    micStatus.classList.add("is-live");
    micStatus.textContent = "Listening… blow gently towards your phone.";
    const tick = (now) => {
      if (!mic) return;
      an.getFloatTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      if (now - t0 < 600) { base += rms; nb++; }
      else {
        const thr = Math.max(0.12, (base / Math.max(nb, 1)) * 3.2);
        if (rms > thr) { if (!loudSince) loudSince = now; if (now - loudSince > 320) { blowOut(); return; } }
        else loudSince = 0;
      }
      mic.raf = requestAnimationFrame(tick);
    };
    mic.raf = requestAnimationFrame(tick);
  }
  function stopMic() {
    if (!mic) { micStatus.hidden = true; return; }
    cancelAnimationFrame(mic.raf);
    mic.stream.getTracks().forEach((t) => t.stop());
    try { mic.src.disconnect(); } catch (_) { /* ignore */ }
    mic = null;
    micStatus.hidden = true; micStatus.classList.remove("is-live");
  }
  micBtn.addEventListener("click", startMic);

  /* =========================================================
     3. MAKE A WISH
     ========================================================= */
  const wishInput = $("wish-input");
  const wishBtn = $("wish-btn");
  let wishText = "";
  let wishSent = false;

  wishBtn.addEventListener("click", () => {
    if (wishSent) return;
    wishSent = true;
    wishBtn.disabled = true;
    wishText = wishInput.value.trim();
    sound.sparkle();
    buzz(25);

    const anchor = wishText ? wishInput : screens.wish.querySelector(".wish-star");
    const r = anchor.getBoundingClientRect();
    const note = el("p", "wish-note", wishText || "✦");
    note.style.left = r.left + r.width / 2 + "px";
    note.style.top = r.top + r.height / 2 + "px";
    document.body.appendChild(note);
    setTimeout(() => note.remove(), 3300);

    sky.shoot(); setTimeout(sky.shoot, 250); setTimeout(sky.shoot, 600);
    screens.wish.classList.remove("is-active");
    screens.wish.classList.add("is-leaving");
    setTimeout(enterStory, 2900);
  });

  /* =========================================================
     4. THE CELEBRATION (story)
     ========================================================= */
  const story = $("story");
  const hero = $("hero");
  const flashEl = $("flash");
  let finaleFired = false;
  let giftsOpened = 0;

  function buildStory() {
    // Hero
    const heroName = $("hero-name");
    heroName.style.setProperty("--len", Math.max(C.name.length, 3));
    [...C.name].forEach((ch, i) => {
      const s = el("span", "ch", ch === " " ? "\u00a0" : ch);
      s.style.setProperty("--i", i);
      s.setAttribute("aria-hidden", "true");
      heroName.appendChild(s);
    });
    $("hero-title").setAttribute("aria-label", `Happy Birthday ${C.name}`);

    const balloons = hero.querySelector(".balloons");
    [
      { side: "left", at: "-3%", w: 58, b1: "#ffb6cf", b2: "#e5407a", rise: -80, delay: 1.0 },
      { side: "left", at: "13%", w: 44, b1: "#ffeab8", b2: "#e0a93f", rise: -92, delay: 1.5 },
      { side: "left", at: "4%", w: 38, b1: "#e2d4ff", b2: "#9c7be6", rise: -30, delay: 2.0 },
      { side: "right", at: "-2%", w: 56, b1: "#e2d4ff", b2: "#9c7be6", rise: -84, delay: 1.2 },
      { side: "right", at: "12%", w: 42, b1: "#ffb6cf", b2: "#e5407a", rise: -95, delay: 1.7 },
      { side: "right", at: "3%", w: 38, b1: "#ffeab8", b2: "#e0a93f", rise: -34, delay: 2.2 },
    ].forEach((b) => {
      const d = el("span", "balloon");
      d.style[b.side] = b.at;
      d.style.cssText += `--w:${b.w}px;--b1:${b.b1};--b2:${b.b2};--rise:${b.rise}vh;--delay:${b.delay}s`;
      balloons.appendChild(d);
    });

    // Letter
    $("pull").textContent = C.message;
    $("dear-name").textContent = C.name;
    const letterBody = $("letter-body");
    (C.letter || []).forEach((t) => letterBody.appendChild(el("p", "", t)));
    $("sign").textContent = C.from ? `With love, ${C.from}` : "With love";
    document.querySelectorAll("#pull, .dear, #letter-body p, #sign").forEach((n) => n.classList.add("reveal"));

    // Flip cards
    const tints = [["#ffe1ec", "#ffb8d0"], ["#ffe9d6", "#ffc9a6"], ["#efe3ff", "#d3bcff"], ["#fff0c9", "#f6d58f"], ["#ffd9e6", "#ff9fbf"], ["#ffe1ec", "#ffa9c6"]];
    const grid = $("flip-grid");
    (C.reasons || []).forEach((r, i) => {
      const b = el("button", "flip");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.style.setProperty("--t1", tints[i % tints.length][0]);
      b.style.setProperty("--t2", tints[i % tints.length][1]);
      const inner = el("span", "flip-inner");
      const front = el("span", "face front");
      front.append(el("span", "ic", r.icon || "💗"), el("span", "t", r.title || ""));
      const back = el("span", "face back");
      back.append(el("span", "b", r.text || ""));
      inner.append(front, back);
      b.appendChild(inner);
      b.addEventListener("click", () => {
        const on = b.classList.toggle("is-flipped");
        b.setAttribute("aria-pressed", String(on));
        sound.tick();
      });
      grid.appendChild(b);
    });
    if (!(C.reasons || []).length) $("reasons").hidden = true;

    // Gifts
    const gifts = C.gifts || [];
    const row = $("gift-row");
    const note = $("gift-note");
    const giftColors = [["#ff8fb5", "#f0508a"], ["#c9b3ff", "#9c7be6"], ["#ffc08a", "#f2965a"]];
    gifts.slice(0, 3).forEach((g, i) => {
      const [c1, c2] = giftColors[i % 3];
      const b = el("button", "gift");
      b.type = "button";
      b.setAttribute("aria-label", `Open gift ${i + 1}`);
      b.innerHTML = `<svg viewBox="0 0 100 110" aria-hidden="true" style="--c1:${c1};--c2:${c2}">
        <defs><linearGradient id="beam${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity="0.95"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient></defs>
        <path class="beam" d="M30 54 L6 -14 L94 -14 L70 54Z" fill="url(#beam${i})"/>
        <rect x="14" y="52" width="72" height="52" rx="6" style="fill:var(--c2)"/>
        <rect x="44" y="52" width="12" height="52" fill="#f6d58f"/>
        <g class="lid">
          <rect x="8" y="34" width="84" height="20" rx="6" style="fill:var(--c1)"/>
          <rect x="44" y="34" width="12" height="20" fill="#f1c35c"/>
          <path d="M50 34 C30 6 12 22 30 34Z" fill="#f6d58f"/><path d="M50 34 C70 6 88 22 70 34Z" fill="#f6d58f"/>
          <circle cx="50" cy="35" r="6" fill="#e9b24a"/>
        </g></svg>`;
      b.addEventListener("click", () => {
        if (b.classList.contains("is-open")) return;
        b.classList.add("is-open");
        b.setAttribute("aria-label", `Gift ${i + 1}: ${g.title}`);
        giftsOpened++;
        sound.chime(i);
        buzz(18);
        const r = b.getBoundingClientRect();
        fx.pop(r.left + r.width / 2, r.top + r.height * 0.4, 22);
        note.textContent = "";
        const wrap = el("div", "shown");
        wrap.append(el("h3", "", g.title), el("p", "", g.text));
        if (giftsOpened === Math.min(gifts.length, 3) && C.giftBonus) {
          wrap.appendChild(el("p", "bonus", C.giftBonus));
          setTimeout(() => { fx.confetti(); sound.sparkle(); }, 300);
        }
        note.appendChild(wrap);
      });
      row.appendChild(b);
    });
    if (!gifts.length) $("gifts").hidden = true;

    // Photos
    if ((C.photos || []).length) {
      $("memories").hidden = false;
      const box = $("polaroids");
      C.photos.forEach((p) => {
        const f = el("figure", "polaroid");
        const img = document.createElement("img");
        img.src = p.src; img.alt = p.caption || "A shared memory"; img.loading = "lazy";
        f.appendChild(img);
        if (p.caption) f.appendChild(el("figcaption", "", p.caption));
        box.appendChild(f);
      });
    }

    // Fortune
    const tarot = $("tarot");
    const tarotText = $("tarot-text");
    const again = $("tarot-again");
    const fortunes = C.fortunes || [];
    if (!fortunes.length) $("fortune").hidden = true;
    let lastIdx = -1, busy = false;
    const drawFortune = () => {
      let i; do { i = (Math.random() * fortunes.length) | 0; } while (fortunes.length > 1 && i === lastIdx);
      lastIdx = i; tarotText.textContent = fortunes[i];
    };
    const flipTo = (on) => { tarot.classList.toggle("is-flipped", on); tarot.setAttribute("aria-pressed", String(on)); };
    tarot.addEventListener("click", () => {
      if (busy) return;
      if (!tarot.classList.contains("is-flipped")) {
        drawFortune(); flipTo(true); sound.chime(2); again.hidden = false;
        const r = tarot.getBoundingClientRect(); fx.pop(r.left + r.width / 2, r.top + r.height / 2, 20);
      } else flipTo(false);
    });
    again.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      flipTo(false);
      setTimeout(() => { drawFortune(); flipTo(true); sound.chime(2); busy = false; }, 800);
    });

    // Finale
    $("finale-name").textContent = C.name;
    $("made-name").textContent = C.name;
    $("finale-close").textContent = C.closing;
    $("replay-btn").addEventListener("click", () => { fx.confetti(); sound.sparkle(); });
    $("restart-btn").addEventListener("click", resetAll);
  }

  /* Scroll behaviour: reading reveal, progress bar, finale fireworks */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          if (en.target.classList.contains("reveal")) { en.target.classList.add("is-seen"); io.unobserve(en.target); }
          if (en.target.id === "finale" && !finaleFired) { finaleFired = true; fx.fireworks(); sound.sparkle(); }
        });
      }, { threshold: 0.35 })
    : null;

  function watchStory() {
    story.querySelectorAll(".reveal").forEach((n) => (io ? io.observe(n) : n.classList.add("is-seen")));
    if (io) io.observe($("finale"));
    if (reduceMotion) story.querySelectorAll(".reveal").forEach((n) => n.classList.add("is-seen"));
  }

  const bar = $("progress").firstElementChild;
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!body.classList.contains("in-story") || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      body.classList.toggle("has-scrolled", window.scrollY > 60);
      ticking = false;
    });
  }, { passive: true });

  function enterStory() {
    const finaleWish = $("finale-wish");
    finaleWish.hidden = !wishText;
    if (wishText) finaleWish.textContent = `Your wish: “${wishText}”. May it come true.`;
    screens.wish.classList.remove("is-leaving", "is-active");
    body.classList.add("in-story");
    story.hidden = false;
    requestAnimationFrame(() => { play.onEnter(); gift.onEnter(); });
    window.scrollTo({ top: 0, behavior: "instant" });
    flashEl.classList.remove("is-on"); void flashEl.offsetWidth; flashEl.classList.add("is-on");
    setTimeout(() => {
      setMood("day");
      requestAnimationFrame(() => hero.classList.add("is-in"));
    }, 220);
    setTimeout(() => {
      fx.confetti(); hearts.start(); sound.tada();
      const t = $("hero-title"); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true });
    }, 650);
    watchStory();
  }

  /* =========================================================
     Reset (watch it again)
     ========================================================= */
  function resetAll() {
    fx.clear(); hearts.stop(); clearCakeTimers(); stopMic(); sound.stopFile(); play.reset(); gift.reset();
    body.classList.remove("in-story", "has-scrolled");
    story.hidden = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    bar.style.transform = "scaleX(0)";
    hero.classList.remove("is-in");
    finaleFired = false;

    // story state
    story.querySelectorAll(".flip.is-flipped").forEach((b) => { b.classList.remove("is-flipped"); b.setAttribute("aria-pressed", "false"); });
    story.querySelectorAll(".gift.is-open").forEach((b, i) => { b.classList.remove("is-open"); b.setAttribute("aria-label", `Open gift ${i + 1}`); });
    $("gift-note").innerHTML = '<p class="gift-note-empty">Pick any box. There is no wrong choice.</p>';
    $("tarot").classList.remove("is-flipped"); $("tarot").setAttribute("aria-pressed", "false");
    $("tarot-again").hidden = true;
    story.querySelectorAll(".reveal.is-seen").forEach((n) => n.classList.remove("is-seen"));
    giftsOpened = 0;

    // gate
    unlocking = false;
    cells.forEach((x) => { x.disabled = false; x.value = ""; x.classList.remove("is-filled", "is-wrong"); });
    codeBtn.disabled = false; codeError.textContent = "";
    $("gate-bow").classList.remove("is-open");

    // cake
    renderCake();
    cakeState = "idle";
    cake.classList.remove("can-blow");
    cakeWrap.style.setProperty("--lit", "0");
    lightBtn.hidden = false; blowBtn.hidden = true; micBtn.hidden = true; micStatus.hidden = true;
    cakeSub.textContent = CAKE_INTRO;

    // wish
    wishInput.value = ""; wishText = ""; wishSent = false; wishBtn.disabled = false;
    document.querySelectorAll(".wish-note").forEach((n) => n.remove());

    Object.values(screens).forEach((s) => s.classList.remove("is-active", "is-leaving"));
    screens.code.classList.add("is-active");
    current = "code";
    setMood("dusk");
  }

  /* =========================================================
     Physical extras: balloon playground + scratch-off gift
     ========================================================= */
  const play = (() => {
    const box = $("balloon-box"), cv = $("balloon-canvas"), c = cv.getContext("2d"), popMsg = $("balloon-pop");
    const COLS = [["#ff9bbd", "#e5407a"], ["#ffe28a", "#e9a93a"], ["#cdbbff", "#8f6fe0"], ["#9ff0dc", "#2fb59d"], ["#ffb995", "#f07a4a"], ["#a9d8ff", "#4a90e2"], ["#ffa3dc", "#d6479c"]];
    let W = 0, H = 0, B = [], raf = 0, visible = false, revealed = false, popCount = 0, wishIdx = 0, moved = false, lastCheck = 0;
    const ptr = { x: -999, y: -999, vx: 0, vy: 0, on: false, down: false, sx: 0, sy: 0, st: 0 };

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = box.clientWidth; H = box.clientHeight; if (!W) return;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!B.length && !revealed) seedBalloons();
    }
    function seedBalloons() {
      B = []; const step = W < 500 ? 88 : 100, cols = Math.ceil(W / step), rows = Math.ceil(H / (step * 0.9)); let k = 0;
      const ox = (W - cols * step) / 2 + step / 2, oy = (H - rows * step * 0.9) / 2 + step * 0.45;
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const rad = rand(36, 43) * (W < 500 ? 1 : 1.08);
        B.push({ x: Math.min(W - rad, Math.max(rad, ox + (q + (r % 2 ? 0.35 : 0)) * step + rand(-6, 6))), y: Math.min(H - rad - 24, Math.max(rad, oy + r * step * 0.9 + rand(-6, 6))), vx: 0, vy: 0, r: rad, cols: COLS[k++ % COLS.length], ph: rand(0, 6.28), free: false });
      }
    }
    function stepPhysics(t) {
      for (const b of B) {
        b.vx += Math.sin(t * 0.0007 + b.ph) * 0.012; b.vy += Math.cos(t * 0.0006 + b.ph * 1.3) * 0.012;
        if (ptr.on) {
          const dx = b.x - ptr.x, dy = b.y - ptr.y, d = Math.hypot(dx, dy) || 1, range = b.r + 36;
          if (d < range) {
            const k = 1 - d / range;
            b.vx += (dx / d) * k * 1.9 + ptr.vx * 0.24 * k; b.vy += (dy / d) * k * 1.9 + ptr.vy * 0.24 * k;
            if (Math.hypot(ptr.vx, ptr.vy) > 1.5 || ptr.down) b.free = true;
          }
        }
        if (b.free) b.vy -= 0.055; // a swatted balloon floats away upward
        b.vx *= 0.955; b.vy *= 0.955;
        const sp = Math.hypot(b.vx, b.vy); if (sp > 10) { b.vx *= 10 / sp; b.vy *= 10 / sp; }
        b.x += b.vx; b.y += b.vy;
        if (b.x < b.r) { b.x = b.r; b.vx *= -0.5; } if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.5; }
        if (!b.free && b.y < b.r) { b.y = b.r; b.vy *= -0.5; } if (b.y > H - b.r - 24) { b.y = H - b.r - 24; b.vy *= -0.5; }
      }
      const before = B.length; B = B.filter((b) => b.y > -b.r * 2.4); if (B.length !== before) checkReveal();
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = (a.r + b.r) * 0.92;
        if (d < min && d > 0.01) {
          const nx = dx / d, ny = dy / d, push = (min - d) / 2; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const imp = -rv * 0.8; a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp; }
        }
      }
      ptr.vx *= 0.8; ptr.vy *= 0.8;
    }
    function drawBalloons(t) {
      c.clearRect(0, 0, W, H);
      c.strokeStyle = "rgba(77,26,64,0.32)"; c.lineWidth = 1.2;
      for (const b of B) {
        const sway = Math.sin(t * 0.002 + b.ph) * 5 + b.vx * 3, y0 = b.y + b.r * 1.1;
        c.beginPath(); c.moveTo(b.x, y0); c.quadraticCurveTo(b.x + sway, y0 + 22, b.x - sway * 0.4, y0 + 46); c.stroke();
      }
      for (const b of B) {
        c.save(); c.translate(b.x, b.y); c.rotate(b.vx * 0.03);
        const g = c.createRadialGradient(-b.r * 0.3, -b.r * 0.35, b.r * 0.1, 0, 0, b.r * 1.05);
        g.addColorStop(0, b.cols[0]); g.addColorStop(1, b.cols[1]);
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, b.r * 0.86, b.r, 0, 0, 6.283); c.fill();
        c.fillStyle = b.cols[1]; c.beginPath(); c.moveTo(0, b.r - 1); c.lineTo(-4.5, b.r + 7); c.lineTo(4.5, b.r + 7); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,255,255,0.55)"; c.beginPath(); c.ellipse(-b.r * 0.35, -b.r * 0.45, b.r * 0.14, b.r * 0.26, -0.5, 0, 6.283); c.fill();
        c.restore();
      }
    }
    function covered(px, py) { for (const b of B) { const dx = (px - b.x) / (b.r * 0.86), dy = (py - b.y) / b.r; if (dx * dx + dy * dy < 0.8) return true; } return false; }
    function checkReveal() {
      if (revealed || !moved) return;
      let free = 0, total = 0; const hw = Math.min(W * 0.34, 130), hh = 56;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { total++; if (!covered(W / 2 - hw + (i / 5) * hw * 2, H / 2 - hh + (j / 3) * hh * 2)) free++; }
      if (free / total >= 0.75) revealSecret();
    }
    function revealSecret() {
      if (revealed) return; revealed = true; box.classList.add("is-revealed"); $("balloon-skip").hidden = true;
      fx.confetti(); sound.sparkle(); buzz([30, 40, 60]);
    }
    function popOne(b) {
      const i = B.indexOf(b); if (i < 0) return; B.splice(i, 1);
      const r = box.getBoundingClientRect(); fx.pop(r.left + b.x, r.top + b.y, 18);
      sound.pop(popCount++); buzz(12);
      const wishes = (C.balloons && C.balloons.wishes) || [];
      if (wishes.length) { popMsg.textContent = wishes[wishIdx++ % wishes.length]; popMsg.classList.remove("is-new"); void popMsg.offsetWidth; popMsg.classList.add("is-new"); }
      moved = true; checkReveal();
    }
    function loop(t) {
      if (!visible) { raf = 0; return; }
      stepPhysics(t); drawBalloons(t);
      if (t - lastCheck > 400) { lastCheck = t; checkReveal(); }
      raf = requestAnimationFrame(loop);
    }
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      const p = pt(e); ptr.down = true; ptr.on = true; ptr.x = p.x; ptr.y = p.y; ptr.sx = p.x; ptr.sy = p.y; ptr.st = performance.now(); sound.ensure();
    });
    cv.addEventListener("pointermove", (e) => {
      const p = pt(e);
      if (ptr.down || e.pointerType === "mouse") { ptr.vx = p.x - ptr.x; ptr.vy = p.y - ptr.y; ptr.on = true; if (Math.hypot(ptr.vx, ptr.vy) > 2) moved = true; }
      ptr.x = p.x; ptr.y = p.y;
    });
    cv.addEventListener("pointerup", (e) => {
      if (!ptr.down) return; ptr.down = false;
      const p = pt(e), tap = Math.hypot(p.x - ptr.sx, p.y - ptr.sy) < 10 && performance.now() - ptr.st < 450;
      if (e.pointerType !== "mouse") ptr.on = false;
      if (tap) { let hit = null, best = 1e9; for (const b of B) { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < b.r && d < best) { best = d; hit = b; } } if (hit) popOne(hit); }
    });
    cv.addEventListener("pointercancel", () => { ptr.down = false; ptr.on = false; });
    cv.addEventListener("pointerleave", () => { ptr.on = false; });
    $("balloon-skip").addEventListener("click", () => { [...B].forEach((b, i) => setTimeout(() => popOne(b), i * 35)); moved = true; setTimeout(revealSecret, B.length * 35 + 200); });

    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0.05 }).observe(box);
    else visible = true;

    return {
      setup() {
        const cfg = C.balloons; if (!cfg) return;
        $("balloons").hidden = false; $("balloons-title").textContent = cfg.title || ""; $("balloons-prompt").textContent = cfg.prompt || "";
        $("secret-title").textContent = cfg.secretTitle || ""; $("secret-text").textContent = cfg.secret || "";
      },
      onEnter() { size(); },
      reset() { revealed = false; moved = false; popCount = 0; wishIdx = 0; B = []; box.classList.remove("is-revealed"); popMsg.textContent = ""; $("balloon-skip").hidden = false; },
      resize() { const oldW = W; size(); if (oldW && W !== oldW && !revealed) { B = []; seedBalloons(); } },
    };
  })();

  const gift = (() => {
    const card = $("scratch-card"), cv = $("scratch-canvas"), c = cv.getContext("2d", { willReadFrequently: true });
    let w = 0, h = 0, down = false, last = null, done = false, touched = false, lastSnd = 0, lastChk = 0;
    function paint() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = card.clientWidth; h = card.clientHeight; if (!w) return;
      cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over";
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#ffd6e6"); g.addColorStop(0.35, "#f08cb4"); g.addColorStop(0.62, "#ffe0a8"); g.addColorStop(1, "#d9a441");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${rand(0.05, 0.4)})`; c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3)); }
      c.save(); c.translate(w / 2, h / 2); c.rotate(-0.35); c.fillStyle = "rgba(255,255,255,0.28)"; c.fillRect(-w, -7, w * 2, 15); c.restore();
      const fam = getComputedStyle(document.body).fontFamily;
      c.fillStyle = "rgba(90,25,60,0.78)"; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `700 ${Math.round(w / 10)}px ${fam}`; c.fillText("Scratch here", w / 2, h / 2 - 8);
      c.font = `500 ${Math.round(w / 18)}px ${fam}`; c.fillText("✦  a gift for you  ✦", w / 2, h / 2 + w / 11);
    }
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function stroke(a, b) { c.globalCompositeOperation = "destination-out"; c.lineWidth = Math.max(30, w / 9); c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    function check() {
      if (done || !w) return; const d = c.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, total = 0;
      for (let y = 0; y < cv.height; y += 6) for (let x = 0; x < cv.width; x += 6) { total++; if (d[(y * cv.width + x) * 4 + 3] < 30) clear++; }
      if (clear / total > 0.5) revealGift();
    }
    function revealGift() {
      if (done) return; done = true; down = false; cv.classList.add("is-gone"); $("scratch-skip").hidden = true;
      const r = card.getBoundingClientRect(); fx.pop(r.left + r.width / 2, r.top + r.height / 2, 28); sound.sparkle(); buzz(30);
    }
    cv.addEventListener("pointerdown", (e) => { if (done) return; e.preventDefault(); down = true; touched = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } last = pt(e); stroke(last, last); });
    cv.addEventListener("pointermove", (e) => {
      if (!down || done) return; const p = pt(e); stroke(last, p); last = p; const now = performance.now();
      if (now - lastChk > 350) { lastChk = now; check(); } if (now - lastSnd > 140) { lastSnd = now; sound.scratch(); }
    });
    const end = () => { if (!down) return; down = false; check(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    $("scratch-skip").addEventListener("click", revealGift);
    return {
      setup() { const g = C.scratch; if (!g) return; $("scratch").hidden = false; $("scratch-title").textContent = g.title || ""; $("scratch-prompt").textContent = g.prompt || ""; $("sp-ico").textContent = g.icon || "🎁"; $("sp-text").textContent = g.reveal || ""; },
      onEnter() { paint(); },
      reset() { done = false; down = false; touched = false; cv.classList.remove("is-gone"); $("scratch-skip").hidden = false; },
      resize() { if (!touched && !done && card.clientWidth && card.clientWidth !== w) paint(); },
    };
  })();
  window.addEventListener("resize", () => { play.resize(); gift.resize(); });

  /* ---------- Boot ---------- */
  renderCake();
  buildStory();
  play.setup(); gift.setup();
  setMood("dusk");
})();
