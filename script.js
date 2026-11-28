(() => {
  const C = window.INVITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : ""), C);
  const tz = C.timeZone || undefined;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- fill content from config ---------- */
  $$("[data-bind]").forEach((el) => (el.textContent = get(el.dataset.bind) || ""));
  document.title = `${C.groom} & ${C.bride} | Wedding Invitation`;
  const initials = C.monogram || `${C.groom[0]} & ${C.bride[0]}`;
  $("#monogram2").textContent = $("#monogram3").textContent = initials.replace(/\s/g, "");
  $("#letterNames").textContent = `${C.groom} & ${C.bride}`;
  $("#footerNames").textContent = `${C.groom} & ${C.bride}`;

  const day = new Date(C.date);
  const fmt = (d, o) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...o }).format(d);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(day).filter((p) => p.type !== "literal").map((p) => [p.type, +p.value])
  );
  const pad = (n) => String(n).padStart(2, "0");
  $("#dateCaps").textContent = `${pad(parts.day)} ${pad(parts.month)} ${parts.year}`;
  const city = C.venue.address.split(",").map((s) => s.trim()).filter(Boolean).slice(-2, -1)[0];
  $("#venueLine").textContent = city ? `${C.venue.name}, ${city}` : C.venue.name;
  $("#fullDate").textContent = fmt(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // Google Calendar link
  const gcal = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const end = C.endDate ? new Date(C.endDate) : new Date(day.getTime() + 6 * 36e5);
  $("#calLink").href =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(`${C.groom} & ${C.bride} Wedding`)}` +
    `&dates=${gcal(day)}/${gcal(end)}` +
    `&location=${encodeURIComponent(`${C.venue.name}, ${C.venue.address}`)}`;

  // venue
  const q = encodeURIComponent(C.venue.mapQuery || `${C.venue.name} ${C.venue.address}`);
  $("#dirLink").href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  $("#mapFrame").src = `https://www.google.com/maps?q=${q}&output=embed`;
  if (C.venue.photo) { const p = $("#venuePhoto"); p.src = C.venue.photo; p.hidden = false; }

  // timeline
  C.timeline.forEach((t) => {
    const li = document.createElement("li");
    li.className = "reveal";
    const [hm, ap] = t.time.split(" ");
    li.innerHTML = `<div class="t"></div><div class="what"><h4></h4><p></p></div>`;
    li.querySelector(".t").textContent = hm;
    const small = document.createElement("small"); small.textContent = ap || ""; li.querySelector(".t").appendChild(small);
    li.querySelector("h4").textContent = t.title;
    li.querySelector("p").textContent = t.text;
    $("#timeline").appendChild(li);
  });

  // notes
  C.notes.forEach((n) => {
    const d = document.createElement("div");
    d.className = "note-card reveal";
    d.innerHTML = "<h4></h4><p></p>";
    d.querySelector("h4").textContent = n.title;
    d.querySelector("p").textContent = n.text;
    $("#notes").appendChild(d);
  });

  /* ---------- calendar: pages flip month by month up to the wedding ---------- */
  const calPages = $("#calPages");
  const months = [];
  for (let i = 4; i >= 0; i--) months.push(new Date(Date.UTC(parts.year, parts.month - 1 - i, 1)));
  months.forEach((m, idx) => {
    const page = document.createElement("div");
    page.className = "cal-page";
    page.style.zIndex = months.length - idx; // earliest month on top
    const y = m.getUTCFullYear(), mo = m.getUTCMonth();
    const first = (new Date(Date.UTC(y, mo, 1)).getUTCDay() + 6) % 7; // Monday first
    const days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const isWedding = y === parts.year && mo === parts.month - 1;
    let grid = "MTWTFSS".split("").map((d) => `<b>${d}</b>`).join("");
    grid += "<span></span>".repeat(first);
    for (let d = 1; d <= days; d++) grid += `<span class="day${isWedding && d === parts.day ? " the-day" : ""}">${d}</span>`;
    page.innerHTML = `<div class="cal-month">${new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(m)}</div><div class="cal-year">${y}</div><div class="cal-grid">${grid}</div>`;
    calPages.appendChild(page);
  });
  let flipped = false;
  const flipCalendar = () => {
    if (flipped) return;
    flipped = true;
    $$(".cal-page", calPages).slice(0, -1).forEach((p, i) => setTimeout(() => p.classList.add("flipped"), 600 + i * 800));
  };

  // pearl strand beside the calendar
  (() => {
    let h = "";
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      h += `<circle cx="${(20 + Math.sin(t * Math.PI * 1.6) * 10).toFixed(1)}" cy="${(t * 200).toFixed(1)}" r="3.6" fill="url(#pearl)"/>`;
    }
    $("#pearls").innerHTML = `<defs><radialGradient id="pearl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#eadfcf"/><stop offset="1" stop-color="#a89880"/></radialGradient></defs>${h}<circle cx="20" cy="208" r="6" fill="url(#pearl)"/>`;
  })();

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    if (e.target.classList.contains("cal-wrap")) flipCalendar();
    io.unobserve(e.target);
  }), { threshold: 0.2 });
  const observeReveals = () => $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- letter rises out of the lace envelope as you scroll ---------- */
  const scene = $("#letterScene"), env = $("#envelope"), replyBar = $("#replyBar"), rsvp = $("#rsvp");
  const onScroll = () => {
    const r = scene.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    env.style.setProperty("--p", Math.min(1, Math.max(0, (p - 0.1) / 0.7)).toFixed(3));
    replyBar.classList.toggle("show", revealed && scrollY > innerHeight * 0.6 && rsvp.getBoundingClientRect().top > innerHeight * 0.85);
  };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- RSVP ---------- */
  $("#rsvpForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, msg = $("#formMsg");
    const name = f.elements.name.value.trim();
    if (!name) { msg.textContent = "Please add your name."; f.elements.name.focus(); return; }
    const note = f.elements.note.value.trim();
    const text =
      `RSVP for ${C.groom} & ${C.bride}'s wedding\n` +
      `Name: ${name}\nReply: ${f.elements.coming.value}\nGuests: ${f.elements.guests.value || 1}` +
      (note ? `\nNote: ${note}` : "");
    if (C.rsvpWhatsApp) {
      window.open(`https://wa.me/${C.rsvpWhatsApp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      msg.textContent = "WhatsApp is opening with your reply. Just press send.";
    } else {
      msg.textContent = "Thank you! We can't wait to celebrate with you.";
    }
  });

  /* ---------- gold dust falling through the stage light ---------- */
  const Sparkles = (() => {
    const cv = $("#sparkles"), ctx = cv.getContext("2d");
    let W, H, dpr, list = [], on = false;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = cv.offsetWidth * dpr; H = cv.height = cv.offsetHeight * dpr; };
    size(); addEventListener("resize", size);
    const make = (y) => ({ x: Math.random() * W, y: y ?? -5, r: (0.6 + Math.random() * 1.6) * dpr, v: (0.25 + Math.random() * 0.6) * dpr, ph: Math.random() * 6, a: 0.4 + Math.random() * 0.6 });
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      if (list.length < 90 && Math.random() < 0.5) list.push(make());
      list = list.filter((s) => s.y < H + 5);
      for (const s of list) {
        s.y += s.v; s.ph += 0.05; s.x += Math.sin(s.ph) * 0.25 * dpr;
        ctx.globalAlpha = s.a * (0.5 + 0.5 * Math.sin(s.ph * 2));
        ctx.fillStyle = "#ffdca0";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
      }
      requestAnimationFrame(loop);
    };
    return { start() { if (on || reduceMotion) return; on = true; for (let i = 0; i < 50; i++) list.push(make(Math.random() * H)); loop(); } };
  })();

  /* ---------- music: a soft generated waltz, or your own mp3 ---------- */
  const musicBtn = $("#musicBtn");
  const Music = (() => {
    let playing = false, audio, ctx, master, timer, next = 0, step = 0;
    const seq = [[57, 64, 69], [60], [64], [55, 62, 67], [59], [62], [53, 60, 65], [57], [60], [52, 59, 64], [56], [62]];
    const mel = [76, 0, 74, 72, 0, 71, 69, 0, 72, 71, 0, 68];
    const hz = (n) => 440 * 2 ** ((n - 69) / 12);
    const note = (t, f, v, len) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.05);
    };
    const tick = () => {
      while (next < ctx.currentTime + 0.5) {
        const i = step % seq.length;
        seq[i].forEach((n, j) => note(next, hz(j === 0 ? n - 12 : n), j === 0 ? 0.12 : 0.05, 1.4));
        if (mel[i]) note(next, hz(mel[i]), 0.07, 1.8);
        next += 0.5; step++;
      }
    };
    const unlock = () => {
      if (C.music) { audio = audio || Object.assign(new Audio(C.music), { loop: true, volume: 0.7 }); return; }
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      if (!master) {
        master = ctx.createGain(); master.gain.value = 0.6;
        const dl = ctx.createDelay(); dl.delayTime.value = 0.28;
        const fb = ctx.createGain(); fb.gain.value = 0.25;
        master.connect(ctx.destination); master.connect(dl); dl.connect(fb).connect(dl); dl.connect(ctx.destination);
      }
    };
    const set = (on) => { playing = on; musicBtn.setAttribute("aria-pressed", on); musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music"); };
    const play = () => {
      try {
        unlock();
        if (audio) audio.play().catch(() => set(false));
        else { clearInterval(timer); next = ctx.currentTime + 0.1; timer = setInterval(tick, 120); }
        set(true);
      } catch { set(false); }
    };
    const pause = () => { if (audio) audio.pause(); clearInterval(timer); set(false); };
    musicBtn.addEventListener("click", () => (playing ? pause() : play()));
    document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); });
    return { play, unlock };
  })();

  /* ---------- glitter cover: blow (mic) or swipe ---------- */
  const cover = $("#cover"), stage = $("#stage");
  let revealed = false;
  let Glitter;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    Glitter.stop();
    cover.classList.add("gone");
    setTimeout(() => { stage.classList.add("open"); Sparkles.start(); }, 300);
    setTimeout(() => {
      document.body.classList.remove("locked");
      cover.remove();
      musicBtn.hidden = false;
      Music.play();
      observeReveals();
      onScroll();
    }, 1700);
  };

  Glitter = (() => {
    const cv = $("#glitter"), ctx = cv.getContext("2d");
    const level = $("#micLevel");
    const colors = ["#ff2a44", "#e0122f", "#b30d25", "#ff5a6e", "#8c0a1d", "#ff3d55", "#ffd88a", "#fff4f4"];
    let W, H, dpr, ps = [], total = 0, stream, actx, analyser, buf, smooth = 0, running = true;

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = cv.offsetWidth * dpr; H = cv.height = cv.offsetHeight * dpr;
      const n = Math.min(14000, Math.round((cv.offsetWidth * cv.offsetHeight) / 26));
      ps = Array.from({ length: n }, () => {
        const c = Math.random();
        return {
          x: Math.random() * W, y: Math.random() * H, s: (0.7 + Math.random() * 1.9) * dpr,
          col: colors[c < 0.04 ? 6 : c < 0.06 ? 7 : (Math.random() * 6) | 0],
          ph: Math.random() * 6.3, tw: 0.03 + Math.random() * 0.12, vx: 0, vy: 0, gone: false,
        };
      });
      total = n;
    };
    build();
    addEventListener("resize", () => { if (running) build(); });

    // breath: push glitter up and away from the bottom edge, where the mouth is
    const gust = (k) => {
      const ox = W / 2, oy = H * 1.15;
      for (const p of ps) {
        if (p.gone || Math.random() > 0.03 + k * 0.07) continue;
        const ex = p.x - ox, ey = p.y - oy, d = Math.hypot(ex, ey) || 1;
        const f = (2 + Math.random() * 7) * k * dpr;
        p.vx += (ex / d) * f + (Math.random() - 0.5) * 2 * dpr;
        p.vy += (ey / d) * f;
      }
    };
    // finger: brush glitter aside
    let last = null;
    const brush = (x, y, dx, dy) => {
      const R = 64 * dpr;
      for (const p of ps) {
        if (p.gone) continue;
        const ex = p.x - x, ey = p.y - y, d2 = ex * ex + ey * ey;
        if (d2 > R * R) continue;
        const d = Math.sqrt(d2) || 1, f = 1 - d / R;
        p.vx += (ex / d) * 5 * f * dpr + dx * 0.4;
        p.vy += (ey / d) * 5 * f * dpr + dy * 0.4;
      }
    };
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
    cover.addEventListener("pointerdown", (e) => { last = pt(e); startMic(); });
    cover.addEventListener("pointermove", (e) => { if (!last) return; const [x, y] = pt(e); brush(x, y, x - last[0], y - last[1]); last = [x, y]; });
    addEventListener("pointerup", () => (last = null));

    let micAsked = false;
    async function startMic() {
      if (micAsked) return;
      micAsked = true;
      try { Music.unlock(); } catch {}
      if (!navigator.mediaDevices?.getUserMedia) { $("#coverSub").textContent = "swipe the glitter away with your finger"; return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        if (!running) { stream.getTracks().forEach((t) => t.stop()); return; }
        actx = new (window.AudioContext || window.webkitAudioContext)();
        analyser = actx.createAnalyser(); analyser.fftSize = 1024;
        buf = new Uint8Array(analyser.fftSize);
        actx.createMediaStreamSource(stream).connect(analyser);
        cover.classList.add("listening");
        $("#coverSub").textContent = "now blow gently on your screen";
      } catch {
        $("#coverSub").textContent = "swipe the glitter away with your finger";
      }
    }
    const blowStrength = () => {
      if (!analyser) return 0;
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      smooth = smooth * 0.7 + Math.sqrt(sum / buf.length) * 0.3;
      level.style.width = Math.min(100, smooth * 700) + "%";
      return smooth > 0.05 ? Math.min(1.6, (smooth - 0.05) * 14) : 0;
    };

    const bottom = $(".cover-bottom"), top = $(".cover-top");
    const loop = () => {
      if (!running) return;
      const k = blowStrength();
      if (k) gust(k);
      ctx.clearRect(0, 0, W, H);
      let gone = 0;
      for (const p of ps) {
        if (p.gone) { gone++; continue; }
        if (p.vx || p.vy) {
          p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96;
          if (p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10 || Math.random() < 0.006) { p.gone = true; continue; }
          if (Math.abs(p.vx) + Math.abs(p.vy) < 0.04) p.vx = p.vy = 0;
        }
        p.ph += p.tw;
        const tw = 0.45 + 0.55 * Math.sin(p.ph);
        ctx.globalAlpha = Math.max(0.15, tw);
        ctx.fillStyle = p.col;
        ctx.fillRect(p.x, p.y, p.s, p.s);
        if (tw > 0.995 && p.s > 2.2 * dpr) {
          ctx.globalAlpha = 0.9; ctx.fillStyle = "#fff";
          ctx.fillRect(p.x - p.s * 1.5, p.y + p.s / 2, p.s * 4, 0.7 * dpr);
          ctx.fillRect(p.x + p.s / 2, p.y - p.s * 1.5, 0.7 * dpr, p.s * 4);
        }
      }
      ctx.globalAlpha = 1;
      const f = gone / total;
      if (f > 0.03) cover.classList.add("thin");
      bottom.style.opacity = Math.max(0, 1 - f * 2.5);
      top.style.opacity = Math.max(0, 0.85 - f * 2.5);
      if (f > 0.5) reveal();
      requestAnimationFrame(loop);
    };

    setTimeout(() => { if (!revealed) $("#skipBtn").hidden = false; }, 9000);
    $("#skipBtn").addEventListener("pointerdown", (e) => e.stopPropagation());
    $("#skipBtn").addEventListener("click", () => { gust(1.6); setTimeout(reveal, 700); });

    requestAnimationFrame(loop);
    return {
      stop() {
        running = false;
        if (stream) stream.getTracks().forEach((t) => t.stop());
        if (actx) actx.close();
      },
    };
  })();
})();
