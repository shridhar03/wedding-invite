(() => {
  const C = window.INVITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : ""), C);
  const tz = C.timeZone || undefined;

  /* ---------- fill content from config ---------- */
  $$("[data-bind]").forEach((el) => (el.textContent = get(el.dataset.bind) || ""));
  document.title = `${C.groom.name} & ${C.bride.name} | Wedding Invitation`;

  const wedding = new Date(C.weddingDate);
  const fmt = (d, opts) => new Intl.DateTimeFormat("en-IN", { timeZone: tz, ...opts }).format(d);

  $("#heroDate").textContent = fmt(wedding, { day: "2-digit", month: "long", year: "numeric" }).toUpperCase();
  $("#calMonth").textContent = fmt(wedding, { month: "long" }).toUpperCase();
  $("#calDay").textContent = fmt(wedding, { day: "2-digit" });
  $("#calWeek").textContent = fmt(wedding, { weekday: "long" });
  $("#calYear").textContent = fmt(wedding, { year: "numeric" });

  const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  $("#mapLink").href = mapUrl(C.venue.mapQuery);
  const mapFrame = $("#mapFrame");
  if (mapFrame) mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(C.venue.mapQuery)}&output=embed`;

  const rsvp = $("#rsvpBtn");
  if (C.rsvpWhatsApp) {
    const msg = `Hi! I'd love to attend the wedding of ${C.groom.name} & ${C.bride.name}.`;
    rsvp.href = `https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`;
  } else rsvp.remove();

  const eventsEl = $("#events");
  C.events.forEach((ev, i) => {
    const d = new Date(ev.date);
    const card = document.createElement("article");
    card.className = "event reveal";
    card.style.transitionDelay = `${i * 0.12}s`;
    card.innerHTML = `
      <span class="icon">${ev.icon || "✦"}</span>
      <h4></h4>
      <p class="when">${fmt(d, { weekday: "short", day: "numeric", month: "short" })} · ${fmt(d, { hour: "numeric", minute: "2-digit" })}</p>
      <p class="where"></p>
      ${ev.note ? `<p class="note"></p>` : ""}
      <a target="_blank" rel="noopener" href="${mapUrl(ev.place)}">View on map</a>`;
    card.querySelector("h4").textContent = ev.title;
    card.querySelector(".where").textContent = ev.place;
    if (ev.note) card.querySelector(".note").textContent = ev.note;
    eventsEl.appendChild(card);
  });

  /* ---------- envelope intro ---------- */
  const intro = $("#intro");
  const invite = $("#invite");
  const musicBtn = $("#musicBtn");
  let opened = false;
  $("#envelope").addEventListener("click", () => {
    if (opened) return;
    opened = true;
    intro.classList.add("opening");
    Music.play();
    Petals.burst();
    setTimeout(() => {
      intro.classList.add("gone");
      invite.classList.add("show");
      invite.removeAttribute("aria-hidden");
      document.body.classList.remove("locked");
      musicBtn.hidden = false;
      Petals.setRate(1);
      observeReveals();
    }, 2600);
    setTimeout(() => intro.remove(), 4200);
  });

  /* ---------- 3D reveal on scroll ---------- */
  function observeReveals() {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.15 }
    );
    $$(".reveal").forEach((el) => io.observe(el));
  }

  /* ---------- tilt cards on pointer ---------- */
  const tilt = (el, max = 12) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(800px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(10px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  };
  $$(".event, .card3d").forEach((el) => tilt(el, el.classList.contains("event") ? 16 : 6));

  /* ---------- hero parallax (mouse, gyro, scroll) ---------- */
  const layers = $$("[data-depth]");
  let px = 0, py = 0;
  const applyParallax = () => {
    const s = window.scrollY;
    layers.forEach((l) => {
      const d = parseFloat(l.dataset.depth);
      const base = l.classList.contains("arch") && !l.classList.contains("in") ? null : "";
      if (base === null) return; // wait until it has revealed
      l.style.transform = `translate3d(${px * d * 40}px, ${py * d * 40 + s * d * 0.6}px, 0) rotateY(${px * d * 20}deg) rotateX(${-py * d * 20}deg)`;
    });
  };
  window.addEventListener("pointermove", (e) => {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
    requestAnimationFrame(applyParallax);
  });
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    px = Math.max(-0.5, Math.min(0.5, e.gamma / 60));
    py = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60));
    requestAnimationFrame(applyParallax);
  });
  window.addEventListener("scroll", () => requestAnimationFrame(applyParallax), { passive: true });

  /* ---------- countdown ---------- */
  const units = { d: $('[data-unit="d"]'), h: $('[data-unit="h"]'), m: $('[data-unit="m"]'), s: $('[data-unit="s"]') };
  const setUnit = (el, v) => {
    const t = String(v).padStart(2, "0");
    if (el.textContent !== t) {
      el.textContent = t;
      el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
    }
  };
  const tickCountdown = () => {
    let diff = Math.max(0, wedding - Date.now());
    if (diff === 0) { $("#marriedMsg").hidden = false; }
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    setUnit(units.d, d); setUnit(units.h, h); setUnit(units.m, m); setUnit(units.s, Math.floor(diff / 1000));
  };
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- falling petals (canvas) ---------- */
  const Petals = (() => {
    const cv = $("#petals");
    const ctx = cv.getContext("2d");
    const colors = ["#e8344f", "#ff6f86", "#ffb3c1", "#ff9f1c", "#ffc93c", "#c2102f"];
    let W, H, dpr, list = [], rate = 0.35;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    };
    resize(); addEventListener("resize", resize);
    const make = (y) => ({
      x: Math.random() * W, y: y ?? -20 * dpr,
      r: (6 + Math.random() * 8) * dpr,
      vy: (0.6 + Math.random() * 1.2) * dpr, vx: (Math.random() - 0.5) * 0.6 * dpr,
      a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.04,
      flip: Math.random() * 6.28, vf: 0.02 + Math.random() * 0.04,
      sway: Math.random() * 6.28,
      c: colors[(Math.random() * colors.length) | 0],
      gold: Math.random() < 0.12,
    });
    const max = () => (innerWidth < 600 ? 22 : 45);
    const draw = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.scale(Math.cos(p.flip), 1); // 3D tumble
      if (p.gold) {
        ctx.fillStyle = "rgba(246,220,140,.9)";
        ctx.beginPath(); ctx.arc(0, 0, p.r * 0.25, 0, 6.28); ctx.fill();
      } else {
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.bezierCurveTo(p.r * 0.9, -p.r * 0.6, p.r * 0.7, p.r * 0.7, 0, p.r);
        ctx.bezierCurveTo(-p.r * 0.7, p.r * 0.7, -p.r * 0.9, -p.r * 0.6, 0, -p.r);
        ctx.fill();
        ctx.globalAlpha = 0.25; ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.ellipse(-p.r * 0.2, -p.r * 0.2, p.r * 0.18, p.r * 0.5, 0, 0, 6.28); ctx.fill();
      }
      ctx.restore();
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      if (list.length < max() && Math.random() < rate) list.push(make());
      list = list.filter((p) => p.y < H + 40 * dpr);
      for (const p of list) {
        p.sway += 0.02;
        p.x += p.vx + Math.sin(p.sway) * 0.6 * dpr;
        p.y += p.vy; p.a += p.va; p.flip += p.vf;
        draw(p);
      }
      requestAnimationFrame(loop);
    };
    if (!reduce) loop();
    return {
      setRate: (r) => (rate = r * 0.35),
      burst: () => { if (!reduce) for (let i = 0; i < 40; i++) list.push(make(Math.random() * H * 0.5)); },
    };
  })();

  /* ---------- music ---------- */
  const Music = (() => {
    let playing = false, audio, ctx, timer, master;
    // Gentle generated melody (pentatonic, santoor/bell-like) used when no mp3 is provided
    const notes = [62, 66, 69, 74, 71, 69, 66, 69, 62, 64, 66, 69, 71, 69, 66, 64];
    const freq = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const bell = (t, f, v = 0.18) => {
      [1, 2.01, 3.02].forEach((m, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = i ? "sine" : "triangle";
        o.frequency.value = f * m;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v / (i * 2 + 1), t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8 / (i + 1));
        o.connect(g).connect(master);
        o.start(t); o.stop(t + 2);
      });
    };
    let step = 0, next = 0;
    const schedule = () => {
      while (next < ctx.currentTime + 0.4) {
        const n = notes[step % notes.length];
        bell(next, freq(n));
        if (step % 4 === 0) bell(next, freq(n - 24), 0.12); // soft drone bass
        next += 0.42; step++;
      }
    };
    const startSynth = () => {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (!master) {
        master = ctx.createGain(); master.gain.value = 0.5;
        const delay = ctx.createDelay(); delay.delayTime.value = 0.32;
        const fb = ctx.createGain(); fb.gain.value = 0.3;
        master.connect(ctx.destination); master.connect(delay); delay.connect(fb).connect(delay); delay.connect(ctx.destination);
      }
      ctx.resume();
      next = ctx.currentTime + 0.1;
      timer = setInterval(schedule, 100);
    };
    const set = (on) => {
      playing = on;
      musicBtn.setAttribute("aria-pressed", on);
      musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
    };
    const play = () => {
      try {
        if (C.music) {
          audio = audio || Object.assign(new Audio(C.music), { loop: true, volume: 0.6 });
          audio.play().catch(() => {});
        } else startSynth();
        set(true);
      } catch (e) { set(false); }
    };
    const pause = () => {
      if (audio) audio.pause();
      clearInterval(timer);
      set(false);
    };
    musicBtn.addEventListener("click", () => (playing ? pause() : play()));
    document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); });
    return { play };
  })();
})();
